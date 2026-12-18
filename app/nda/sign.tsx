"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ndaDate, type Agreement } from "../../lib/mutual-nda";
import { AgreementText } from "./document";

type Review = { agreement: Agreement; digest: string; access: string; deadline: string };

export function SignNda() {
  const [token, setToken] = useState<string | null>(null);
  const [step, setStep] = useState<"code" | "verify" | "sign">("code");
  const [review, setReview] = useState<Review>();
  const [receipt, setReceipt] = useState<{ signed: string; reference: string }>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => {
    const fragment = location.hash.slice(1);
    setToken(/^[\w-]{43}$/.test(fragment) ? fragment : "");
  }, []);
  useEffect(() => {
    if (wait > 0) {
      const timer = setTimeout(() => setWait(wait - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [wait]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "resend" ? "code" : step;
    setPending(true);
    setError("");
    try {
      if (
        action === "sign" &&
        String(data.get("name")).trim().normalize() !== review?.agreement.contact.trim().normalize()
      ) {
        setError(
          "Type the full name listed for Party A. If the signer has changed, contact your sales representative.",
        );
        return;
      }
      const response = await fetch("/api/nda/", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "sign"
            ? {
                action,
                access: review?.access,
                digest: review?.digest,
                name: data.get("name"),
                title: data.get("title"),
                place: data.get("place"),
                consent: data.get("consent") === "yes",
              }
            : { action, token, code: data.get("code") },
        ),
      });
      if (!response.ok) {
        setError(
          response.status === 503
            ? "The service is unavailable. Please try again later."
            : action === "verify"
              ? "The code is invalid or expired. Check your latest email or request a new code."
              : action === "sign"
                ? "We could not confirm your signature. Contact your sales representative to check the status."
                : "Please wait a minute before requesting another code. If this invitation has expired or was already signed, contact your sales representative.",
        );
        return;
      }
      const result = await response.json();
      if (action === "code") {
        setStep("verify");
        setWait(60);
      } else if (action === "verify") {
        setReview(result);
        setStep("sign");
      } else {
        setReview(undefined);
        setReceipt(result);
        history.replaceState(null, "", location.pathname);
        window.scrollTo(0, 0);
      }
    } catch {
      setError("Connection interrupted. Please check your connection and try again.");
    } finally {
      setPending(false);
    }
  }
  if (receipt)
    return (
      <div className="nda-intro" role="status">
        <h1>Signature recorded</h1>
        <p>
          {receipt.reference}
          <br />
          {ndaDate(receipt.signed)}
        </p>
        <p>
          The agreement takes effect when Party B countersigns. Both parties will receive the completed PDF by email.
        </p>
      </div>
    );
  return (
    <form onSubmit={submit}>
      {!review ? (
        <div className="nda-intro">
          <h1>Mutual NDA</h1>
          {token === null ? (
            <p>Checking invitation…</p>
          ) : !token ? (
            <p>Open the private invitation link in your email to review this agreement.</p>
          ) : step === "code" ? (
            <>
              <p>
                Verify your email to review and sign the mutual non-disclosure agreement for your PV Circulator project.
              </p>
              <p>We’ll send a six-digit code to the email address that received this invitation.</p>
              <button disabled={pending}>{pending ? "Sending…" : "Email me a code"}</button>
            </>
          ) : (
            <>
              <p role="status">Check your inbox. The code expires in 10 minutes.</p>
              <label>
                Verification code
                <input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                />
              </label>
              <div className="nda-buttons">
                <button disabled={pending}>Review agreement</button>
                <button className="nda-light" formNoValidate value="resend" disabled={pending || wait > 0}>
                  Resend code{wait ? " (" + wait + "s)" : ""}
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <h1>Review and sign</h1>
          <p>Both parties must sign by {ndaDate(review.deadline)}. Your verified session lasts 30 minutes.</p>
          <AgreementText agreement={review.agreement} />
          <div className="nda-sign">
            <h2>Sign for {review.agreement.company}</h2>
            <p>Verified email　{review.agreement.email}</p>
            <div className="nda-fields">
              <label>
                Full name as shown above
                <input name="name" autoComplete="off" required maxLength={120} />
              </label>
              <label>
                Job title
                <input name="title" defaultValue={review.agreement.title} required maxLength={120} />
              </label>
            </div>
            <label>
              Place of execution (city and country)
              <input name="place" required maxLength={120} />
            </label>
            <label className="nda-check">
              <input type="checkbox" name="consent" value="yes" required />
              {review.agreement.consent}
            </label>
            <button disabled={pending}>{pending ? "Recording…" : "Sign agreement"}</button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { sendInquiry } from "./submit";

export function Inquiry() {
  const [status, setStatus] = useState("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setStatus("pending");
    try {
      setStatus(await sendInquiry(data));
    } catch {
      setStatus("error");
    }
  }
  if (status === "sent") return <p role="status">Thank you. Our team reviews each request personally before sharing materials.</p>;
  return (
    <form onSubmit={submit}>
      <label>Full name *<input name="name" autoComplete="name" required maxLength={120} /></label>
      <label>Work email *<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Organization *<input name="organization" autoComplete="organization" required maxLength={160} /></label>
      <label>Role<input name="role" autoComplete="organization-title" maxLength={120} /></label>
      <label>Organization type *
        <select name="type" required defaultValue="">
          <option disabled value="">Select a type</option>
          {["Strategic partner","Venture capital","Family office","Infrastructure","Other"].map(t => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Region<input name="region" maxLength={120} /></label>
      <label>What would you like to discuss?<textarea name="message" rows={4} maxLength={2000} /></label>
      <label><input name="consent" type="checkbox" required /> I agree that PV Circonomy may use these details to respond to my request under its <a href="/privacy-policy/">Privacy Policy</a>. *</label>
      <button disabled={status === "pending"} type="submit">{status === "pending" ? "Sending…" : "Request investor materials"}</button>
      {status === "error" && <p role="alert">We couldn’t send your request. Please try again or <a href="/support/">contact us</a>.</p>}
    </form>
  );
}

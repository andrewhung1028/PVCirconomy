"use client";

import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { InquiryTrap } from "@/app/components/inquiry-trap";
import { useState, type FormEvent } from "react";
import { sendInquiry } from "./submit";

export function Inquiry({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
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
  if (status === "sent") return <p role="status">{t("Thank you. Our team reviews each request personally before sharing materials.")}</p>;
  return (
    <form onSubmit={submit}>
      <InquiryTrap />
      <label>{t("Full name *{0}", <input name="name" autoComplete="name" required maxLength={120} />)}</label>
      <label>{t("Work email *{0}", <input name="email" type="email" autoComplete="email" required maxLength={254} />)}</label>
      <label>{t("Organization *{0}", <input name="organization" autoComplete="organization" required maxLength={160} />)}</label>
      <label>{t("Role{0}", <input name="role" autoComplete="organization-title" maxLength={120} />)}</label>
      <label>{t("Organization type *{0}", <select name="type" required defaultValue="">
          <option disabled value="">{t("Select a type")}</option>
          {["Strategic partner","Venture capital","Family office","Infrastructure","Other"].map(type => <option key={type} value={type}>{t(type)}</option>)}
        </select>)}</label>
      <label>{t("Region{0}", <input name="region" maxLength={120} />)}</label>
      <label>{t("What would you like to discuss?{0}", <textarea name="message" rows={4} maxLength={2000} />)}</label>
      <label>{t("{0} I agree that PV Circonomy may use these details to respond to my request under its {1}. *", <input name="consent" type="checkbox" required />, <a href="/privacy-policy/">{t("Privacy Policy")}</a>)}</label>
      <button disabled={status === "pending"} type="submit">{status === "pending" ? t("Sending…") : t("Request investor materials")}</button>
      {status === "limited" && <p role="alert">{t("Too many inquiry attempts. Please try again later.")}</p>}
      {status === "error" && <p role="alert">{t("We couldn’t send your request. Please try again or {0}.", <a href={localHref(locale, "/support/")}>{t("contact us")}</a>)}</p>}
    </form>
  );
}

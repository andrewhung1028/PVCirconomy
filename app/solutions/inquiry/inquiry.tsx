"use client";

import { InquiryTrap } from "@/app/components/inquiry-trap";
import { useState, type FormEvent } from "react";
import { materials } from "../../material-upcycling/materials";
import { sendProjectInquiry } from "./submit";
import { topics, type Topic } from "./topics";
import s from "./inquiry.module.css";

export function InquiryForm({ topic, material, region }: { topic: Topic; material?: string; region?: string }) {
  const [status, setStatus] = useState("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const data = new FormData(event.currentTarget);
    setStatus("pending");
    try {
      setStatus(await sendProjectInquiry(data));
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return <div role="status" className={s.success}><h2>Thank you for your inquiry.</h2>
      <p>Our team will review your project and reply to your work email.</p>
      <a href="/solutions/#pathways">Return to Our Solution →</a>
    </div>;
  }
  return (
    <form className={s.form} onSubmit={submit}>
      <input type="hidden" name="topic" value={topic} />
      <InquiryTrap />
      <label>Full name *<input name="name" autoComplete="name" required maxLength={120} /></label>
      <label>Work email *<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Organization *<input name="organization" autoComplete="organization" required maxLength={160} /></label>
      <label>Project location *<input name="location" required maxLength={160} defaultValue={region} /></label>
      {topic === "materials" && <label className={s.full}>Material or application
        <select name="material" defaultValue={materials.find(item => item.slug === material)?.title ?? ""}>
          <option value="">Other or multiple materials</option>
          {materials.map(item => <option key={item.slug}>{item.title}</option>)}
        </select>
      </label>}
      <label className={s.full}>{topics[topic].prompt} *<textarea name="message" required rows={5} maxLength={2000} /></label>
      <label className={s.full}><input name="consent" type="checkbox" required /> I agree that PV Circonomy may use these details to respond to my inquiry under its <a href="/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a>. *</label>
      <button type="submit" disabled={status === "pending"}>{status === "pending" ? "Sending…" : "Send inquiry"}</button>
      {status === "limited" && <p className={s.full} role="alert">Too many inquiries. Please try again in an hour or email <a href="mailto:sales@pvcirconomy.com">sales@pvcirconomy.com</a>.</p>}
      {status === "invalid" && <p className={s.full} role="alert">Please check your email and complete all required fields.</p>}
      {status === "failed" && <p className={s.full} role="alert">We couldn’t send your inquiry. Please try again or email <a href="mailto:sales@pvcirconomy.com">sales@pvcirconomy.com</a>.</p>}
    </form>
  );
}

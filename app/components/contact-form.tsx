"use client";

import { FormEvent, useState } from "react";

const topics = [
  ["general", "General inquiry"],
  ["investment", "Investment"],
  ["partnership", "Partnership or government"],
  ["equipment", "Equipment"],
  ["recycling", "Recycling service"],
] as const;

export function ContactForm({ topic }: { topic: string }) {
  const initial = topics.some(([value]) => value === topic) ? topic : "general";
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setStatus("");
    try {
      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          topic: data.get("topic"),
          message: data.get("message"),
        }),
      });
      const body = await response.json();
      setStatus(response.ok
        ? `Inquiry recorded. Reference ${body.reference}.`
        : body.error || "Unable to save your inquiry. Please try again.");
    } catch {
      setStatus("Unable to save your inquiry. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="pv-form" onSubmit={submit}>
      <label>Name
        <input name="name" required maxLength={200} autoComplete="name" />
      </label>
      <label>Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" />
      </label>
      <label>Company
        <input name="company" maxLength={200} autoComplete="organization" />
      </label>
      <label>Topic
        <select name="topic" defaultValue={initial}>
          {topics.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Message
        <textarea name="message" required maxLength={4000} rows={6} />
      </label>
      <button className="pv-button" type="submit" disabled={pending}>{pending ? "Sending…" : "Send inquiry"}</button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}

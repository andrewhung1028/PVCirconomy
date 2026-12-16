"use client";

import { useState, type FormEvent } from "react";
import type { OurSolutionLocale, PublicSolutionMarket } from "../../lib/our-solution/market";
import type { Topic } from "../solutions/inquiry/topics";
import { InquiryTrap } from "./inquiry-trap";
import { requestSalesContact } from "./request-sales-contact";
import s from "./sales-contact.module.css";

export function SalesContact({ topic, locale, market }: {
  topic: Topic | "equipment"; locale: OurSolutionLocale; market?: PublicSolutionMarket;
}) {
  const [status, setStatus] = useState("idle");
  const t = (en: string, zh: string, ja: string) => locale === "ja-JP" ? ja : locale === "zh-TW" ? zh : en;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const data = new FormData(event.currentTarget);
    setStatus("pending");
    try {
      setStatus(await requestSalesContact(data));
    } catch {
      setStatus("failed");
    }
  }

  return <details className={s.contact}>
    <summary>{t("Just leave your email for our sales team", "只留電子郵件，請業務聯絡我", "メールアドレスだけで営業担当に相談する")}</summary>
    {status === "saved" ? <p role="status">{t("Thank you. Our sales team will contact you by email.", "已收到您的需求，業務團隊會以電子郵件聯絡您。", "お問い合わせを受け付けました。営業担当からメールでご連絡します。")}</p>
      : <form onSubmit={submit}>
        <InquiryTrap />
        <input type="hidden" name="topic" value={topic} />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="market" value={market ?? ""} />
        <label>{t("Email address", "電子郵件", "メールアドレス")}
          <input name="replyEmail" type="email" required maxLength={254} autoComplete="email" />
        </label>
        <label className={s.consent}>
          <input type="checkbox" name="consent" required />
          <span>{t("I agree to be contacted about this inquiry. ", "我同意業務團隊針對本次詢問與我聯絡。", "この問い合わせについて営業担当からの連絡に同意します。")}
            <a href="/privacy-policy/" target="_blank" rel="noopener">{t("Privacy Policy", "隱私權政策", "プライバシーポリシー")}</a>
          </span>
        </label>
        <button type="submit" disabled={status === "pending"}>{status === "pending"
          ? t("Sending…", "傳送中…", "送信中…") : t("Have sales email me", "請業務聯絡我", "連絡を依頼する")}</button>
        {status === "limited" && <p role="alert">{t("Too many requests. Please try again in an hour.", "已達送出次數上限，請一小時後再試。", "送信回数の上限に達しました。1時間後に再度お試しください。")}</p>}
        {status === "invalid" && <p role="alert">{t("Check your email address and consent.", "請確認電子郵件地址並勾選同意。", "メールアドレスと同意欄をご確認ください。")}</p>}
        {status === "failed" && <p role="alert">{t("We couldn’t save your request. Please email ", "無法送出，請來信 ", "送信できませんでした。こちらへご連絡ください ")}<a href="mailto:sales@pvcirconomy.com">sales@pvcirconomy.com</a></p>}
      </form>}
  </details>;
}

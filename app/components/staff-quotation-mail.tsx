"use client";
import { useEffect, useState } from "react";
import type { Booking, DeliveryMethod, OriginAddress } from "../../lib/delivery";
import type { PickupDetails } from "../../lib/pickup";
import type { QuotationBundle } from "../../lib/quotation-types";

type Props = {
  quotation: QuotationBundle;
  disabled: boolean;
  proposal?: {
    method: DeliveryMethod;
    bookings: Booking[];
    origin?: OriginAddress;
    pickup?: PickupDetails;
    settingsVersion?: string;
    freightQuoteId?: string;
  };
};

const errors: Record<string, string> = {
  forbidden: "請重新登入公司帳號後再寄送。",
  invalid_quotation: "報價已失效，請重新建立。",
  invalid_freight_quote: "取件試算已變更，請重新試算。",
  invalid_delivery: "請檢查取件資料與時段。",
  invalid_recipient: "收件地址與報價不符，請重新建立報價。",
  send_in_progress: "寄送狀態待確認，請先查看寄件備份，避免重複寄送。",
  already_sent: "這份報價已寄出，系統未重複寄送。如需修改內容，請建立新報價。",
  too_many_requests: "寄送次數已達上限，請稍後再試或下載 PDF。",
  mail_unavailable: "寄送失敗，請確認 Microsoft 365 寄件權限，或下載 PDF 自行回覆。",
};

export function StaffQuotationMail({ quotation, disabled, proposal }: Props) {
  const [senders, setSenders] = useState<string[]>([]);
  const [sender, setSender] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [sentKey, setSentKey] = useState("");
  const email = quotation.contact?.email;
  const key = proposal?.freightQuoteId || quotation.recordId;
  const pending = proposal?.method === "pickup" && !proposal.freightQuoteId;
  const locked = sending || sentKey === key;
  useEffect(() => {
    if (!email) return;
    const controller = new AbortController();
    fetch("/api/quotations/email/", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data = await response.json();
        setSenders(data.senders);
        setSender(data.preferred);
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("無法載入寄件信箱，請確認登入狀態。仍可下載 PDF。");
      });
    return () => controller.abort();
  }, [email]);

  async function send() {
    if (!sender || !email || locked || disabled) return;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/quotations/email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quotationId: quotation.recordId, accessToken: quotation.accessToken,
          email, sender, ...proposal,
        }),
      });
      const data = await response.json();
      if (response.ok && data.ok) {
        setSentKey(key);
        setStatus("Microsoft 365 已接受寄送，寄件人為 " + sender + "，收件人為 " + email + "。");
      } else {
        if (data.error === "already_sent") setSentKey(key);
        setStatus(errors[data.error] || "無法寄送，請下載 PDF 自行回覆。");
      }
    } catch {
      setStatus(errors.send_in_progress);
    } finally {
      setSending(false);
    }
  }

  return <section className="staff-quote-mail" lang="zh-TW" aria-label="系統寄信">
    <h3>由系統寄送</h3>
    {!email ? <p>請在<a href="#pricing">客戶資料</a>填入客戶 Email 後重新建立報價，即可選擇寄件信箱。</p> : <>
      <p>收件人　<strong>{email}</strong></p>
      <label>寄件信箱
        <select value={sender} onChange={e => {setSender(e.target.value); setStatus("");}}
          disabled={!senders.length || locked}>
          {!senders.length && <option value="">{status ? "無法載入" : "載入中…"}</option>}
          {senders.map(address => <option key={address} value={address}>{address}</option>)}
        </select>
      </label>
      <p>{pending ? "基本運費尚未計入，信中會標明待確認。" : ""}客戶回信會寄到上方信箱。</p>
      <button className="pv-button" type="button" disabled={disabled || !sender || locked} onClick={send}>
        {sending ? "寄送中…" : sentKey === key ? "已寄送" : "確認寄送報價"}
      </button>
      <p role="status">{status}</p>
    </>}
  </section>;
}

"use client";
import { useState } from "react";
import { quotationSummary, quotationText, type QuotationSource } from "../../lib/quotation-export";
import "./quotation-export.css";

export function QuotationExport({ source, disabled = false }: { source: QuotationSource; disabled?: boolean }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState("");
  async function download() {
    setBusy(true);
    setStatus("正在建立 PDF…");
    try {
      const { quotationPdf } = await import("../../lib/quotation-pdf");
      const quote = quotationSummary(source);
      const file = await quotationPdf(quote);
      const href = URL.createObjectURL(new Blob([new Uint8Array(file)], {type: "application/pdf"}));
      const link = document.createElement("a");
      link.href = href;
      link.download = "Recycling-quotation-" + quote.reference.replace(/[^a-z0-9_-]/gi, "") + ".pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
      setStatus("已產生 PDF，未寄信。");
    } catch {
      setStatus("無法建立 PDF，請重試或改用複製明細。");
    } finally { setBusy(false); }
  }
  async function copy() {
    const text = quotationText(quotationSummary(source));
    try {
      await navigator.clipboard.writeText(text);
      setFallback("");
      setStatus("已複製，可貼到回信中。");
    } catch {
      setFallback(text);
      setStatus("請選取下方文字並手動複製。");
    }
  }
  return <div className="pv-quote-export" lang="zh-TW">
    <button type="button" disabled={busy || disabled} onClick={download}>下載報價 PDF</button>
    <button type="button" disabled={busy || disabled} onClick={copy}>複製英文明細</button>
    <span role="status">{status}</span>
    {fallback && <textarea aria-label="英文報價明細" readOnly value={fallback} onFocus={e=>e.target.select()} />}
  </div>;
}

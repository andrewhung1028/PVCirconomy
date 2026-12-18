"use client";
import {useState} from "react";
import {AdminNavigation} from "../../../components/admin-navigation";
import {BatchEstimator} from "../../../components/batch-estimator";
import {DeliveryPlanner} from "../../../components/delivery-planner";
import type {QuotationBundle} from "../../../../lib/quotation-types";
import "../../../components/pricing-admin.css";
import "../../../components/review-home.css";
import "./staff-quotation.css";

export function StaffQuotation() {
  const [quote, setQuote] = useState<QuotationBundle | null>(null);
  return <main className="pa staff-quotation" lang="zh-TW">
    <AdminNavigation active="quotations">
    <div className="pa-heading">
      <a href="/admin/quotations/">返回報價管理</a>
      <h1>代客報價</h1>
      <p>輸入來信中的面板資料，建立報價後可加計取件費用。可選擇由系統寄信，或下載 PDF 自行回覆。建立報價不會自動寄信、下單或預約時段。</p>
    </div>
    <div className="pv-review" lang="en">
      <section id="pricing" className="staff-quote-step">
        <h2>回收處理費</h2>
        <BatchEstimator staffMode onPlanDelivery={setQuote} onQuoteInvalidated={() => setQuote(null)} />
      </section>
      {quote && <section id="delivery" className="staff-quote-step">
        <h2>運輸與報價明細</h2>
        <DeliveryPlanner key={quote.recordId} quotation={quote} />
        <div className="staff-quote-links">
          <a href="#pricing">修改面板或客戶資料</a>
          <a href="/admin/quotations/new/">下一筆報價</a>
        </div>
      </section>}
    </div>
  </AdminNavigation></main>;
}

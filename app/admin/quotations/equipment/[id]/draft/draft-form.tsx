"use client";

import { useActionState, useState } from "react";
import type { DraftPreview } from "../../../../../../server/equipment-mou/drafts";
import { submitDraft } from "./actions";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", currencyDisplay: "code" });

export function DraftForm({ preview }: { preview: DraftPreview }) {
  const { source, buyers, seller, list, lines, tool, validUntil, version } = preview;
  const [message, submit, pending] = useActionState(submitDraft.bind(null, source.id), "");
  const [withTool, setWithTool] = useState(false);
  const [buyer, setBuyer] = useState(buyers.length === 1 ? String(buyers[0].id) : "");
  const items = withTool && tool ? [...lines, tool] : lines;
  const total = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;
  return <form action={submit} className="eq-draft">
    <input type="hidden" name="version" value={version} />
    <section className="eq-sheet">
      <div className="eq-title"><h2>客戶與安裝資訊</h2><span>{source.trial ? "試用採購（TBP）" : "標準採購"}</span></div>
      <dl className="pa-order-summary">
        <div><dt>MOU 聯絡人</dt><dd>{source.name}<br />{source.email}</dd></div>
        <div><dt>安裝地點</dt><dd>{source.site}</dd></div>
        <div><dt>報價有效至</dt><dd>{validUntil}（30 天）</dd></div>
      </dl>
      {!buyers.length ? <p className="eq-note" role="alert">找不到相符的 Odoo 客戶。請先在 Odoo 建立或核對客戶公司名稱與信箱，再重新整理。</p> :
        <label>Odoo 客戶
          <select name="buyer" value={buyer} onChange={event => setBuyer(event.target.value)} required>
            <option value="">請選擇對應的客戶</option>
            {buyers.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </label>}
    </section>
    <section className="eq-sheet">
      <div className="eq-title"><h2>設備與選配</h2><span>{seller.name} · {list.name}（USD）</span></div>
      {source.currency && source.currency !== "USD" && <p className="eq-note">MOU 試算採用 {source.currency}。這份草稿採用美元價目表，請確認客戶接受美元報價。</p>}
      <table>
        <thead><tr><th>品項</th><th>數量</th><th>單價</th><th>小計</th></tr></thead>
        <tbody>{items.map(item => <tr key={item.id}>
          <td>{item.label}</td>
          <td data-label="數量">{item.quantity}</td>
          <td data-label="單價">{money.format(item.price)}</td>
          <td data-label="小計">{money.format(item.price * item.quantity)}</td>
        </tr>)}</tbody>
      </table>
      {tool ? <label className="eq-choice">
        <input type="checkbox" name="tool" value="yes" checked={withTool} onChange={event => setWithTool(event.target.checked)} />
        加購 1 台 JB Removal Tool（{money.format(tool.price)}）
      </label> : <p>JB Removal Tool 尚無可用的美元固定單價，暫無法加購。</p>}
      <dl className="eq-totals"><div><dt>{source.trial ? "設備參考總價" : "設備小計"}</dt><dd>{money.format(total)}</dd></div></dl>
      <p>以上未計稅額及安裝、試車與培訓費用。請在 Odoo 審核草稿時補齊。</p>
    </section>
    {source.trial && <section className="eq-sheet">
      <h2>TBP 試用條件</h2>
      <p>試用條件會列入報價備註。押金與試用費另列，設備參考總價不代表試用應付金額。</p>
      <div className="eq-trial">
        <label>試用天數（最多 180 天）<input name="days" required type="number" min="1" max="180" /></label>
        <label>押金（USD）<input name="deposit" required type="number" min="0" step="0.01" max="9999999999.99" /></label>
        <label>試用費（USD）<input name="fees" required type="number" min="0" step="0.01" max="9999999999.99" /></label>
      </div>
    </section>}
    <div className="eq-note">
      <label className="eq-choice">
        <input type="checkbox" name="confirm" value="yes" required />
        我已核對客戶、機型與金額。建立草稿後仍須在 Odoo 審核，網站不會寄信或確認訂單。
      </label>
      <div className="eq-buttons">
        <button className="pa-primary" type="submit" disabled={pending || !buyer}>{pending ? "建立中…" : "在 Odoo 建立草稿"}</button>
        <a href={`/admin/quotations/equipment/${source.id}/`}>查詢已寄出的報價</a>
      </div>
      {message && <p role="alert">{message} <a href={`/admin/quotations/equipment/${source.id}/draft/`}>重新整理</a></p>}
    </div>
  </form>;
}

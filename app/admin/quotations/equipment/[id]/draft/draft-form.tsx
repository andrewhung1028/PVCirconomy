"use client";

import { useActionState, useState } from "react";
import type { DraftPreview } from "../../../../../../server/equipment-mou/drafts";
import { mouAddress } from "../../../../../../lib/mou-address";
import { submitCustomer, submitDraft } from "./actions";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", currencyDisplay: "code" });

function CustomerForm({ preview }: { preview: DraftPreview }) {
  const { source, createFor, version } = preview;
  const [error, submit, pending] = useActionState(submitCustomer.bind(null, source.id), "");
  const [address, setAddress] = useState(() => mouAddress(source.address));
  if (!createFor) return null;
  function addressField(name: Exclude<keyof typeof address, "review">) {
    return {
      name, value: address[name], maxLength: 255,
      onChange(event: React.ChangeEvent<HTMLInputElement>) {
        const value = event.currentTarget.value;
        setAddress(previous => ({ ...previous, [name]: value }));
      },
    };
  }
  const action = createFor.parentId ? "新增公司聯絡人" : "建立公司與聯絡人";
  return <form action={submit} className="eq-draft">
    <input type="hidden" name="version" value={version} />
    <section className="eq-sheet">
      <div className="eq-title"><h2>核對 MOU 客戶資料</h2><span>尚未建立報價</span></div>
      <p>{createFor.parentId ? "已找到公司，將新增聯絡人，保留原有公司資料。" : "找不到相符的公司與聯絡人，請確認以下資料後再新增。"}</p>
      <dl className="pa-order-summary">
        <div><dt>公司</dt><dd>{createFor.company}{!createFor.parentId && source.address && <><br />{source.address}</>}</dd></div>
        <div><dt>聯絡人</dt><dd>{source.name}<br />{source.jobTitle}</dd></div>
        <div><dt>聯絡方式</dt><dd>{source.email}<br />{source.phone}</dd></div>
      </dl>
      <p>新建資料的 Odoo 語言預設為 English (US)。</p>
      {!createFor.parentId && <>
        {address.review && <p className="eq-note">請依上方 MOU 原文分欄填寫公司地址。請勿使用設備安裝地址代替。</p>}
        <div className="eq-trial">
          <label>街道地址 Street<input {...addressField("street")} required={!!source.address} /></label>
          <label>樓層或室號 Street 2<input {...addressField("street2")} /></label>
          <label>城市 City<input {...addressField("city")} /></label>
          <label>州／省 State<input {...addressField("state")} placeholder="CA" /></label>
          <label>郵遞區號 ZIP<input {...addressField("zip")} /></label>
          <label>國家 Country<input {...addressField("country")} required={address.review || !!address.country} placeholder="兩碼國別或英文名稱" /></label>
        </div>
      </>}
      <label className="eq-choice">
        <input type="checkbox" name="confirmCustomer" value="yes" required />
        我已核對公司與聯絡人，同意將以上資料新增至 Odoo。
      </label>
      <div className="eq-buttons">
        <button className="pa-primary" disabled={pending}>{pending ? "建立中…" : action}</button>
        <a href={`/admin/quotations/equipment/${source.id}/draft/`}>重新比對</a>
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  </form>;
}

export function DraftForm({ preview }: { preview: DraftPreview }) {
  return preview.createFor ? <CustomerForm preview={preview} /> : <QuotationForm preview={preview} />;
}

function QuotationForm({ preview }: { preview: DraftPreview }) {
  const { source, buyers, seller, list, lines, tool, installation, terms, validUntil, version } = preview;
  const [message, submit, pending] = useActionState(submitDraft.bind(null, source.id), "");
  const [withTool, setWithTool] = useState(false);
  const [buyer, setBuyer] = useState(buyers.length === 1 ? String(buyers[0].id) : "");
  const [manDays, setManDays] = useState("");
  const [panels, setPanels] = useState("");
  const [trial, setTrial] = useState(source.trial);
  const mode = trial ? "tbp" : "standard";
  const [remarks, setRemarks] = useState({ tbp: "", standard: "" });
  const term = terms[mode];
  const usage = trial ? preview.usage : null;
  const unavailable = !term || (trial && !usage);
  const items = [...lines];
  if (withTool && tool) items.push(tool);
  if (Number(manDays) > 0) items.push({ ...installation, quantity: Number(manDays) });
  if (usage && Number(panels) > 0) items.push({ ...usage, quantity: Number(panels) });
  const total = items.reduce((sum, item) => sum + Math.round(item.price * item.quantity * 100), 0) / 100;
  return <form action={submit} className="eq-draft">
    <input type="hidden" name="version" value={version} />
    <section className="eq-sheet">
      <div className="eq-title"><h2>客戶與安裝資訊</h2><span>已簽 MOU · {source.trial ? "TBP" : "Standard"}</span></div>
      <dl className="pa-order-summary">
        <div><dt>MOU 聯絡人</dt><dd>{source.name}<br />{source.email}</dd></div>
        <div><dt>安裝地點</dt><dd>{source.site}</dd></div>
        <div><dt>報價有效至</dt><dd>{validUntil}（{preview.template.days} 天）</dd></div>
      </dl>
      <div className="eq-trial">
        <label>報價交易方式
          <select name="purchaseMode" value={mode} disabled={pending} onChange={event => {
            setTrial(event.target.value === "tbp");
            setPanels("");
          }}>
            <option value="tbp">TBP · 試用採購</option>
            <option value="standard">Standard · 標準採購</option>
          </select>
        </label>
        <div aria-live="polite">付款條件
          <strong className="eq-payment">{term?.name ?? "請核對 Odoo 付款條件"}</strong>
        </div>
      </div>
      {trial !== source.trial && <p className="eq-note">此報價的交易方式與已簽 MOU 不同。變更只套用於本次報價，MOU 原文不變。</p>}
      {unavailable && <p role="alert">請先在 Odoo 核對{!term ? "付款條件" : "TBP 計費單價"}，再重新整理。</p>}
      <p>{trial
        ? "試用採購單開立時收取 50% 押金。驗收通過且試用期結束後 14 天內收取 50% 尾款。"
        : "訂單確認時收取 50%，廠內驗收通過後於出貨前收取 35%，現場驗收通過後 15 天內收取 15%。"}</p>
      <label>Odoo 客戶
        <select name="buyer" value={buyer} onChange={event => setBuyer(event.target.value)} required>
          <option value="">請選擇對應的客戶</option>
          {buyers.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
        </select>
      </label>
    </section>
    <section className="eq-sheet">
      <div className="eq-title"><h2>設備與選配</h2><span>{seller.name} · {list.name}（USD）</span></div>
      {source.currency && source.currency !== "USD" && <p className="eq-note">MOU 試算採用 {source.currency}。這份草稿採用美元價目表，請確認客戶接受美元報價。</p>}
      {source.msrp !== null && source.currency === "USD" && <div className={preview.priceDiffers ? "eq-note" : undefined}>
        <p>MOU 設備參考總價 {money.format(source.msrp)}　·　Odoo 同配置 {money.format(preview.equipmentTotal)}</p>
        {preview.priceDiffers && <label className="eq-choice">
          <input type="checkbox" name="confirmPrice" value="yes" required />
          我已核對差額 {money.format(Math.abs(preview.equipmentTotal - source.msrp))}，同意採用 Odoo 價目表。
        </label>}
      </div>}
      <p>已依 MOU 帶入主機{source.plus ? "與 PLUS" : ""}。其他服務請依實際需求填寫，留空或填 0 即不列入。</p>
      <div className="eq-trial">
        <label>安裝、試車及教育訓練（人日）
          <input type="number" name="manDays" min="0" max="999999.99" step="0.01" placeholder="0" value={manDays} onChange={e => setManDays(e.target.value)} />
          <small>{money.format(installation.price)}／人日</small>
        </label>
        {usage && <label>TBP 計費片數
          <input type="number" name="panels" min="0" max="999999999" step="1" placeholder="0" value={panels} onChange={e => setPanels(e.target.value)} />
          <small>{money.format(usage.price)}／片</small>
        </label>}
      </div>
      <table>
        <thead><tr><th>品項</th><th>數量</th><th>單價</th><th>小計</th></tr></thead>
        <tbody>{items.map(item => <tr key={item.id}>
          <td>{item.label}</td>
          <td data-label="數量">{item.quantity}{item.id === installation.id ? " 人日" : item.id === usage?.id ? " 片" : ""}</td>
          <td data-label="單價">{money.format(item.price)}</td>
          <td data-label="小計">{money.format(item.price * item.quantity)}</td>
        </tr>)}</tbody>
      </table>
      {source.variant === "Premium" && <p>Premium 已內建自動拆盒模組。只有客戶另需手持工具時才勾選加購。</p>}
      {tool ? <label className="eq-choice">
        <input type="checkbox" name="tool" value="yes" checked={withTool} onChange={event => setWithTool(event.target.checked)} />
        加購 1 台手持式 JB Removal Tool（{money.format(tool.price)}）
      </label> : <p>JB Removal Tool 尚無可用的美元固定單價，暫無法加購。</p>}
      <dl className="eq-totals"><div><dt>{trial ? "設備與服務參考小計" : "未稅小計"}</dt><dd>{money.format(total)}</dd></div></dl>
      <p>以上未含稅。Equipment Sales 通用條款列有兩種付款方式，本次採用 {term?.name ?? "待核對的付款條件"}。寄出前請在 Odoo 核對適用稅率、交貨條件與付款金額。出口案件請另確認是否適用零稅率。</p>
    </section>
    {trial && <section className="eq-sheet">
      <h2>TBP 試用條件</h2>
      <label className="eq-choice">
        <input type="checkbox" name="permit" value="yes" required />
        我已核對客戶的太陽能板回收許可及試用名額。
      </label>
      <p>試用天數及押金列於備註。小計含設備參考價及已填寫的服務費。試用應付金額請在 Odoo 審核。</p>
      <div className="eq-trial">
        <label>試用天數（最多 180 天）<input name="days" required type="number" min="1" max="180" /></label>
        <label>押金（USD）<input name="deposit" required type="number" min="0.01" step="0.01" max="9999999999.99" />
          <small>主機{source.plus ? "與 PLUS" : ""}價格的 50% 為 {money.format(preview.equipmentTotal / 2)}，請依議定計價範圍填寫。</small>
        </label>
      </div>
    </section>}
    <section className="eq-sheet">
      <label htmlFor="quotation-remarks"><strong>報價備註（選填）</strong> · {trial ? "TBP" : "Standard"}</label>
      <p id="remarks-help">此備註會列在 Odoo 報價明細，客戶可見。僅帶入目前交易方式的備註，請勿填寫內部資訊。</p>
      <textarea id="quotation-remarks" aria-describedby="remarks-help" name="remarks" rows={4} maxLength={2000}
        value={remarks[mode]} onChange={event => setRemarks({ ...remarks, [mode]: event.target.value })} />
    </section>
    <div className="eq-note">
      <label className="eq-choice">
        <input key={mode} type="checkbox" name="confirm" value="yes" required />
        我已核對客戶、交易方式、付款條件、機型與金額。建立草稿後仍須在 Odoo 審核，網站不會寄信或確認訂單。
      </label>
      <div className="eq-buttons">
        <button className="pa-primary" type="submit" disabled={pending || !buyer || unavailable}>{pending ? "建立中…" : "在 Odoo 建立草稿"}</button>
        <a href={`/admin/quotations/equipment/${source.id}/`}>查詢已寄出的報價</a>
      </div>
      {message && <p role="alert">{message} <a href={`/admin/quotations/equipment/${source.id}/draft/`}>重新整理</a></p>}
    </div>
  </form>;
}

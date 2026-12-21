"use client";

import { useActionState, useState } from "react";
import type { DraftPreview } from "../../../../../../server/equipment-mou/drafts";
import { equipmentComparison, lineCents } from "../../../../../../lib/equipment-quote";
import { mouAddress } from "../../../../../../lib/mou-address";
import { submitCustomer, submitDraft } from "./actions";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", currencyDisplay: "code" });

function CustomerForm({ preview }: { preview: DraftPreview }) {
  const { source, createFor, version, office } = preview;
  const [error, submit, pending] = useActionState(submitCustomer.bind(null, source.id), "");
  const [address, setAddress] = useState(() => office?.fields ?? mouAddress(source.address));
  const [confirmed, setConfirmed] = useState(false);
  if (!createFor) return null;
  function addressField(name: Exclude<keyof typeof address, "review">) {
    return {
      name, value: address[name], maxLength: 255,
      onChange(event: React.ChangeEvent<HTMLInputElement>) {
        const value = event.currentTarget.value;
        setConfirmed(false);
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
        <p>
          {office?.source === "office" ? <>已依<a href={office.url} target="_blank" rel="noopener noreferrer">公司官網</a>補齊地址，請核對後再建立。</>
            : office?.source === "previous" ? "已依同公司、同街址的已簽 MOU 補齊地址，請核對後再建立。"
            : address.review || !office?.fields.city || !office.fields.zip || !office.fields.country
              ? "公司地址資料不足，請核對 MOU 原文並補填缺少的欄位。請勿以安裝地點代替。"
              : "已依 MOU 自動分欄，請核對公司地址。"}
        </p>
        <div className="eq-trial">
          <label>街道地址 Street<input {...addressField("street")} required={!!source.address} /></label>
          <label>樓層或室號 Street 2<input {...addressField("street2")} /></label>
          <label>城市 City<input {...addressField("city")} /></label>
          <label>州／省 State<input {...addressField("state")} placeholder="州／省代碼或名稱" /></label>
          <label>郵遞區號 ZIP<input {...addressField("zip")} /></label>
          <label>國家 Country<input {...addressField("country")} required={address.review || !!address.country} placeholder="兩碼國別或英文名稱" /></label>
        </div>
      </>}
      <label className="eq-choice">
        <input type="checkbox" name="confirmCustomer" value="yes" required checked={confirmed} onChange={event => setConfirmed(event.currentTarget.checked)} />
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
  return preview.createFor ? <CustomerForm key={preview.version} preview={preview} /> : <QuotationForm preview={preview} />;
}

function QuotationForm({ preview }: { preview: DraftPreview }) {
  const { source, buyers, seller, list, lines, tool, installation, terms, validUntil, version } = preview;
  const [message, submit, pending] = useActionState(submitDraft.bind(null, source.id), "");
  const [machine, setMachine] = useState(lines[0].id);
  const [referenceIds, setReferenceIds] = useState<number[]>([]);
  const alternatives = preview.machines.filter(product => product.id !== machine);
  function removeReference(id: number) {
    setReferenceIds(previous => previous.filter(value => value !== id));
  }
  const [quantities, setQuantities] = useState<Record<string, string>>({
    quantity: String(source.quantity), ...(source.plus ? { plusQty: String(source.quantity) } : {}),
  });
  const [discountInput, setDiscount] = useState("0");
  const [buyer, setBuyer] = useState(buyers.length === 1 ? String(buyers[0].id) : "");
  const [trial, setTrial] = useState(source.trial);
  const [incoterm, setIncoterm] = useState(preview.incoterm.code);
  const [location, setLocation] = useState(preview.incoterm.location);
  const [customLocation, setCustomLocation] = useState("");
  const locations = [...new Set([preview.incoterm.location, "Kaohsiung, Taiwan", source.site])]
    .filter(place => place && place.length <= 255);
  const mode = trial ? "tbp" : "standard";
  const [remarks, setRemarks] = useState({ tbp: "", standard: "" });
  const term = terms[mode];
  const usage = trial ? preview.usage : null;
  const unavailable = !term || (trial && !usage);
  const main = preview.machines.find(item => item.id === machine)!;
  const products = [
    { name: "quantity", item: main, unit: "台", max: 10000 },
    { name: "plusQty", item: preview.extension, unit: "套", max: 10000 },
    { name: "toolQty", item: tool, unit: "台", max: 10000 },
    { name: "manDays", item: installation, unit: "人日", max: 999999.99 },
    { name: "panels", item: usage, unit: "片", max: 999999999 },
  ];
  function changeQuantity(name: string, value?: string) {
    const updated = { ...quantities };
    if (value === undefined) delete updated[name];
    else updated[name] = value;
    setQuantities(updated);
  }
  const discount = Math.min(100, Math.max(0, Number(discountInput) || 0));
  const items = products.flatMap(({name, item, unit, max}) => {
    if (!item || quantities[name] === undefined) return [];
    const quantity = Math.min(max, Math.max(0, Number(quantities[name]) || 0));
    return [{ ...item, name, unit, max, quantity }];
  });
  const equipment = items.filter(item => item.name === "quantity" || item.name === "plusQty");
  const { equipmentTotal, priceDiffers } = equipmentComparison(equipment, discount, source);
  const subtotal = items.reduce((sum, item) => sum + lineCents(item), 0);
  const total = items.reduce((sum, item) => sum + lineCents(item, discount), 0);
  const edited = machine !== lines[0].id || Number(quantities.quantity) !== source.quantity ||
    Number(quantities.plusQty || 0) !== (lines[1]?.quantity ?? 0);
  const reviewKey = JSON.stringify([buyer, mode, machine, quantities, discountInput, referenceIds, incoterm, location, customLocation]);
  return <form action={submit} className="eq-draft">
    <input type="hidden" name="version" value={version} />
    <section className="eq-sheet">
      <div className="eq-title"><h2>客戶與安裝資訊</h2><span>已簽 MOU · {source.trial ? "TBP" : "Standard"}</span></div>
      <dl className="pa-order-summary">
        <div><dt>MOU 聯絡人</dt><dd>{source.name}<br />{source.email}</dd></div>
        <div><dt>安裝地點</dt><dd>{source.site}</dd></div>
        <div><dt>報價有效至</dt><dd>{validUntil}（{preview.template.days} 天）</dd></div>
      </dl>
      <div className="eq-terms">
        <label>Odoo 客戶
          <select name="buyer" value={buyer} onChange={event => setBuyer(event.target.value)} required>
            <option value="">請選擇對應的客戶</option>
            {buyers.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </label>
        <label>報價交易方式
          <select name="purchaseMode" value={mode} disabled={pending} onChange={event => {
            setTrial(event.target.value === "tbp");
            changeQuantity("panels");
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
    </section>
    <section className="eq-sheet">
      <div className="eq-title"><h2>設備與選配</h2><span>{seller.name} · {list.name}（USD）</span></div>
      {source.currency && source.currency !== "USD" && <p className="eq-note">MOU 試算採用 {source.currency}。這份草稿採用美元價目表，請確認客戶接受美元報價。</p>}
      <p className={edited ? "eq-note" : undefined}>
        已簽 MOU · {source.variant} × {source.quantity}{source.plus && `、PLUS × ${source.quantity}`}。
        {edited ? "本次報價已調整設備配置，已簽 MOU 維持原文。" : "可直接修改機型與數量，單價依 Odoo 價目表帶入。"}
      </p>
      <table className="eq-lines" aria-label="報價明細">
        <thead><tr><th>品項</th><th>數量</th><th>單價</th><th>折前小計</th><th aria-label="操作" /></tr></thead>
        <tbody>{items.map(item => <tr key={item.name}>
          <td>{item.name === "quantity" ?
            <select aria-label="主機品項" name="machine" value={machine} onChange={e => {
              const next = Number(e.target.value);
              removeReference(next);
              setMachine(next);
            }}>
              {preview.machines.map(product => <option key={product.id} value={product.id}>{product.label}</option>)}
            </select> : item.label}</td>
          <td data-label="數量"><span className="eq-quantity">
            <input type="number" name={item.name} aria-label={item.label + " 數量"} required
              min={item.name === "manDays" ? "0.01" : "1"} max={item.max} step={item.name === "manDays" ? "0.01" : "1"}
              value={quantities[item.name]} onChange={e => changeQuantity(item.name, e.target.value)} />
            {item.unit}
          </span></td>
          <td data-label="單價">{money.format(item.price)}</td>
          <td data-label="折前小計">{money.format(lineCents(item) / 100)}</td>
          <td>{item.name !== "quantity" &&
            <button type="button" aria-label={"移除 " + item.label} onClick={() => changeQuantity(item.name)}>移除</button>}</td>
        </tr>)}
        {alternatives.filter(product => referenceIds.includes(product.id)).map(product =>
          <tr key={product.id} className="eq-reference">
            <td><input type="hidden" name="referenceMachine" value={product.id} />
              {product.label} <small>僅供比價</small></td>
            <td data-label="數量">0 台</td>
            <td data-label="單價">{money.format(product.price)}</td>
            <td data-label="折前小計">{money.format(0)}</td>
            <td><button type="button" aria-label={"移除 " + product.label + " 參考價"}
              onClick={() => removeReference(product.id)}>移除</button></td>
          </tr>)}
        </tbody>
      </table>
      <div className="eq-buttons eq-add">
        {alternatives.filter(product => !referenceIds.includes(product.id)).map(product =>
          <button key={product.id} type="button" onClick={() => setReferenceIds(previous => [...previous, product.id])}>
            ＋ {product.label} 參考價
          </button>)}
        {products.map(({ name, item }) => item && quantities[name] === undefined &&
          <button key={name} type="button" onClick={() => changeQuantity(name, "1")}>＋ {item.label}</button>)}
      </div>
      {main.label.endsWith("Premium") && <p>Premium 已內建自動拆盒模組。只有客戶另需手持工具時才加購。</p>}
      {(!tool || !preview.extension) && <p>無法確認美元固定單價的選配暫不開放加購。</p>}
      <div className="eq-pricing">
        <div>
          <label>整單折扣（%）
            <input type="number" name="discount" required min="0" max="100" step="0.01"
              value={discountInput} onChange={e => setDiscount(e.target.value)} />
          </label>
          <small>折扣按計價品項逐項計算，參考價維持原價。{trial && "押金另計。"}</small>
        </div>
        <dl className="eq-totals" aria-live="polite">
          <div><dt>折前小計</dt><dd>{money.format(subtotal / 100)}</dd></div>
          <div><dt>折扣金額</dt><dd>{money.format((total - subtotal) / 100)}</dd></div>
          <div><dt>{trial ? "折後未稅參考小計" : "折後未稅小計"}</dt><dd>{money.format(total / 100)}</dd></div>
        </dl>
      </div>
      {source.msrp !== null && source.currency === "USD" && <div className={priceDiffers ? "eq-note" : undefined}>
        <p>MOU 設備參考總價 {money.format(source.msrp)}　·　本次設備折後小計 {money.format(equipmentTotal)}</p>
        {priceDiffers && <label className="eq-choice">
          <input key={reviewKey} type="checkbox" name="confirmPrice" value="yes" required />
          我已核對設備差額 {money.format(Math.abs(equipmentTotal - source.msrp))}，同意本次報價。
        </label>}
      </div>}
      <div className="eq-trial">
        <label>設備交貨條件（Incoterm）
          <select name="incoterm" value={incoterm} onChange={event => setIncoterm(event.target.value)} required>
            {preview.incoterm.options.map(term =>
              <option key={term.id} value={term.code}>{term.code} · {term.name}</option>)}
          </select>
        </label>
        <label>交貨地點（Incoterm Location）
          <select name={location ? "incoterm_location" : undefined} value={location} onChange={event => setLocation(event.target.value)}>
            {locations.map(place => <option key={place} value={place}>{place}</option>)}
            <option value="">其他地點（自行輸入）</option>
          </select>
        </label>
        {!location && <label>指定港口或地點
          <input name="incoterm_location" required maxLength={255} value={customLocation}
            onChange={event => setCustomLocation(event.target.value)} />
        </label>}
      </div>
      {incoterm === "FOB" && <p>FOB 請確認裝運港。Equipment Sales 通用條款預設為高雄港。</p>}
      {incoterm !== "FOB" && <p className="eq-note">本次交貨條件與通用條款預設的 FOB 不同，請在 Odoo 核對運費、保險與稅費。</p>}
      {quantities.toolQty && <p>手持式 JB Removal Tool 依原條款採 DDP。</p>}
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
          <small>主機{quantities.plusQty ? "與 PLUS" : ""}折後價格的 50% 為 {money.format(equipmentTotal / 2)}，請依議定計價範圍填寫。</small>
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
        <input key={reviewKey} type="checkbox" name="confirm" value="yes" required />
        我已核對客戶、交易方式、付款條件、交貨條件與地點、品項、數量、折扣與金額。建立草稿後仍須在 Odoo 審核，網站不會寄信或確認訂單。
      </label>
      <div className="eq-buttons">
        <button className="pa-primary" type="submit" disabled={pending || !buyer || unavailable}>{pending ? "建立中…" : "在 Odoo 建立草稿"}</button>
        <a href={`/admin/quotations/equipment/${source.id}/`}>查詢已寄出的報價</a>
      </div>
      {message && <p role="alert">{message} <a href={`/admin/quotations/equipment/${source.id}/draft/`}>重新整理</a></p>}
    </div>
  </form>;
}

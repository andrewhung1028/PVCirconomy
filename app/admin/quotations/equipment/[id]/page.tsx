import { notFound, redirect } from "next/navigation";
import { equipmentCaseNumber } from "../../../../../lib/equipment-sales-case";
import { staffSession } from "../../../../../server/auth/microsoft";
import { canQuoteEquipment, roleCanAccess } from "../../../../../server/auth/roles";
import { quoteCase, linkSalesDocument } from "../../../../../server/equipment-mou/cases";
import { findIssuedOrder, quoteDetails, quoteMessage, type QuoteCase } from "../../../../../server/equipment-mou/odoo";

export const dynamic = "force-dynamic";
const path = (id: string) => `/admin/quotations/equipment/${id}/`;

async function linkQuote(id: string, reference: string) {
  "use server";
  if (!canQuoteEquipment((await staffSession())?.adminRole)) notFound();
  const item = await quoteCase(id);
  if (!item) notFound();
  let saved = false;
  try {
    const order = await findIssuedOrder(item, reference);
    saved = order.name === reference && await linkSalesDocument(item.id, reference, "quotation", order.id);
  } catch {
    // A stale preview or failed verification must not change the local case.
  }
  redirect(path(item.id) + (saved ? "" : "?conflict=1"));
}

async function loadOrder(item: QuoteCase, reference: string) {
  try {
    const order = await findIssuedOrder(item, reference);
    const details = await quoteDetails(order);
    return { order, ...details };
  } catch (error) {
    return { error: quoteMessage(error) };
  }
}

type Result = Awaited<ReturnType<typeof loadOrder>>;
function Detail({ item, result }: { item: QuoteCase; result: Result }) {
  if ("error" in result) return <p className="eq-note" role="status">{result.error}</p>;
  const { order, lines, files } = result;
  const currency = order.currency_id[1];
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "code" });
  const money = (value: number) => formatter.format(value);
  const discount = lines.some(line => line.discount);
  return <>
    <section className="eq-sheet">
      <div className="eq-title">
        <h2>{order.state === "sale" ? "銷售訂單" : "報價單"} {order.name}</h2>
        <span>{order.state === "sale" ? "已確認" : "已寄出"} · {item.quotation_reference ? "已連結" : "待連結"}</span>
      </div>
      <dl className="pa-order-summary">
        <div><dt>Odoo 客戶</dt><dd>{order.partner_id[1]}</dd></div>
        <div><dt>{order.state === "sale" ? "確認日期" : "報價日期"}（UTC）</dt><dd>{order.date_order.slice(0, 10)}</dd></div>
        <div><dt>有效期限</dt><dd>{order.validity_date || "—"}</dd></div>
      </dl>
      <div className="pa-table" tabIndex={0} role="region" aria-label="報價品項">
        <table>
          <thead><tr><th>品項</th><th>數量</th><th>單價</th>{discount && <th>折扣</th>}<th>未稅小計</th></tr></thead>
          <tbody>{lines.map(line => <tr key={line.id}>
            <td>{line.name}</td>
            <td data-label="數量">{line.product_uom_qty} {line.product_uom_id && line.product_uom_id[1]}</td>
            <td data-label="單價">{money(line.price_unit)}</td>
            {discount && <td data-label="折扣">{line.discount}%</td>}
            <td data-label="未稅小計">{money(line.price_subtotal)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <dl className="eq-totals">
        <div><dt>未稅合計</dt><dd>{money(order.amount_untaxed)}</dd></div>
        <div><dt>稅額</dt><dd>{money(order.amount_tax)}</dd></div>
        <div><dt>總計</dt><dd>{money(order.amount_total)}</dd></div>
      </dl>
    </section>
    {!item.quotation_reference ?
      <form action={linkQuote.bind(null, item.id, order.name)} className="eq-note">
        <p>請核對客戶及品項。連結後即可查看附件，案件會保留這筆正式報價編號。此操作不會修改 Odoo。</p>
        <button className="pa-primary">將 {order.name} 連結至此案件</button>
      </form> :
      <section>
        <h2>Odoo 附件</h2>
        {files === null ? <p role="alert">暫時無法讀取附件，請確認 Odoo 權限或稍後重試。</p> :
          !files.length ? <p>沒有可辨識的報價單或形式發票 PDF。請在 Odoo 核對附件名稱及報價編號。</p> :
          files.map(file => {
            const href = path(item.id) + "pdf/?file=" + file.id;
            return <div key={file.id} className="eq-row">
              <div><strong>{file.kind} · PDF</strong><small>{file.name}　{file.create_date} UTC</small></div>
              {file.available ? <div className="eq-buttons">
                <a href={href} target="_blank" rel="noopener noreferrer">預覽 PDF ↗</a>
                <a className="pa-primary" href={href + "&download=1"}>下載 PDF</a>
              </div> : <span>檔案過大或不完整，請至 Odoo 查看。</span>}
            </div>;
          })}
      </section>}
  </>;
}

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ ref?: string; conflict?: string }>;
}) {
  const staff = await staffSession();
  if (!staff || !roleCanAccess(staff.adminRole, "quotations")) notFound();
  const canManage = canQuoteEquipment(staff.adminRole);
  const item = await quoteCase((await params).id).catch(() => undefined);
  if (item === undefined) return <p role="alert">無法載入案件，請稍後重試。</p>;
  if (!item || !item.direct || (!canManage && !item.quotation_reference)) notFound();
  const { ref, conflict } = await searchParams;
  const requested = !item.quotation_reference && typeof ref === "string" ? ref.trim() : "";
  const result = await loadOrder(item, requested);
  return <>
    <div className="pa-heading">
      <a href="/admin/quotations/equipment/">← 設備報價清單</a>
      <h1>{item.company}</h1>
      <p>{equipmentCaseNumber(item.id)}</p>
      {canManage && <a href={`/admin/inquiries/?case=${item.id}#sales-cases`}>返回 MOU 案件</a>}
    </div>
    {canManage && !item.quotation_reference && <p>
      <a className="pa-primary" href={path(item.id) + "draft/"}>
        {item.pendingDraft || item.draftId ? "查看 Odoo 草稿進度" : "建立 Odoo 報價草稿"}
      </a>
    </p>}
    {conflict === "1" && <p className="eq-note" role="alert">未儲存報價編號。請重新核對案件和報價狀態。</p>}
    {item.quotation_reference && "error" in result && <p>正式報價編號　{item.quotation_reference}</p>}
    {!item.quotation_reference &&
      <form className="eq-search">
        <label>Odoo 報價編號<input required name="ref" maxLength={120} defaultValue={requested} placeholder="輸入完整報價編號" /></label>
        <button className="pa-primary">查詢報價</button>
        {requested && <a href={path(item.id)}>改用 MOU 編號</a>}
      </form>}
    <Detail item={item} result={result} />
  </>;
}

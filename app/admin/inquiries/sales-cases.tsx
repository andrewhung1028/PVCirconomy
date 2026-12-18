import { ndaStatuses } from "../../../server/nda/store";
import { notFound, redirect } from "next/navigation";
import { equipmentCaseNumber } from "../../../lib/equipment-sales-case";
import { listSalesCases, linkSalesDocument, quoteCase, salesCaseId } from "../../../server/equipment-mou/cases";
import { staffSession } from "../../../server/auth/microsoft";

async function attachDocument(data: FormData) {
  "use server";
  if ((await staffSession())?.adminRole !== "admin") notFound();
  const id = salesCaseId(String(data.get("id") ?? ""));
  if (!id) notFound();
  const item = await quoteCase(id);
  if (!item) notFound();
  const kind = String(data.get("kind"));
  const saved = (kind === "contract" || (kind === "quotation" && !item.direct)) &&
    await linkSalesDocument(id, String(data.get("reference") ?? "").trim(), kind);
  redirect("/admin/inquiries/?case=" + id + (saved ? "" : "&conflict=1") + "#sales-cases");
}

export async function SalesCases({ query, conflict, readOnlyReferences = false }: { query: string; conflict: boolean; readOnlyReferences?: boolean }) {
  const cases = await listSalesCases(query).catch(() => null);
  const statuses = await ndaStatuses(cases?.map(item => item.id) ?? []).catch(() => null);
  return <section id="sales-cases" aria-labelledby="sales-cases-title">
    <h2 id="sales-cases-title">已簽 MOU 的業務案件</h2>
    <form className="pa-case-search" action="/admin/inquiries/#sales-cases">
      <label>MOU 編號／案件編號 <input name="case" defaultValue={query} /></label> <button>搜尋案件</button>
      {query && <a href="/admin/inquiries/#sales-cases"> 查看最近案件</a>}
    </form>
    {conflict && <p role="alert">文件編號未儲存。請核對目前案件的報價與合約紀錄。</p>}
    {cases === null ? <p role="alert">無法載入業務案件。</p> : cases.length === 0 ? <p>沒有符合的已簽案件。</p> :
      cases.map(item => <article key={item.id} className="pa-order pa-inquiry">
        <h3>{item.company} · {equipmentCaseNumber(item.id)}</h3>
        <p>{item.email} · {item.market} · {item.market === "JP" ? "日本代理商標準採購" : !item.direct ? "指定賣方或代理商報價" : item.purchase === "Trial-based PO (TBP)" ? "試用採購（TBP）" : "標準採購"}</p>
        <p>{item.contract_reference ? "已簽約" : item.quotation_reference ? "已出具正式報價" : item.odoo_draft_id ? "已建立 Odoo 文件，待連結正式報價" : item.odoo_draft_started_at ? "草稿待核對" : "待正式報價"}</p>
        <div className="pa-actions case-documents">
          {item.direct && !item.quotation_reference && <a className="pa-primary" href={`/admin/quotations/equipment/${item.id}/draft/`}>
            {item.odoo_draft_started_at ? "查看 Odoo 草稿進度" : "建立 Odoo 報價草稿"}
          </a>}
          {item.direct && <a className={item.quotation_reference ? "pa-primary" : undefined} href={`/admin/quotations/equipment/${item.id}/`}>
            {item.quotation_reference ? "查看 Odoo 報價單" : "查詢並連結 Odoo 報價"}
          </a>}
          <a href={`/admin/inquiries/${item.id}/nda/`}>{!statuses ? "查看 NDA" : statuses.has(item.id) ? "NDA · " + statuses.get(item.id) : "建立 NDA"}</a>
          <a href={`/admin/inquiries/${item.id}/print/`}>列印已簽署 MOU</a>
        </div>
        {item.quotation_reference && <p>正式報價編號　{item.quotation_reference}</p>}
        {item.contract_reference ? <p>已簽合約編號　{item.contract_reference}</p> : readOnlyReferences || (!item.quotation_reference && item.direct) ? null : <form action={attachDocument}>
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="kind" value={item.quotation_reference ? "contract" : "quotation"} />
          <label>{item.quotation_reference ? "已簽合約編號" : "正式報價編號"} <input name="reference" maxLength={120} required /></label>
          {" "}<button>儲存文件編號</button>
        </form>}
      </article>)}
  </section>;
}

import { notFound } from "next/navigation";
import { equipmentCaseNumber } from "../../../../lib/equipment-sales-case";
import { staffSession } from "../../../../server/auth/microsoft";
import { canQuoteEquipment, roleCanAccess } from "../../../../server/auth/roles";
import { listedQuotes } from "../../../../server/equipment-mou/cases";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const staff = await staffSession();
  if (!staff || !roleCanAccess(staff.adminRole, "quotations")) notFound();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const cases = await listedQuotes(query).catch(() => null);
  return <>
    <div className="pa-heading">
      <a href="/admin/quotations/">返回報價管理</a>
      <h1>PV Circulator 設備報價</h1>
      <p>選擇已登錄報價編號的 MOU 案件，查看 Odoo 已寄出的報價、後續確認的訂單與附件。</p>
      {canQuoteEquipment(staff.adminRole) && <a href="/admin/inquiries/#sales-cases">從已簽 MOU 連結報價</a>}
    </div>
    <form className="eq-search">
      <label>報價編號或 MOU 編號<input name="q" defaultValue={query} maxLength={120} required placeholder="輸入完整編號" /></label>
      <button className="pa-primary">搜尋</button>
      {query && <a href="/admin/quotations/equipment/">清除搜尋</a>}
    </form>
    <h2>{query ? "搜尋結果" : "最近簽署的案件"}</h2>
    {!cases ? <p role="alert">無法載入案件，請稍後重試。</p> : !cases.length ?
      <p>{query ? "查無相符的案件，請確認完整編號。" : "尚無已登錄報價編號的案件。"}</p> :
      cases.map(row => <a key={row.id} className="eq-row" href={`/admin/quotations/equipment/${row.id}/`}>
        <div><strong>{row.company}</strong><small>{equipmentCaseNumber(row.id)}</small></div>
        <span>{row.quotation_reference}　→</span>
      </a>)}
  </>;
}

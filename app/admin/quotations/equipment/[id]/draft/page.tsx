import { notFound } from "next/navigation";
import { staffSession } from "../../../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../../../server/auth/roles";
import { salesCaseId } from "../../../../../../server/equipment-mou/cases";
import { prepareDraft } from "../../../../../../server/equipment-mou/drafts";
import { quoteMessage } from "../../../../../../server/equipment-mou/odoo";
import { DraftForm } from "./draft-form";
import "./draft.css";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!canQuoteEquipment((await staffSession())?.adminRole)) notFound();
  const id = salesCaseId((await params).id);
  if (!id) notFound();
  const base = `/admin/quotations/equipment/${id}/`;
  const back = <a href={`/admin/inquiries/?case=${id}#sales-cases`}>← 返回 MOU 案件</a>;
  let draft;
  try {
    draft = await prepareDraft(id);
  } catch (error) {
    return <div className="pa-heading">
      {back}
      <h1>Odoo 報價草稿</h1>
      <p className="eq-note" role="alert">{quoteMessage(error)}</p>
      <div className="eq-buttons"><a href={base + "draft/"}>重新整理</a><a href={base}>查詢已寄出的報價</a></div>
    </div>;
  }
  if (!draft) notFound();
  const { source } = draft;
  return <>
    <div className="pa-heading">
      {back}
      <h1>{draft.kind === "ready" ? "建立 Odoo 報價草稿" : "Odoo 報價進度"}</h1>
      <p>{source.company}　·　{source.number}</p>
    </div>
    {draft.kind === "existing" ? <section className="eq-sheet">
      <div className="eq-title">
        <h2>{draft.existing.name}</h2>
        <span>{{ draft: "草稿", sent: "已寄出", sale: "已確認訂單", cancel: "已取消" }[draft.existing.state] || draft.existing.state}</span>
      </div>
      <p>{draft.existing.state === "draft" ?
        "此案件已有草稿。請勿重新套用 Equipment Sales 範本，以免帶入未選購的機型和選配。請依 MOU 核對品項、數量、幣別、單價、稅額、付款及交貨條件，再由業務人員寄送。寄出後回網站連結正式報價。" :
        "此案件已有 Odoo 文件，網站不會重複建單。"}</p>
      <div className="eq-buttons">
        <a className="pa-primary" href={`https://tsgc.odoo.com/odoo/m-sale.order/${draft.existing.id}`} target="_blank" rel="noopener noreferrer">在 Odoo 開啟 ↗</a>
        {draft.existing.state === "sent" && <a href={base}>核對並連結正式報價</a>}
        <a href={base + "draft/"}>更新進度</a>
      </div>
    </section> : <DraftForm preview={draft} />}
  </>;
}

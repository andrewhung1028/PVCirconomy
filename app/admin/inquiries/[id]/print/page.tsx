import Image from "next/image";
import { notFound } from "next/navigation";
import { equipmentCaseLabel, equipmentCaseNumber } from "../../../../../lib/equipment-sales-case";
import { mouWording } from "../../../../../lib/equipment-mou-articles";
import { staffSession } from "../../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../../server/auth/roles";
import { getSignedMou } from "../../../../../server/equipment-mou/cases";
import { PrintButton } from "./print-button";
import "./print.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "已簽署 MOU | PV Circonomy", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!canQuoteEquipment((await staffSession())?.adminRole)) notFound();
  const { id } = await params;
  const signed = await getSignedMou(id);
  if (!signed) notFound();
  const { content, locale, confirmedAt, completedAt } = signed;
  const caseNumber = equipmentCaseNumber(signed.id);
  return <main className="signed-mou">
    <style>{`@page signedMou { @bottom-left { content: "${caseNumber}"; } }`}</style>
    <nav lang="zh-Hant" aria-label="文件操作">
      <a href={`/admin/inquiries/?case=${signed.id}#sales-cases`}>返回詢價案件</a>
      <PrintButton />
    </nav>
    <article lang={locale}>
      <header>
        <div className="mou-letterhead">
          <div className="mou-brand"><Image src="/images/pv-infinity.svg" alt="" width={34} height={17} unoptimized />PV Circonomy</div>
          <div className="mou-reference"><span>{equipmentCaseLabel(locale)}</span><b>{caseNumber}</b></div>
        </div>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>
      {content.articles.map(article => <section key={article.number} data-article={article.number} className={article.table && article.table.length >= 16 ? "mou-project-table" : undefined}>
        <h2>{article.title}</h2>
        {article.introduction && <p>{article.introduction}</p>}
        {article.table ? <table><tbody>{article.table.map(([label, value], index) =>
          <tr key={index}><th scope="row">{label}</th><td className={value.length <= 40 && /^[\d<>≈~±−+]|^[A-Z]{3}\s[\d.,]/u.test(value.trim()) ? "mou-numeric" : undefined}>{value}</td></tr>
        )}</tbody></table> : <ol className={article.number === 1 ? "mou-parties" : undefined}>{article.items.map((item, index) =>
          <li key={index}>{item.map((line, i) => <p key={i}>{line}</p>)}</li>
        )}</ol>}
        {article.note && <p>{article.note}</p>}
      </section>)}
      <footer>
        <strong>{content.signingCompleted}</strong>
        <p>{content.buyerConfirmationLabel} · <time dateTime={confirmedAt}>{confirmedAt}</time></p>
        <p>{mouWording(locale)("Signing completed", "簽署完成時間", "署名完了日時")} · <time dateTime={completedAt}>{completedAt}</time></p>
      </footer>
    </article>
  </main>;
}

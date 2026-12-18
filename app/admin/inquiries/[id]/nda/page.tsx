import { ndaTopics } from "../../../../../lib/nda-topics";
import { notFound } from "next/navigation";
import { canQuoteEquipment } from "../../../../../server/auth/roles";
import { staffSession } from "../../../../../server/auth/microsoft";
import { salesCaseId } from "../../../../../server/equipment-mou/cases";
import { draftAgreement, ndaHistory, NdaError, signerAllowed } from "../../../../../server/nda/store";
import { ndaDate } from "../../../../../lib/mutual-nda";
import { AdminNavigation } from "../../../../components/admin-navigation";
import { AgreementText } from "../../../../nda/document";
import { TopicEditor } from "./topics";
import { Operation } from "./operation";
import "../../../../components/pricing-admin.css";
import "../../../../nda/nda.css";

export const metadata = { title: "雙向保密協議 | PV Circonomy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const staff = await staffSession();
  const key = salesCaseId((await params).id);
  if (!key || !staff || !canQuoteEquipment(staff.adminRole)) notFound();
  const mouBack = <a href={`/admin/inquiries/?case=${key}#sales-cases`}>← 返回已簽 MOU 案件</a>;
  let draft, records;
  try {
    draft = await draftAgreement(key);
    records = await ndaHistory(key);
  } catch (e) {
    return (
      <main className="pa">
        <a href="/admin/inquiries/">返回詢價管理</a>
        <p role="alert">{e instanceof NdaError ? e.message : "暫時無法載入 NDA 紀錄。"}</p>
      </main>
    );
  }
  if (!draft) notFound();
  const current = records.find((r) => r.active);
  const agreement = current?.agreement ?? draft.agreement;
  const back = agreement.mouDate ? mouBack : <a href="/admin/inquiries/nda/#standalone">← 返回獨立 NDA 紀錄</a>;
  return (
    <main className="pa" lang="zh-Hant">
      <AdminNavigation active="inquiries">
        <div className="nda-main">
          <div className="pa-heading">
            {back}
            <h1 style={{ marginTop: 20 }}>雙向保密協議</h1>
            <p>
              {agreement.company}　·　
              {agreement.mouDate ? (
                <a href={`/admin/inquiries/${key}/print/`}>{agreement.reference}</a>
              ) : (
                agreement.reference
              )}
            </p>
          </div>
          {current ? (
            <div className="nda-note">
              <strong>{current.status}</strong>　
              {current.seller ? "有效至 " + ndaDate(current.expires!) : "雙方簽署期限 " + ndaDate(current.deadline)}
              <p>
                {current.seller
                  ? "雙方均已完成電子簽署。"
                  : current.customer
                    ? "客戶已簽署，待乙方授權代表核對下方條款並會簽。"
                    : "受邀信箱　" + agreement.email}
              </p>
              <a href="#records">查看簽署紀錄{current.seller ? "及下載 PDF" : ""}</a>
            </div>
          ) : (
            <>
              <p className="nda-note">
                草稿待審閱。雙方完成簽署時生效，協議及保密期間均為 5 年。提前終止不縮短保密期間。
              </p>
              {agreement.mouDate && (
                <p>
                  MOU 賣方　{draft.mouSeller}
                  <br />
                  MOU 第 8 條　{draft.mouLaw}
                </p>
              )}
              <p>
                <strong>送簽前核對</strong>　NDA 第 10 條適用美國加州法及適用的聯邦法。ICC 仲裁地為加州 Menifee，仲裁語言為英語。第 12.2
                條可能取代先前同一事項的約定。{agreement.mouDate && "請核對與 MOU 第 8 條的關係。"}乙方僅由 PV Circonomy
                Company 授權代表簽署。
              </p>
              {!agreement.mouDate && !agreement.project && (
                <p className="nda-note">原專案說明提及先試後買，未選此標籤時只列出案件編號及前言中的合作事項。</p>
              )}
              {draft.agent && <p>本案涉及代理商。邀請只會寄給 MOU 上的客戶，代理商不會自動成為簽約方。</p>}
            </>
          )}
          {current ? (
            <AgreementText agreement={agreement} />
          ) : (
            <TopicEditor key={draft.digest} caseId={key} digest={draft.digest}
              saved={agreement.topics ?? []} isDefault={draft.topicState == null}>
              <a className="pa-primary" href={`/admin/inquiries/${key}/nda/pdf/?draft=${draft.digest}`}>
                下載未簽署草稿 PDF
              </a>
              <AgreementText agreement={agreement} />
              <div className="nda-sign">
                <h2>邀請客戶簽署</h2>
                <p>
                  寄給 {agreement.contact}（{agreement.email}）。客戶須先完成信箱驗證。雙方須在寄出後 14 天內完成簽署。
                </p>
                <p>邀請信及簽署完成的 PDF 會抄送給您（{staff.email}）。驗證碼只寄給客戶。</p>
                <p>客戶簽署後，系統會通知您、本案建立者及我方授權簽署人。</p>
                <Operation
                  action="invite"
                  caseId={key}
                  digest={draft.digest}
                  confirm="我已核對雙方主體、通知地址及 NDA 條款，確認本版本已獲授權，可送交客戶簽署。"
                />
              </div>
            </TopicEditor>
          )}
          {current?.customer && !current.seller && (
            <div className="nda-sign">
              <h2>我方會簽</h2>
              <p>
                客戶簽署人　{current.customer.name} · {current.customer.title} · {current.customer.email}
                <br />
                簽署時間　{ndaDate(current.customer.signed)}
              </p>
              {signerAllowed(staff, agreement.seller) ? (
                <Operation
                  action="sign"
                  caseId={key}
                  id={current.id}
                  digest={current.digest}
                  confirm={agreement.sellerConsent}
                >
                  <p>
                    代表 {agreement.seller} 簽署。完成後會將同一份 PDF 寄給客戶及您的 Microsoft 信箱 {staff.email}。
                  </p>
                  <div className="nda-fields">
                    <label>
                      輸入完整姓名作為電子簽名
                      <input name="name" required autoComplete="off" maxLength={120} />
                    </label>
                    <label>
                      職稱
                      <input name="title" required maxLength={120} />
                    </label>
                  </div>
                  <label>
                    簽署地點（城市及國家）
                    <input name="place" required maxLength={120} />
                  </label>
                </Operation>
              ) : (
                <p>請通知具會簽權限的乙方代表完成簽署。</p>
              )}
            </div>
          )}
          {current && !current.seller && (
            <details>
              <summary>撤回尚未生效的邀請</summary>
              <Operation
                caseId={key}
                id={current.id}
                action="withdraw"
                confirm="我確認撤回此邀請。連結及驗證碼會立即失效，既有簽署紀錄將保留。"
              />
            </details>
          )}
          <div id="records" className="nda-record">
            <h2>簽署紀錄</h2>
            {!records.length && <p>尚未寄出邀請。</p>}
            {records.map((r) => (
              <section key={r.id}>
                <h3>
                  {r.status}　·　{r.agreement.version}
                </h3>
                <small>NDA-{r.id}</small>
                <dl>
                  {r.agreement.topics?.length ? (
                    <div>
                      <dt>合作標籤</dt>
                      <dd>{ndaTopics.filter((t) => r.agreement.topics?.includes(t.id)).map((t) => t.label).join("、")}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>建立邀請</dt>
                    <dd>
                      {r.by} · {ndaDate(r.invited)}
                      <br />
                      {r.agreement.email} · {r.sent ? "Microsoft 已接受寄送" : "請核對寄件備份"}
                    </dd>
                  </div>
                  {r.customer && (
                    <div>
                      <dt>客戶信箱驗證</dt>
                      <dd>{ndaDate(r.customer.verified)}</dd>
                    </div>
                  )}
                  {[r.customer, r.seller].map(
                    (s, i) =>
                      s && (
                        <div key={i}>
                          <dt>{i === 0 ? "客戶簽署" : "乙方簽署"}</dt>
                          <dd>
                            {s.name} · {s.title} · {s.email}
                            <br />
                            {ndaDate(s.signed)} · {s.place}
                          </dd>
                        </div>
                      ),
                  )}
                  {r.customer && (r.noticeAccepted || (r.active && !r.seller)) && (
                    <div>
                      <dt>內部會簽通知</dt>
                      <dd>
                        {r.noticeAccepted ? (
                          <>
                            Microsoft 已接受寄送 · {ndaDate(r.noticeAccepted)}
                            <br />
                            {r.noticeRecipients.join("、")}
                          </>
                        ) : (
                          <>
                            尚未確認寄出，請重新整理並核對寄件備份。
                            {r.noticeStarted && <p>上次嘗試　{ndaDate(r.noticeStarted)}</p>}
                            <Operation
                              caseId={key}
                              id={r.id}
                              action="notify"
                              confirm="已核對寄件備份，確認需要補寄給內部人員。每次重試請間隔 5 分鐘。"
                            />
                          </>
                        )}
                      </dd>
                    </div>
                  )}
                  {r.closedBy && (
                    <div>
                      <dt>撤回邀請</dt>
                      <dd>
                        {r.closedBy} · {ndaDate(r.closed!)}
                      </dd>
                    </div>
                  )}
                  {r.expires && (
                    <div>
                      <dt>協議到期</dt>
                      <dd>{ndaDate(r.expires)}</dd>
                    </div>
                  )}
                  {r.protectedUntil && (
                    <div>
                      <dt>保密義務至</dt>
                      <dd>{ndaDate(r.protectedUntil)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>條文 SHA-256</dt>
                    <dd>{r.digest}</dd>
                  </div>
                  {r.pdfHash && (
                    <div>
                      <dt>PDF SHA-256</dt>
                      <dd>{r.pdfHash}</dd>
                    </div>
                  )}
                </dl>
                {!r.active && (
                  <details>
                    <summary>查看當時的協議版本</summary>
                    <AgreementText agreement={r.agreement} />
                  </details>
                )}
                {r.seller && (
                  <>
                    <a className="pa-primary" href={`/admin/inquiries/${key}/nda/pdf/?id=${r.id}`}>
                      下載已簽署 PDF
                    </a>
                    {r.mailed ? (
                      <p>Microsoft 已接受雙方副本寄送 · {ndaDate(r.mailed)}</p>
                    ) : (
                      <Operation
                        caseId={key}
                        action="deliver"
                        id={r.id}
                        confirm="已核對寄件備份，確認需要補寄給雙方。每次重試請間隔 5 分鐘。"
                      />
                    )}
                  </>
                )}
              </section>
            ))}
          </div>
        </div>
      </AdminNavigation>
    </main>
  );
}

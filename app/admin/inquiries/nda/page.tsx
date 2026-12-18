import { notFound } from "next/navigation";
import { staffSession } from "../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../server/auth/roles";
import { standaloneList } from "../../../../server/nda/store";
import { ndaDate } from "../../../../lib/mutual-nda";
import { AdminNavigation } from "../../../components/admin-navigation";
import { CreateNda } from "./create";
import "../../../components/pricing-admin.css";
import "../../../nda/nda.css";

export const metadata = { title: "獨立 NDA | PV Circonomy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const staff = await staffSession();
  if (!staff || !canQuoteEquipment(staff.adminRole)) notFound();
  const { q, page } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 300) : "";
  const index = page && /^\d{1,6}$/.test(page) ? Number(page) : 0;
  const path = (i: number) => "?q=" + encodeURIComponent(term) + "&page=" + i + "#standalone";
  const list = await standaloneList(term, index).catch(() => null);
  return (
    <main className="pa" lang="zh-Hant">
      <AdminNavigation active="inquiries">
        <div className="nda-main">
          <div className="pa-heading">
            <a href="/admin/inquiries/#sales-cases">← 返回詢價管理</a>
            <h1 style={{ marginTop: 20 }}>建立獨立 NDA</h1>
            <p>
              適用於尚未簽署 MOU 的合作洽談。已有 MOU 時，請從<a href="/admin/inquiries/#sales-cases">已簽案件</a>
              帶入客戶與專案資料。
            </p>
          </div>
          <CreateNda />
          <section className="nda-record" id="standalone">
            <h2>獨立 NDA 紀錄</h2>
            <form action="/admin/inquiries/nda/#standalone" className="nda-buttons">
              <label>
                公司、信箱、專案或編號 <input name="q" defaultValue={term} maxLength={300} />
              </label>
              <button>搜尋</button>
              {term && <a href="/admin/inquiries/nda/#standalone">清除搜尋</a>}
            </form>
            {!list ? (
              <p role="alert">無法讀取 NDA 紀錄。</p>
            ) : (
              <>
                {!list.items.length && <p>目前沒有符合的紀錄。</p>}
                {list.items.map((r) => (
                  <article key={r.id} className="pa-order">
                    <h3>
                      <a href={`/admin/inquiries/${r.id}/nda/`}>
                        {r.company} · {r.status}
                      </a>
                    </h3>
                    <p>
                      {r.subject}　·　{r.email}
                    </p>
                    <small>
                      NDA-{r.id}　·　{ndaDate(r.created)}
                    </small>
                  </article>
                ))}
                <nav className="pa-actions" aria-label="獨立 NDA 分頁">
                  {index > 0 && <a href={path(index - 1)}>上一頁</a>}
                  {list.more && <a href={path(index + 1)}>下一頁</a>}
                </nav>
              </>
            )}
          </section>
        </div>
      </AdminNavigation>
    </main>
  );
}

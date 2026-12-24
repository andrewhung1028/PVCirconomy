import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { staffSession } from "../../../../server/auth/microsoft";
import { staffDirectory } from "../../../../server/auth/staff-directory";
import { AdminNavigation } from "../../../components/admin-navigation";
import { Directory } from "./directory";
import { roles } from "./roles";
import "../../../components/pricing-admin.css";
import "./users.css";

const font = localFont({ src: "../../../../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });
const dates = new Intl.DateTimeFormat("zh-TW", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Taipei" });
export const metadata = { title: "使用者管理 | PV Circonomy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page({searchParams}: {searchParams: Promise<{saved?: string}>}) {
  const staff = await staffSession();
  if (staff?.adminRole !== "admin") notFound();
  const directory = await staffDirectory().catch(() => null);
  const saved = (await searchParams).saved === "1";
  return <div className={font.className}><main className="pa pa-users">
    <AdminNavigation active="system">
    <div className="pa-heading">
      <a href="/admin/system/">← 返回系統管理</a>
      <h1>使用者管理</h1>
      <p>依 Microsoft 公司信箱分別授權。勾選或取消「模擬器」並儲存，後台角色維持不變。</p>
    </div>
    {!directory ? <p role="alert">無法載入使用者清單，請重新整理。</p> : <>
      {saved && <p role="status">已儲存使用者權限。</p>}
      <Directory key={directory.users.map(u => u.revision).join(",")} current={staff.email.toLowerCase()} users={directory.users} />
      <details>
        <summary>各角色的操作權限</summary>
        {Object.values(roles).map(info => <p key={info.label}><strong>{info.label}</strong>　{info.description}</p>)}
      </details>
      <section aria-labelledby="users-events">
        <h2 id="users-events">權限變更紀錄</h2>
        {directory.events.length ? <>
          <p>最近 20 筆，時間以台北時間顯示。</p>
          {directory.events.map((e,i) => <div className="users-event" key={i}>
            <time dateTime={e.time}>{dates.format(new Date(e.time))}</time>
            <span>{e.email}
              {e.before !== e.after && <><br />{e.before ? roles[e.before].label : "新增"} → {roles[e.after].label}</>}
              {e.simulatorAfter != null && e.simulatorBefore !== e.simulatorAfter &&
                <><br />模擬器　{e.simulatorAfter ? "已開通" : "已停用"}</>}
            </span>
            <span>操作人　{e.actor}</span>
          </div>)}
        </> : <p>目前沒有權限變更紀錄。</p>}
      </section>
    </>}
  </AdminNavigation></main></div>;
}

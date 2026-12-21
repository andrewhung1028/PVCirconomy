"use client";
import { useEffect, useState, type ReactNode } from "react";

import { AdminShortcuts, equipmentQuotesPath } from "./admin-shortcuts";

const links = [
  ["system", "系統管理"], ["recycling", "回收管理"],
  ["inquiries", "PV Circulator 詢價管理"], ["quotations", "Recycling 報價"], ["orders", "Recycling 訂單"],
] as const;
type Staff = { email: string; adminRole: string };

export function AdminNavigation({ active, quick, children }: {
  active: (typeof links)[number][0];
  children: ReactNode;
  quick?: ReactNode;
}) {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  useEffect(() => {
    fetch("/api/auth/session/", { cache: "no-store" })
      .then(response => response.json())
      .then(session => { if (session.user?.role === "staff") setStaff(session.user); })
      .catch(() => {});
  }, []);

  async function logout() {
    setLoggingOut(true);
    setLogoutError(false);
    try {
      const response = await fetch("/api/auth/logout/", { method: "POST" });
      if (!response.ok) throw Error("logout_failed");
      setStaff(null);
      location.replace("/");
    } catch {
      setLogoutError(true);
    } finally {
      setLoggingOut(false);
    }
  }

  const role = staff?.adminRole;
  return <><header className="pa-header">
    <a href="/">PV Circonomy</a>
    <nav aria-label="後台導航">
      {links.map(([id, label]) => {
        if (id === "inquiries" && role === "viewer") {
          return <a key={id} href={equipmentQuotesPath} aria-current={active === id ? "page" : undefined}>PV Circulator 設備報價</a>;
        }
        if (role !== "admin" && !(role === "sales" && id === "inquiries") && id !== "orders" && id !== "quotations") return null;
        return <a key={id} href={`/admin/${id}/`} title={id === "recycling" ? "Recycling" : undefined} aria-current={active === id ? "page" : undefined}>{label}</a>;
      })}
    </nav>
    {staff && <div className="pa-header-session">
      <span>{staff.email}</span>
      <button type="button" disabled={loggingOut} onClick={logout}>登出</button>
      {logoutError && <span role="alert">登出失敗，請重試。</span>}
    </div>}
  </header>
  <div className="pa-dashboard">
    <AdminShortcuts active={active} role={role}>{quick}</AdminShortcuts>
    <div className="pa-content">{children}</div>
  </div></>;
}

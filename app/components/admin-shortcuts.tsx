"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ourSolutionParameterMarkets } from "../../lib/our-solution/market";
import "./admin-shortcuts.css";

type Link = [string, string];
export const equipmentQuotesPath = "/admin/quotations/equipment/";
const equipmentLink: Link = ["設備報價 · Odoo", equipmentQuotesPath];

function shortcuts(active: string, role: string | undefined, path: string): Link[] {
  const admin = role === "admin";
  switch (active) {
    case "system":
      if (!admin) return [];
      if (path === "/admin/system/") return [["使用者管理", "/admin/system/users/"]];
      return [
        ["使用者管理", "/admin/system/users/"],
        ["權限變更紀錄", "#users-events"],
        ["共用參數", "/admin/system/#solution-parameters-shared"],
        ...Object.entries(ourSolutionParameterMarkets).map(
          ([key, m]): Link => [m.label + "參數", "/admin/system/#solution-parameters-" + key],
        ),
        ["Business Case 主檔", "/admin/system/#business-case-parameters"],
        ["設備參數", "/admin/system/#equipment-parameters"],
      ];
    case "recycling": {
      const pricing = path === "/admin/recycling/" ? "" : "/admin/recycling/";
      const delivery = path === "/admin/recycling/delivery/" ? "" : "/admin/recycling/delivery/";
      return [
        ["價格設定", pricing || "#price-settings"],
        ["雜項設定", pricing + "#price-other"],
        ["價格版本紀錄", pricing + "#price-history"],
        ["運輸管理", delivery || "#delivery-settings"],
        ["地址與收貨日曆", delivery + "#calendar"],
        ["自訂運費", delivery + "#freight"],
        ["運輸版本紀錄", delivery + "#delivery-history"],
      ];
    }
    case "inquiries":
      if (path.startsWith(equipmentQuotesPath) && !admin && role !== "sales") return [equipmentLink];
      return [
        ["MOU 業務案件", "/admin/inquiries/#sales-cases"],
        equipmentLink,
        ["新增獨立 NDA", "/admin/inquiries/nda/"],
        ["獨立 NDA 清單", "/admin/inquiries/nda/#standalone"],
        ...(path.endsWith("/nda/") && path !== "/admin/inquiries/nda/" ? [["本案簽署紀錄", "#records"] as Link] : []),
        ...(admin ? [["詢價紀錄", "/admin/inquiries/#inquiry-log"] as Link] : []),
      ];
    case "quotations":
      return [
        ["回收報價", "/admin/quotations/"],
        ["代客報價", "/admin/quotations/new/"],
      ];
    default:
      return [];
  }
}

export function AdminShortcuts({ active, role, children }: { active: string; role?: string; children?: ReactNode }) {
  const path = usePathname().replace(/\/?$/, "/");
  const [hash, setHash] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const items = shortcuts(active, role, path);
  const selected =
    items.find(([, href]) => href === path + hash || href === hash) ??
    items.find(([, href]) => href === path || (href === equipmentQuotesPath && path.startsWith(href))) ??
    items.find(([, href]) => href === "#records") ??
    (active === "recycling" ? items.find(([, href]) => href.startsWith("#")) : null) ??
    (active === "system" || active === "orders" ? null : items[0]);
  return (
    <nav className="pa-quick" aria-label="快速導航">
      <button
        type="button"
        className="pa-quick-toggle"
        aria-expanded={open}
        aria-controls="pa-quick-links"
        onClick={() => setOpen(!open)}
      >
        快速導航 <span aria-hidden="true">{open ? "收合" : "展開"}</span>
      </button>
      <div
        id="pa-quick-links"
        data-open={open}
        onClick={(event) => {
          if ((event.target as Element).closest("a,button")) setOpen(false);
        }}
      >
        <strong>快速導航</strong>
        {items.map(([label, href]) => (
          <a
            key={href}
            href={href}
            className={href === "/admin/recycling/delivery/" || href === "#delivery-settings" ? "pa-quick-secondary" : undefined}
            aria-current={selected?.[1] === href ? "location" : undefined}
          >
            {label}
          </a>
        ))}
        {children}
      </div>
    </nav>
  );
}

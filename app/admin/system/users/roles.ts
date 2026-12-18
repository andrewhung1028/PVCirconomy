import type { StaffRole } from "../../../../server/auth/roles";

export const roles = {
  viewer: { label: "報價與訂單查閱", description: "查閱報價和訂單，可使用既有回收報價工具。無法建立 Odoo 設備報價。" },
  sales: { label: "設備報價", description: "含查閱權限，可核對及列印已簽 MOU、新增 Odoo 客戶、建立設備報價草稿及連結已寄出的報價。" },
  admin: { label: "系統管理員", description: "管理所有後台功能，包括使用者、價格、運輸、詢價、報價及訂單。" },
  denied: { label: "已停用", description: "停止此信箱的網站後台存取權，保留過往紀錄。Microsoft 與 Odoo 帳號不受影響。" },
} satisfies Record<StaffRole, { label: string; description: string }>;

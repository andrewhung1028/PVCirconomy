"use server";

import { notFound, redirect } from "next/navigation";
import { staffSession } from "../../../../server/auth/microsoft";
import { setStaffRole } from "../../../../server/auth/staff-directory";

export async function saveUser(_previous: string, form: FormData) {
  const actor = await staffSession();
  if (!actor || actor.adminRole !== "admin") notFound();
  const role = String(form.get("role"));
  const revision = String(form.get("revision"));
  if (!/^\d{1,10}$/.test(revision)) return "請重新整理使用者清單。";
  if (role === "admin" && form.get("confirmAdmin") !== "yes") return "請確認要授予完整管理權限。";
  try {
    const result = await setStaffRole(actor, String(form.get("email")), role, Number(revision));
    if (result === "self") return "無法變更自己的權限。";
    if (result === "invalid") return "請使用 pvcirconomy.com 或 tsgc.com.tw 的公司信箱，並選擇有效角色。";
    if (result === "conflict") return Number(revision) === 0
      ? "此信箱可能已在清單中，請重新整理後編輯原有帳號。"
      : "權限已變更，請重新整理後再試。";
  } catch {
    return "無法確認儲存結果，請重新整理後核對使用者清單。";
  }
  redirect("/admin/system/users/?saved=1");
}

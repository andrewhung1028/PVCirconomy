"use server";

import { notFound, redirect } from "next/navigation";
import { staffSession } from "../../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../../server/auth/roles";
import { salesCaseId } from "../../../../../server/equipment-mou/cases";
import { NdaError } from "../../../../../server/nda/store";
import { saveTopics, invite, notifyCountersign, withdraw, countersign, deliver } from "../../../../../server/nda/workflow";

export async function manageNda(caseId: string, _state: string, form: FormData) {
  const staff = await staffSession();
  const key = salesCaseId(caseId);
  if (!staff || !key || !canQuoteEquipment(staff.adminRole)) notFound();
  const action = form.get("action");
  const id = salesCaseId(String(form.get("id")));
  const digest = String(form.get("digest"));
  if (action !== "topics" && form.get("confirm") !== "yes") return "請先勾選確認。";
  if (action === "sign" && staff.adminRole !== "admin") notFound();
  try {
    if (action === "topics") await saveTopics(key, digest, form.getAll("topic"), staff);
    else if (action === "invite") await invite(key, digest, staff);
    else if (id && action === "sign")
      await countersign(
        key,
        id,
        digest,
        staff,
        String(form.get("name") ?? ""),
        String(form.get("title") ?? ""),
        String(form.get("place") ?? ""),
        true,
      );
    else if (id && action === "withdraw") await withdraw(key, id, staff);
    else if (id && action === "notify") await notifyCountersign(key, id);
    else if (id && action === "deliver") await deliver(key, id, staff);
    else return "請重新整理案件。";
  } catch (e) {
    return e instanceof NdaError ? e.message : "無法確認操作結果，請重新整理並核對紀錄。";
  }
  redirect("/admin/inquiries/" + key + "/nda/");
}

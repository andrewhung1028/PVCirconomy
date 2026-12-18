"use server";
import { notFound, redirect } from "next/navigation";
import { staffSession } from "../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../server/auth/roles";
import { createStandalone } from "../../../../server/nda/workflow";
import { NdaError } from "../../../../server/nda/store";

export async function newNda(_state: string, form: FormData) {
  const staff = await staffSession();
  if (!staff || !canQuoteEquipment(staff.adminRole)) notFound();
  let key;
  try {
    key = await createStandalone(form, staff);
  } catch (e) {
    return e instanceof NdaError ? e.message : "無法確認是否已儲存，請先核對獨立 NDA 清單。";
  }
  redirect("/admin/inquiries/" + key + "/nda/");
}

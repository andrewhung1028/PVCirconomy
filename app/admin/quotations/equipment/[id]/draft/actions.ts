"use server";

import { notFound, redirect } from "next/navigation";
import { staffSession } from "../../../../../../server/auth/microsoft";
import { createDraft } from "../../../../../../server/equipment-mou/drafts";
import { salesCaseId } from "../../../../../../server/equipment-mou/cases";
import { quoteMessage } from "../../../../../../server/equipment-mou/odoo";

export async function submitDraft(id: string, _previous: string, form: FormData) {
  const staff = await staffSession();
  const caseId = salesCaseId(id);
  if (staff?.adminRole !== "admin" || !caseId) notFound();
  try {
    await createDraft(caseId, staff.oid, form);
  } catch (error) {
    return quoteMessage(error);
  }
  redirect(`/admin/quotations/equipment/${caseId}/draft/`);
}

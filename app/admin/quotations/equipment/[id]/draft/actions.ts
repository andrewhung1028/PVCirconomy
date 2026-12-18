"use server";

import { notFound, redirect } from "next/navigation";
import { staffSession } from "../../../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../../../server/auth/roles";
import { createCustomer, createDraft } from "../../../../../../server/equipment-mou/drafts";
import { salesCaseId } from "../../../../../../server/equipment-mou/cases";
import { quoteMessage } from "../../../../../../server/equipment-mou/odoo";

async function submit(operation: typeof createDraft, id: string, _previous: string, form: FormData) {
  const staff = await staffSession();
  const caseId = salesCaseId(id);
  if (!staff || !canQuoteEquipment(staff.adminRole) || !caseId) notFound();
  try {
    await operation(caseId, staff.oid, form);
  } catch (error) {
    return quoteMessage(error);
  }
  redirect(`/admin/quotations/equipment/${caseId}/draft/`);
}

export async function submitDraft(id: string, previous: string, form: FormData) {
  return submit(createDraft, id, previous, form);
}

export async function submitCustomer(id: string, previous: string, form: FormData) {
  return submit(createCustomer, id, previous, form);
}

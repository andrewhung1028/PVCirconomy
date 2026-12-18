import { staffSession } from "../../../../../../server/auth/microsoft";
import { canQuoteEquipment } from "../../../../../../server/auth/roles";
import { salesCaseId } from "../../../../../../server/equipment-mou/cases";
import { ndaPdf } from "../../../../../../server/nda/pdf";
import { completedPdf, draftAgreement } from "../../../../../../server/nda/store";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const staff = await staffSession();
  if (!staff || !canQuoteEquipment(staff.adminRole)) return new Response(null, { status: 403, headers });
  const key = salesCaseId((await params).id),
    id = salesCaseId(new URL(request.url).searchParams.get("id") || "");
  const digest = new URL(request.url).searchParams.get("draft");
  let file;
  if (key && digest && !id) {
    const draft = await draftAgreement(key).catch(() => null);
    if (!draft || draft.digest !== digest) return new Response(null, { status: 409, headers });
    file = { bytes: await ndaPdf({ id: key, agreement: draft.agreement, digest }), name: "NDA-draft-" + key + ".pdf" };
  } else if (key && id) file = await completedPdf(key, id).catch(() => null);
  if (!file) return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.name}"`,
    },
  });
}

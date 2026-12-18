import { adminAccess } from "../../../../../../server/auth/microsoft";
import { quoteCase, salesCaseId } from "../../../../../../server/equipment-mou/cases";
import { quotePdf, quoteMessage } from "../../../../../../server/equipment-mou/odoo";

export const dynamic = "force-dynamic";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "frame-ancestors 'self'",
};
const missing = () => new Response("查無對應的報價附件。", { status: 404, headers });

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminAccess("quotations", "GET");
  if (denied) return denied;
  const id = salesCaseId((await params).id);
  const query = new URL(request.url).searchParams;
  const file = query.get("file") || "";
  if (!id || !/^[1-9]\d{0,9}$/.test(file)) return missing();
  try {
    const item = await quoteCase(id);
    if (!item?.quotation_reference) return missing();
    const pdf = await quotePdf(item, Number(file));
    if (!pdf) return missing();
    const mode = query.get("download") === "1" ? "attachment" : "inline";
    const name = encodeURIComponent(pdf.name).replace(/'/g, "%27");
    return new Response(new Uint8Array(pdf.bytes), { headers: {
      ...headers, "Content-Type": "application/pdf",
      "Content-Disposition": `${mode}; filename="PV-Circulator.pdf"; filename*=UTF-8''${name}`,
    } });
  } catch (error) {
    return new Response(quoteMessage(error), { status: 502, headers });
  }
}

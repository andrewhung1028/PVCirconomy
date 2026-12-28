import { publicRecyclingEstimates } from "../../../lib/recycling-availability";
import { validQuotationContact } from "../../../lib/quotation-contact";
import { staffSession } from "../../../server/auth/microsoft";
import { createQuotation } from "../../../server/delivery/quotations";
import { jsonBody, reply, sameOrigin } from "../../../server/delivery/http";
import { limit } from "../../../server/delivery/limits";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "invalid_origin" }, 403);
  try {
    const body = await jsonBody(request);
    const staffPrepared = body.staffPrepared === true;
    if (!publicRecyclingEstimates && !staffPrepared) return reply({ error: "estimates_paused" }, 503);
    if (staffPrepared) {
      const staff = await staffSession();
      if (!staff || !["admin", "sales", "viewer"].includes(staff.adminRole)) {
        return reply({ error: "forbidden" }, 403);
      }
    }
    if (!validQuotationContact(body.contact, staffPrepared)) return reply({ error: "invalid_contact" }, 400);
    if (!await limit(request, "quotation", 30, 60)) return reply({ error: "too_many_requests" }, 429);
    return reply(await createQuotation(body.lines, body.contact, staffPrepared), 201);
  } catch (e) {
    const reason = e instanceof Error ? e.message : "";
    const invalid = reason.startsWith("invalid_") || reason === "request_too_large";
    return reply({ error: invalid ? reason : "quotation_unavailable" }, invalid ? 400 : 503);
  }
}

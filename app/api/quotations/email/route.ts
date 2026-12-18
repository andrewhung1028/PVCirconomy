import { hasRetiredPackingFee, provisionalPickup, validPickupFields } from "../../../../lib/pickup";
import { validBookings, validOrigin } from "../../../../lib/delivery";
import { quotationSummary, type QuotationSource } from "../../../../lib/quotation-export";
import { staffSession, trustedOrigin } from "../../../../server/auth/microsoft";
import { deliverySettings } from "../../../../server/delivery/store";
import { freightFingerprint } from "../../../../server/delivery/freight";
import { database } from "../../../../server/db/client";
import { validUuid, readQuotation } from "../../../../server/delivery/quotations";
import { jsonBody, reply, sameOrigin } from "../../../../server/delivery/http";
import { limit } from "../../../../server/delivery/limits";
import { sendQuotation, mailConfigured, isQuotationSender, quotationSenders, mailSettings } from "../../../../server/delivery/communications";
import {
  quotationEmail,
  type OrderEmailDetails,
  type PickupEmailDetails,
} from "../../../../lib/quotation-email";

export const runtime = "nodejs";

export async function GET() {
  const staff = await staffSession();
  if (!staff || !["admin", "sales", "viewer"].includes(staff.adminRole)) return reply({ error: "forbidden" }, 403);
  if (!mailConfigured()) return reply({ error: "mail_not_configured" }, 503);
  try {
    const { sender } = await mailSettings();
    return reply({ senders: quotationSenders, preferred: isQuotationSender(sender) ? sender : quotationSenders[0] });
  } catch {
    return reply({ error: "mail_unavailable" }, 503);
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "invalid_origin" }, 403);
  try {
    if (!mailConfigured()) return reply({ error: "mail_not_configured" }, 503);
    const body = await jsonBody(request, 32768);
    const staff = body.sender !== undefined ? await staffSession() : null;
    if (body.sender !== undefined && (!staff || !["admin", "sales", "viewer"].includes(staff.adminRole) || !trustedOrigin(request)))
      return reply({ error: "forbidden" }, 403);
    if (staff && !isQuotationSender(body.sender)) return reply({ error: "invalid_sender" }, 400);
    if (!(await limit(request, staff ? "staff-quotation-email-" + staff.oid : "quotation-email", staff ? 30 : 3, 3600)))
      return reply({ error: "too_many_requests" }, 429);
    const quote = await readQuotation(body.quotationId, body.accessToken);
    if (!quote) return reply({ error: "invalid_quotation" }, 401);
    if (Boolean(quote.document.staffPrepared) !== Boolean(staff) || (staff && body.orderId))
      return reply({ error: "quotation_only" }, 400);
    if (
      typeof body.email !== "string" ||
      !body.email || body.email.length > 254 ||
      /[\r\n]/.test(body.email) ||
      !quote.document.text.split("\n").includes("Email: " + body.email)
    )
      return reply({ error: "invalid_recipient" }, 400);

    let mailKey = quote.recordId;
    let order: OrderEmailDetails | null = null;
    let pickup: PickupEmailDetails | null = null;
    const sql = database();

    let delivery: QuotationSource["delivery"];
    if (staff) {
      const method = body.method;
      if (method !== undefined && method !== "self" && method !== "pickup")
        return reply({ error: "invalid_delivery" }, 400);
      if (method !== "pickup" && body.freightQuoteId) return reply({ error: "invalid_freight_quote" }, 400);
      if (method) {
        const config = await deliverySettings();
        const bookings = body.bookings ?? [];
        if (!Array.isArray(bookings) || (bookings.length && !validBookings(bookings, config.settings)))
          return reply({ error: "invalid_delivery" }, 400);
        delivery = { method, bookings };
        if (method === "pickup") {
          if (!validPickupFields(body.pickup, !body.freightQuoteId))
            return reply({ error: "invalid_delivery" }, 400);
          if (body.origin && !validOrigin(body.origin)) return reply({ error: "invalid_delivery" }, 400);
          delivery.address = body.origin;
          if (!body.freightQuoteId) {
            if (body.settingsVersion !== config.version)
              return reply({ error: "invalid_freight_quote" }, 400);
            delivery.breakdown = provisionalPickup(body.pickup, config.settings.pickupFees);
          }
        }
      }
    }

    if (body.orderId) {
      if (!validUuid(body.orderId)) return reply({ error: "invalid_order" }, 400);
      const [row] = await sql`
        SELECT o.id, o.delivery_method, o.bookings, o.freight_total, o.freight_breakdown,
               o.contact, o.origin_address, f.distance_miles::float8 AS distance_miles
        FROM pv_recycling_order_requests o
        LEFT JOIN pv_freight_quotes f ON f.id=o.freight_quote_id AND f.quotation_id=o.quotation_id
        WHERE o.id=${body.orderId}::uuid AND o.quotation_id=${quote.recordId}::uuid
      `;
      if (!row) return reply({ error: "invalid_order" }, 400);
      mailKey = row.id;
      order = {
        id: row.id,
        deliveryMethod: row.delivery_method,
        bookings: row.bookings,
        freightTotal: row.freight_total === null ? null : Number(row.freight_total),
        freightBreakdown: row.freight_breakdown,
        distanceMiles: row.distance_miles,
        contact: row.contact,
        originAddress: row.origin_address,
      };
    } else if (body.freightQuoteId) {
      if (!validUuid(body.freightQuoteId))
        return reply({ error: "invalid_freight_quote" }, 400);
      const [row] = await sql`
        SELECT id, distance_miles, breakdown, request_hash
        FROM pv_freight_quotes
        WHERE id=${body.freightQuoteId}::uuid
          AND quotation_id=${quote.recordId}::uuid
          AND expires_at>now()
      `;
      if (!row?.breakdown || hasRetiredPackingFee(row.breakdown))
        return reply({ error: "invalid_freight_quote" }, 400);
      if (staff && (!validOrigin(body.origin) || !delivery?.bookings?.length ||
          row.request_hash !== freightFingerprint(body.origin, body.bookings, body.pickup)))
        return reply({ error: "invalid_freight_quote" }, 400);
      if (delivery) {
        delivery.breakdown = row.breakdown;
        delivery.distanceMiles = Number(row.distance_miles);
      }
      mailKey = row.id;
      pickup = {
        id: row.id,
        distanceMiles: Number(row.distance_miles),
        breakdown: row.breakdown,
      };
    }

    const message = quotationEmail({
      document: quote.document,
      lines: quote.lines,
      pricing: quote.pricing,
      processingTotal: quote.processingTotal,
      recipient: body.email,
      order,
      pickup: staff ? null : pickup,
      proposal: staff ? quotationSummary({ ...quote, delivery }) : undefined,
    });
    await sendQuotation(mailKey, body.email, message,
      staff ? { sender: body.sender, actor: staff.email } : undefined);
    return reply({ ok: true });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "already_sent") return reply({ error: reason }, 409);
    return reply(
      { error: reason === "send_in_progress" ? reason : "mail_unavailable" },
      reason === "send_in_progress" ? 409 : 503,
    );
  }
}

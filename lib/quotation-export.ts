import { money, type QuoteLine } from "./batch-quote";
import { formatPickupDistance, pickupDistanceLabel, pickupEquipmentNote } from "./pickup";
import type { PricingSnapshot } from "./pricing-rules";
import { formatDocumentDate, quotationContactFromText, quotationLineViews, type QuotationContactView, type QuotationDocumentLike } from "./quotation-document";

type Charge = { key?: string; label: string; amount: number | null };
export type ExportPickup = {
  baseAmount?: number | null;
  services?: Charge[];
  pending?: string[];
  knownSubtotal?: number;
};

export type QuotationSource = {
  document: QuotationDocumentLike;
  lines: QuoteLine[];
  pricing: PricingSnapshot;
  processingTotal: number | null;
  contact?: Partial<QuotationContactView> | null;
  delivery?: {
    method: string;
    address?: Record<string, string> | null;
    bookings?: { date: string; period: string; vehicle: string; count: number }[];
    breakdown?: ExportPickup | null;
    freightTotal?: number | null;
    distanceMiles?: number | null;
  };
};

export function quotationSummary({document, lines, pricing, processingTotal, contact, delivery}: QuotationSource) {
  const recipient = contact ?? quotationContactFromText(document.text);
  const amount = (n?: number | null) => n == null ? "Pending review" : money(n, pricing.profile);
  const data = quotationLineViews(lines, pricing);
  const processing = [
    ...(data.discount ? [["Batch quantity discount", "−" + amount(data.discount)]] : []),
    ...(data.minimumAdjustment ? [["Minimum processing fee adjustment", amount(data.minimumAdjustment)]] : []),
    ...(data.pending ? [["Priced items subtotal", amount(data.subtotal)]] : []),
    ["Total processing charges", amount(processingTotal)],
  ];
  const pickup = delivery?.method === "pickup";
  const address = delivery?.address;
  const breakdown = delivery?.breakdown;
  // Keep priced historic charges, omit the retired empty packing-materials row.
  const services = (breakdown?.services ?? []).filter(c => c.key !== "materials" || c.amount != null);
  const charges: Charge[] = !pickup ? [] : breakdown
    ? [{ label: "Base pickup transportation", amount: breakdown.baseAmount ?? null }, ...services]
    : [{ label: "Pickup transportation", amount: delivery?.freightTotal ?? null }];
  const pending = (breakdown?.pending ?? []).filter(item => item !== "Packing materials" || services.some(s => s.key === "materials"));
  if (pickup && !breakdown && delivery?.freightTotal == null) pending.push("Pickup pricing requires confirmation.");
  const partial = pending.length > 0 || charges.some(c => c.amount == null) || processingTotal == null;
  const freight = breakdown?.knownSubtotal ?? charges.reduce((sum, c) => sum + (c.amount ?? 0), 0);
  const transport = !delivery ? [] : [
    ["Delivery method", pickup ? "PV Circonomy pickup" : "Customer-arranged delivery"],
    ...(pickup ? [[pickupDistanceLabel, formatPickupDistance(delivery.distanceMiles)]] : []),
    ...charges.map(c => [c.label, amount(c.amount)]),
    ...(pickup ? [[partial ? "Known charges subtotal" : "Total before applicable taxes", amount((processingTotal ?? data.subtotal) + freight)]] : []),
  ];
  const windows = (delivery?.bookings ?? []).filter(b => b.date).map(b => [
    b.date, b.period === "am" ? "Morning" : "Afternoon",
    b.vehicle === "truck" ? "Truck" : "Trailer", String(b.count),
  ]);
  const notes = [
    pickupEquipmentNote(services),
    ...pending.filter(item => !charges.some(c => c.label === item && c.amount === null)),
    partial && "Items pending review are excluded from the subtotal.",
    pickup ? "Applicable taxes are separate." : "Transportation and applicable taxes are separate.",
    "Final charges depend on the verified panel model, quantity and condition.",
    "This quotation does not reserve a time window or confirm an order.",
  ].filter((s): s is string => typeof s === "string" && !!s);
  return {
    title: "Recycling quotation", reference: document.id,
    issued: formatDocumentDate(document.issued), expires: formatDocumentDate(document.expires),
    currency: pricing.profile?.currency ?? "USD",
    customer: [recipient?.name, recipient?.company].filter(Boolean).join(" · "),
    contact: [recipient?.email, recipient?.phone].filter(Boolean).join(" · "),
    address: pickup && address ? [address.street, address.city, [address.state, address.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ") : "",
    items: data.rows, processing, windows, transport, notes,
  };
}
export type QuotationSummary = ReturnType<typeof quotationSummary>;

export function quotationText(q: QuotationSummary) {
  const charges = (rows: string[][]) => rows.map(([label, value]) => label + "  " + value);
  return [
    "PV Circonomy | " + q.title + " | " + q.reference,
    "Issued " + q.issued + "  ·  Valid until " + q.expires + "  ·  " + q.currency,
    q.customer && "Prepared for " + q.customer, q.contact,
    q.address && "Pickup from " + q.address,
    "\nProcessing",
    ...q.items.flatMap(row => [
      row.item + ". " + row.description + " · " + row.quantity.toLocaleString("en-US") + " × " + row.rate + "  " + row.amount,
      row.specifications.join(" · "),
    ]),
    ...charges(q.processing),
    ...(q.windows.length ? ["\nProposed delivery windows", ...q.windows.map(row => row.join(" · "))] : []),
    ...(q.transport.length ? ["\nDelivery and transportation", ...charges(q.transport)] : []),
    "\nTerms", ...q.notes,
  ].filter(Boolean).join("\n");
}

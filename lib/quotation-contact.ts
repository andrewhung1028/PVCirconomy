export type QuotationContact = { name: string; email: string; company: string; phone: string };

export function validQuotationContact(value: unknown, optional = false): value is QuotationContact {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  return typeof c.name === "string" && ((optional && !c.name) || c.name.trim().length >= 2) &&
    c.name.length <= 120 && typeof c.email === "string" && c.email.length <= 254 &&
    ((optional && !c.email) || /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(c.email)) &&
    typeof c.company === "string" && c.company.length <= 160 &&
    typeof c.phone === "string" && c.phone.length <= 40 &&
    Object.values(c).every(v => typeof v !== "string" || !/[\r\n\u0000]/.test(v));
}

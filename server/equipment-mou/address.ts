import { mouAddress } from "../../lib/mou-address";
import { database } from "../db/client";
import { contextFor, normalize, QuoteError, search } from "./odoo";

type Contact = { company: string; address: string; email: string };
type Fields = ReturnType<typeof mouAddress>;

export async function addressSuggestion(contact: Contact) {
  const fields = mouAddress(contact.address);
  const original = { fields, source: "mou", url: "" };
  const domain = normalize(contact.email.split("@")[1] || "");
  if (!domain || !fields.street || fields.zip || fields.city || fields.review) return original;

  // Only complete a street-only address. Require the same company, domain and exact street
  // and reject conflicting offices (including different units at the same street).
  const sql = database();
  const company = normalize(contact.company);
  const candidates = await sql`
    SELECT address, source_url FROM pv_equipment_offices
      WHERE lower(trim(company)) = ${company} AND lower(domain) = ${domain}
    UNION ALL
    SELECT DISTINCT document->'contact'->>'address', NULL FROM pv_equipment_mou_acceptances
      WHERE completed_at IS NOT NULL AND lower(trim(document->'contact'->>'company')) = ${company}
      AND lower(split_part(trim(document->'contact'->>'email'), '@', 2)) = ${domain}`;
  const matches = new Map<string, typeof original>();
  for (const row of candidates) {
    const parsed = mouAddress(String(row.address || ""));
    if (parsed.review || !parsed.country || !parsed.city || !parsed.zip ||
        normalize(parsed.street) !== normalize(fields.street) ||
        (fields.country && parsed.country !== fields.country)) continue;
    const key = normalize(JSON.stringify(parsed));
    if (row.source_url !== null) {
      const url = URL.parse(String(row.source_url));
      if (url?.protocol !== "https:" || url.hostname.replace(/^www\./, "") !== domain) continue;
      matches.set(key, { fields: parsed, source: "office", url: url.href });
    } else if (!matches.has(key)) {
      matches.set(key, { fields: parsed, source: "previous", url: "" });
    }
  }
  return matches.size === 1 ? [...matches.values()][0] : original;
}

export async function customerAddress(raw: string, form: FormData, companyId: number, initial: Fields = mouAddress(raw)) {
  function field(key: Exclude<keyof typeof initial, "review">) {
    const value = form.get(key) ?? initial[key];
    if (typeof value !== "string" || value.length > 255 || /[\x00-\x1f]/.test(value)) {
      throw new QuoteError("請核對地址欄位。");
    }
    return value.trim();
  }
  const street = field("street"), street2 = field("street2"), city = field("city");
  const zip = field("zip"), country = field("country"), state = field("state");
  if (!street && (raw.trim() || street2 || city || zip || state || country)) throw new QuoteError("請填寫公司街道地址。");
  if (!country && (state || initial.review || initial.country)) throw new QuoteError("請指定公司所在國家。");
  const values = { ...(street && {street}), ...(street2 && {street2}), ...(city && {city}), ...(zip && {zip}) };
  if (!country) return values;
  const ctx = contextFor(companyId);
  const countries = await search<{id: number; code: string; name: string}>("res.country",
    [[country.length === 2 ? "code" : "name", "=ilike", country]],
    ["id", "code", "name"], 2, "id", ctx);
  if (countries.length !== 1 || ![countries[0].name, countries[0].code].some(x => normalize(x) === normalize(country))) {
    throw new QuoteError("找不到唯一的 Odoo 國家，請核對兩碼國別或英文名稱。");
  }
  const country_id = countries[0].id;
  if (!state) return { ...values, country_id };
  const states = await search<{id: number; code: string; name: string}>("res.country.state",
    [["country_id", "=", country_id], "|", ["code", "=ilike", state], ["name", "=ilike", state]],
    ["id", "code", "name"], 2, "id", ctx);
  if (states.length !== 1 || ![states[0].name, states[0].code].some(x => normalize(x) === normalize(state))) {
    throw new QuoteError("請核對州／省代碼是否符合公司所在國家。");
  }
  return { ...values, country_id, state_id: states[0].id };
}

import { mouAddress } from "../../lib/mou-address";
import { contextFor, normalize, QuoteError, search } from "./odoo";

export async function customerAddress(raw: string, form: FormData, companyId: number) {
  const initial = mouAddress(raw);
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

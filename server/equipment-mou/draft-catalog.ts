import "server-only";
import { contextFor, normalize, QuoteError, search } from "./odoo";

type Relation = [number, string];
type Product = { id: number; name: string; display_name: string; product_tmpl_id: Relation };
type Rule = {
  product_id: Relation | false; product_tmpl_id: Relation; compute_price: string;
  fixed_price: number; min_quantity: number; date_start: string | false; date_end: string | false;
};
type Buyer = { id: number; display_name: string; commercial_company_name: string | false; email: string | false };
export type DraftItem = { id: number; label: string; price: number; quantity: number };

export async function draftCompany() {
  const companies = await search<{ id: number; name: string }>("res.company",
    [["name", "ilike", "Circonomy"]], ["id", "name"], 2);
  if (companies.length !== 1 || !/^pv\s*circonomy\b/i.test(companies[0].name)) {
    throw new QuoteError("找不到唯一的 PV Circonomy 銷售公司，請核對 Odoo 公司權限。");
  }
  return companies[0];
}

export async function draftBuyers(companyId: number, company: string, email: string) {
  const partners = await search<Buyer>("res.partner", [
    ["active", "=", true], ["type", "=", "contact"],
    "|", ["company_id", "=", false], ["company_id", "=", companyId],
    "|", ["commercial_company_name", "=ilike", company.trim()], ["email", "=ilike", email.trim()],
  ], ["id", "display_name", "commercial_company_name", "email"], 51, "id", contextFor(companyId));
  if (partners.length > 50) throw new QuoteError("同名聯絡人過多，請在 Odoo 核對客戶資料。");
  return partners.filter(p => p.commercial_company_name
    ? normalize(p.commercial_company_name) === normalize(company)
    : !!p.email && normalize(p.email) === normalize(email)
  ).map(p => ({ id: p.id, label: [p.display_name, p.email].filter(Boolean).join(" · ") }));
}

// Only use unambiguous, fixed USD rules. The shared product list price may be in TWD.
export async function draftCatalog(companyId: number, variant: string, plus: boolean, quantity: number) {
  const ctx = contextFor(companyId);
  const [lists, products] = await Promise.all([
    search<{ id: number; name: string }>("product.pricelist", [
      ["company_id", "=", companyId], ["currency_id.name", "=", "USD"], ["active", "=", true],
    ], ["id", "name"], 2, "id", ctx),
    search<Product>("product.product", [
      ["sale_ok", "=", true], ["active", "=", true], "|", ["company_id", "=", false], ["company_id", "=", companyId],
      "|", "|", ["name", "ilike", "PV Circulator"], ["name", "=", "PLUS"], ["name", "=", "JB Removal Tool"],
    ], ["id", "name", "display_name", "product_tmpl_id"], 100, "id", ctx),
  ]);
  if (lists.length !== 1) throw new QuoteError("請確認 PV Circonomy 在 Odoo 有唯一可用的美元價目表。");
  if (!products.length || products.length >= 100) throw new QuoteError("請核對 Odoo 的設備品項。");
  const rules = await search<Rule>("product.pricelist.item", [
    ["pricelist_id", "=", lists[0].id], ["product_tmpl_id", "in", products.map(p => p.product_tmpl_id[0])],
  ], ["product_id", "product_tmpl_id", "compute_price", "fixed_price", "min_quantity", "date_start", "date_end"], 100, "id", ctx);
  if (rules.length >= 100) throw new QuoteError("價格規則過多，請在 Odoo 核對。");

  function item(label: string, qty: number): DraftItem {
    const matches = products.filter(p => label === variant
      ? /^PV Circulator 3\b/i.test(p.name) && p.display_name.endsWith(`(${variant})`)
      : p.name === label);
    if (matches.length !== 1) throw new QuoteError(`無法確認 ${label} 的 Odoo 品項，請核對產品設定。`);
    const product = matches[0];
    const applicable = rules.filter(rule => rule.product_id
      ? rule.product_id[0] === product.id : rule.product_tmpl_id[0] === product.product_tmpl_id[0]);
    const rule = applicable[0];
    if (applicable.length !== 1 || rule.compute_price !== "fixed" || rule.min_quantity > 1 ||
        rule.date_start || rule.date_end || !Number.isFinite(rule.fixed_price) || rule.fixed_price <= 0) {
      throw new QuoteError(`請在 Odoo 核對 ${label} 的美元固定單價。`);
    }
    return { id: product.id, label: label === variant ? `PV Circulator 3 · ${variant}` : label,
      price: rule.fixed_price, quantity: qty };
  }
  const lines = [item(variant, quantity)];
  if (plus) lines.push(item("PLUS", quantity));
  let tool: DraftItem | null = null;
  try { tool = item("JB Removal Tool", 1); } catch (e) { if (!(e instanceof QuoteError)) throw e; }
  return { list: lists[0], lines, tool };
}

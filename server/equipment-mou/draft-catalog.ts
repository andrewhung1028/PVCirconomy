import "server-only";
import { equipmentConfigurationLabels } from "../../lib/equipment-configurations";
import { contextFor, normalize, QuoteError, search } from "./odoo";

type Relation = [number, string];
type Product = { default_code: string | false; uom_id: Relation; id: number; name: string; display_name: string; product_tmpl_id: Relation };
type Rule = {
  product_id: Relation | false; product_tmpl_id: Relation; compute_price: string;
  fixed_price: number; min_quantity: number; date_start: string | false; date_end: string | false;
};
type Buyer = { active: boolean; is_company: boolean; name: string; type: string; id: number; display_name: string; commercial_company_name: string | false; email: string | false };
export type DraftItem = { id: number; label: string; price: number; quantity: number };

export async function draftBuyers(companyId: number, company: string, email: string) {
  const partners = await search<Buyer>("res.partner", [
    "|", ["company_id", "=", false], ["company_id", "=", companyId],
    "|", "|", ["commercial_company_name", "=ilike", company.trim()],
    ["email", "=ilike", email.trim()], ["name", "=ilike", company.trim()],
  ], ["id", "type", "name", "active", "is_company", "display_name", "commercial_company_name", "email"],
  51, "id", { ...contextFor(companyId), active_test: false });
  if (partners.length > 50) throw new QuoteError("同名聯絡人過多，請在 Odoo 核對客戶資料。");
  const sameCompany = (p: Buyer) => normalize(p.is_company ? p.name : p.commercial_company_name) === normalize(company);
  const sameEmail = (p: Buyer) => !!p.email && normalize(p.email) === normalize(email);
  const contacts = partners.filter(p => !p.is_company && p.active && p.type === "contact" &&
    sameEmail(p) && (sameCompany(p) || !p.commercial_company_name));
  const buyers = contacts.map(p => ({ id: p.id, label: [p.display_name, p.email].filter(Boolean).join(" · ") }));
  const companies = partners.filter(p => p.is_company && sameCompany(p));
  if (companies.length > 1 || companies.some(p => !p.active) ||
      partners.some(p => sameEmail(p) && !(p.is_company && sameCompany(p)) && !contacts.includes(p)) ||
      (!buyers.length && !companies.length && partners.some(sameCompany))) {
    throw new QuoteError("Odoo 有重複、封存或公司不符的客戶資料，請先在 Odoo 核對公司與聯絡人。");
  }
  if (buyers.length) return { buyers, createFor: null };
  const parent = companies[0];
  return { buyers, createFor: { parentId: parent?.id ?? null, company: parent?.display_name ?? company } };
}

export async function paymentTerms(companyId: number) {
  const tbp = "PVC TBP 50/50", standard = "PVC Standard 50/35/15";
  const terms = await search<{ id: number; name: string }>("account.payment.term", [
    ["name", "in", [tbp, standard]], "|", ["company_id", "=", false], ["company_id", "=", companyId],
  ], ["id", "name"], 100, "id", contextFor(companyId));
  function unique(name: string) {
    const matches = terms.filter(term => term.name === name);
    return matches.length === 1 && terms.length < 100 ? matches[0] : null;
  }
  return { tbp: unique(tbp), standard: unique(standard) };
}

export async function equipmentIncoterms(companyId: number) {
  const options = await search<{ id: number; code: string; name: string }>("account.incoterms",
    [], ["id", "code", "name"], 100, "code, id", contextFor(companyId));
  const codes = new Set(options.map(term => term.code));
  if (options.length >= 100 || codes.size !== options.length || !codes.has("FOB") ||
      options.some(term => !term.code || !Number.isSafeInteger(term.id) || term.id < 1)) {
    throw new QuoteError("請在 Odoo 核對交貨條件代碼及預設的 FOB。");
  }
  return { code: "FOB", location: "Taiwan", options };
}

export async function equipmentTemplate(companyId: number) {
  const templates = await search<{ id: number; number_of_days: number; note: string | false }>(
    "sale.order.template", [["company_id", "=", companyId], ["name", "=", "Equipment Sales"]],
    ["id", "number_of_days", "note"], 2, "id", contextFor(companyId));
  const template = templates[0];
  if (templates.length !== 1 || !template.note || !Number.isSafeInteger(template.number_of_days) || template.number_of_days < 1) {
    throw new QuoteError("請在 Odoo 核對 Equipment Sales 報價範本、有效天數與條款。");
  }
  return { days: template.number_of_days, note: template.note };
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
      "|", ["default_code", "in", ["PVC-INST", "PVC-TBP-USAGE", "PVC-PLUS", "PVC-JBTOOL"]],
      ["name", "ilike", "PV Circulator"],
    ], ["id", "name", "display_name", "product_tmpl_id", "default_code", "uom_id"], 100, "id", ctx),
  ]);
  if (lists.length !== 1) throw new QuoteError("請確認 PV Circonomy 在 Odoo 有唯一可用的美元價目表。");
  if (!products.length || products.length >= 100) throw new QuoteError("請核對 Odoo 的設備品項。");
  const rules = await search<Rule>("product.pricelist.item", [
    ["pricelist_id", "=", lists[0].id], ["product_tmpl_id", "in", products.map(p => p.product_tmpl_id[0])],
  ], ["product_id", "product_tmpl_id", "compute_price", "fixed_price", "min_quantity", "date_start", "date_end"], 100, "id", ctx);
  if (rules.length >= 100) throw new QuoteError("價格規則過多，請在 Odoo 核對。");

  function item(label: string, qty: number, code?: string, unit?: string): DraftItem {
    const matches = products.filter(p => code ? p.default_code === code && (!unit || p.uom_id[1] === unit)
      : /^PV Circulator 3\b/i.test(p.name) && p.display_name.endsWith(`(${label})`));
    if (matches.length !== 1) throw new QuoteError(`無法確認 ${label} 的 Odoo 品項，請核對產品設定。`);
    const product = matches[0];
    const applicable = rules.filter(rule => rule.product_id
      ? rule.product_id[0] === product.id : rule.product_tmpl_id[0] === product.product_tmpl_id[0]);
    const rule = applicable[0];
    if (applicable.length !== 1 || rule.compute_price !== "fixed" || rule.min_quantity > 1 ||
        rule.date_start || rule.date_end || !Number.isFinite(rule.fixed_price) || rule.fixed_price <= 0) {
      throw new QuoteError(`請在 Odoo 核對 ${label} 的美元固定單價。`);
    }
    return { id: product.id, label: code ? label : `PV Circulator 3 · ${label}`,
      price: rule.fixed_price, quantity: qty };
  }
  // Keep a missing optional product from blocking unrelated configurations.
  function optional(label: string, code?: string, unit?: string) {
    try { return item(label, 1, code, unit); }
    catch (error) {
      if (!(error instanceof QuoteError)) throw error;
      return null;
    }
  }
  const { economic, basic, premium } = equipmentConfigurationLabels;
  const main = item(variant, quantity);
  const machines = [economic, basic, premium]
    .map(label => label === variant ? main : optional(label))
    .filter((entry): entry is DraftItem => entry !== null);
  const extension = plus ? item("PLUS", quantity, "PVC-PLUS") : optional("PLUS", "PVC-PLUS");
  const lines = plus && extension ? [main, extension] : [main];
  const tool = optional("JB Removal Tool", "PVC-JBTOOL");
  const installation = item("安裝、試車及教育訓練", 1, "PVC-INST", "Man-day");
  const usage = optional("TBP Usage Fee", "PVC-TBP-USAGE", "Panel");
  return { list: lists[0], lines, machines, extension, tool, installation, usage };
}

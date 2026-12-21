import "server-only";
import { equipmentSeller } from "./cases";
import { createHash } from "node:crypto";
import { equipmentCaseNumber } from "../../lib/equipment-sales-case";

export type QuoteCase = { direct?: boolean; id: string; company: string; email: string; quotation_reference: string | null; draftCompanyId?: number | null; draftId?: number | null; pendingDraft?: boolean };
type Relation = [number, string];
type Order = {
  draftCompanyId?: number;
  state: "sent" | "sale";
  id: number; name: string; partner_id: Relation; currency_id: Relation;
  origin: string | false; client_order_ref: string | false;
  date_order: string; validity_date: string | false;
  amount_untaxed: number; amount_tax: number; amount_total: number;
};
type Partner = { email: string | false; commercial_company_name: string | false };
type Line = {
  id: number; name: string; product_uom_qty: number; product_uom_id: Relation | false;
  price_unit: number; discount: number; price_subtotal: number;
};
type Attachment = { id: number; name: string; file_size: number; checksum: string; create_date: string };
type Domain = (string | [string, string, string | number | boolean | number[] | string[]])[];
const maxPdfBytes = 4_000_000; // Leave headroom below the Vercel function response limit.

export class QuoteError extends Error {}
export function quoteMessage(error: unknown) {
  return error instanceof QuoteError ? error.message : "暫時無法從 Odoo 讀取報價，請稍後再試。";
}

type Model = "res.country" | "res.country.state" | "sale.order" | "sale.order.line" | "res.partner" | "ir.attachment" | "res.company"
  | "sale.order.template" | "account.incoterms" | "account.payment.term" | "product.product" | "product.pricelist" | "product.pricelist.item";

// This server-only client only creates customers and quotation drafts.
export async function odooRequest(method: `${Model}/search_read` | "sale.order/create" | "res.partner/create", body: object) {
  const key = process.env.ODOO_API_KEY;
  if (!key) throw new QuoteError("網站尚未設定 Odoo 連線，請聯絡管理員。");
  const response = await fetch(`https://tsgc.odoo.com/json/2/${method}`, {
    method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response;
}

export async function search<T>(
  model: Model, domain: Domain, fields: string[], limit: number, order = "id desc", context: object = {},
): Promise<T[]> {
  const response = await odooRequest(`${model}/search_read`, {
    domain, fields, limit, order, context: { bin_size: false, ...context },
  });
  if (response.status === 401 || response.status === 403) throw new QuoteError("Odoo 驗證或讀取權限不足，請聯絡管理員。");
  if (!response.ok) throw new Error("odoo_read_failed");
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows.every(row => row && fields.every(field => Object.hasOwn(row, field)))) {
    throw new Error("invalid_odoo_response");
  }
  return rows;
}

// Use the same sales company for drafts, issued quotations, lines and attachments.
export const contextFor = (id?: number | null) => id ? { lang: "en_US", allowed_company_ids: [id] } : {};

export const normalize = (s: string | false) => (s || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

export async function draftCompany() {
  const companies = await search<{ id: number; name: string }>("res.company",
    [["name", "=ilike", equipmentSeller]], ["id", "name"], 2);
  if (companies.length !== 1 || normalize(companies[0].name) !== normalize(equipmentSeller)) {
    throw new QuoteError("找不到唯一的 PV Circonomy 銷售公司，請核對 Odoo 公司權限。");
  }
  return companies[0];
}

export async function findIssuedOrder(item: QuoteCase, requested = "") {
  if (item.direct === false) throw new QuoteError("此案件由代理商處理，請在詢價管理核對文件編號。");
  const number = equipmentCaseNumber(item.id);
  const reference = item.quotation_reference || requested.trim();
  if (reference.length > 120 || /[\x00-\x1f]/.test(reference)) throw new QuoteError("請輸入完整報價編號。");
  const match: Domain = reference ? [["name", "=", reference]]
    : ["|", ["origin", "=", number], ["client_order_ref", "=", number]];
  const companyId = item.draftCompanyId ?? (await draftCompany()).id;
  const ctx = contextFor(companyId);
  // A quotation may be confirmed after it has already been verified and linked.
  const states: Domain = item.quotation_reference ? [["state", "in", ["sent", "sale"]]] : [["state", "=", "sent"]];
  const orders = await search<Order>("sale.order", [["company_id", "=", companyId], ...states, ...match],
    ["id", "state", "name", "partner_id", "currency_id", "origin", "client_order_ref", "date_order", "validity_date",
      "amount_untaxed", "amount_tax", "amount_total"], 2, "id desc", ctx);
  if (!orders.length) throw new QuoteError(reference
    ? "查無已寄出的報價。請核對報價編號、Odoo 狀態與讀取權限。"
    : "Odoo 尚未以這個 MOU 編號登錄已寄出的報價。可改用報價編號查詢。");
  if (orders.length !== 1) throw new QuoteError(reference
    ? "Odoo 有重複的報價編號，請先核對資料。" : "這個案件有多筆報價，請輸入完整報價編號。");
  const order = orders[0];
  if (order.state !== "sent" && !(item.quotation_reference && order.state === "sale")) {
    throw new QuoteError("請在 Odoo 核對報價狀態。");
  }
  const refs = [order.origin, order.client_order_ref];
  const conflicts = refs.some(ref => ref && ref.match(/PV-[0-9a-f-]{36}/ig)?.some(id => id.toUpperCase() !== number));
  if ((item.draftId && order.id !== item.draftId) || (item.pendingDraft && !refs.includes(number)) ||
      conflicts || (reference ? order.name !== reference : !refs.includes(number))) {
    throw new QuoteError("報價與 MOU 案件編號不符，請核對 Odoo 的來源文件與客戶參考編號。");
  }
  const [buyer] = await search<Partner>("res.partner", [["id", "=", order.partner_id[0]]],
    ["email", "commercial_company_name"], 1, "id desc", ctx);
  const company = buyer && normalize(buyer.commercial_company_name);
  const email = buyer && normalize(buyer.email);
  if (company ? company !== normalize(item.company) : !email || email !== normalize(item.email)) {
    throw new QuoteError("Odoo 客戶與 MOU 簽署方不符，請核對公司名稱或聯絡信箱。");
  }
  return { ...order, draftCompanyId: companyId };
}

function fileKind(name: string, reference: string) {
  const base = name.replace(/\.pdf$/i, "").trim();
  if (!base.endsWith(reference)) return;
  const label = base.slice(0, -reference.length).trim().replace(/[-_#]+$/, "").trim();
  if (/^(quotation|quote|報價單|报价单|見積書|御見積書)$/i.test(label)) return "報價單";
  if (/^pro[ -]?forma( invoice)?$/i.test(label)) return "形式發票";
}

const pdfScope = (id: number): Domain => [
  ["res_model", "=", "sale.order"], ["res_id", "=", id], ["mimetype", "=", "application/pdf"], ["type", "=", "binary"],
];

async function documents(order: Order) {
  const files = await search<Attachment>("ir.attachment", pdfScope(order.id),
    ["id", "name", "file_size", "checksum", "create_date"], 101, "id desc", contextFor(order.draftCompanyId));
  if (files.length > 100) throw new QuoteError("附件過多，請至 Odoo 核對文件。");
  return files.flatMap(file => {
    const kind = fileKind(file.name, order.name);
    if (!kind) return [];
    return [{ ...file, kind, available: file.file_size > 0 && file.file_size <= maxPdfBytes && !!file.checksum }];
  });
}

export async function quoteDetails(order: Order) {
  const [lines, files] = await Promise.all([
    search<Line>("sale.order.line", [["order_id", "=", order.id], ["display_type", "=", false]],
      ["id", "name", "product_uom_qty", "product_uom_id", "price_unit", "discount", "price_subtotal"], 501, "sequence, id", contextFor(order.draftCompanyId)),
    documents(order).catch(() => null),
  ]);
  if (lines.length > 500) throw new QuoteError("報價品項超過顯示上限，請至 Odoo 查看完整明細。");
  return { lines, files };
}

export async function quotePdf(item: QuoteCase, fileId: number) {
  if (!item.quotation_reference) return null;
  const order = await findIssuedOrder(item);
  const file = (await documents(order)).find(f => f.id === fileId && f.available);
  if (!file) return null;
  // Reapply all scope checks on the binary read, including the version selected above.
  const [row] = await search<{ datas: string }>("ir.attachment", [
    ...pdfScope(order.id), ["id", "=", file.id], ["name", "=", file.name], ["checksum", "=", file.checksum],
    ["file_size", "=", file.file_size],
  ], ["datas"], 1, "id desc", contextFor(order.draftCompanyId));
  if (!row?.datas) return null;
  const bytes = Buffer.from(row.datas, "base64");
  if (bytes.length !== file.file_size || bytes.toString("ascii", 0, 5) !== "%PDF-" ||
      !bytes.subarray(-1024).includes("%%EOF") || createHash("sha1").update(bytes).digest("hex") !== file.checksum) {
    throw new QuoteError("PDF 檔案不完整，請至 Odoo 核對附件。");
  }
  return { bytes, name: file.name };
}

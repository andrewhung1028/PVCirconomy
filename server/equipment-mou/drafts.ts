import "server-only";
import { equipmentComparison } from "../../lib/equipment-quote";
import { addressSuggestion, customerAddress } from "./address";
import { createHash } from "node:crypto";
import { equipmentCaseNumber } from "../../lib/equipment-sales-case";
import { equipmentConfigurationLabels } from "../../lib/equipment-configurations";
import type { EquipmentMouInput } from "../../lib/equipment-mou";
import { database } from "../db/client";
import { directEquipmentCase, initializeSigningStore, salesCaseId } from "./cases";
import { draftBuyers, draftCatalog, equipmentIncoterms, equipmentTemplate, paymentTerms } from "./draft-catalog";
import { contextFor, draftCompany, normalize, odooRequest, QuoteError, search } from "./odoo";

type Existing = { id: number; name: string; state: string };
const pending = "草稿建立結果待核對。請重新整理並在 Odoo 搜尋案件編號，請勿重複建單。";

async function draftCase(id: string) {
  const key = salesCaseId(id);
  if (!key) return null;
  await initializeSigningStore();
  const sql = database();
  const [row] = await sql`SELECT id::text, document->'input' AS input, document->'terms' AS terms,
    document->'mou'->>'msrpTotal' AS msrp, document->'contact'->>'name' AS name,
    document->'contact'->>'company' AS company, document->'contact'->>'email' AS email,
    document->'contact'->>'address' AS address, document->'contact'->>'jobTitle' AS job_title,
    document->'contact'->>'phone' AS phone, document->'mou'->>'currency' AS currency, quotation_reference, contract_reference,
    odoo_draft_started_at, odoo_draft_id
    FROM pv_equipment_mou_acceptances WHERE id=${key}::uuid AND completed_at IS NOT NULL`;
  if (!row) return null;
  if (row.quotation_reference || row.contract_reference) throw new QuoteError("此案件已登錄正式報價或合約，無法另建草稿。");
  const input = row.input as EquipmentMouInput;
  if (!input || !directEquipmentCase(input.installationMarket, row.terms)) {
    throw new QuoteError("請依已簽 MOU 由當地代理商或指定賣方報價，並在詢價管理登錄文件編號。");
  }
  const base = input.configuration === "plus" ? input.baseConfiguration : input.configuration;
  if (!base || !["economic", "basic", "premium"].includes(base) || !row.email || !row.company || !row.name ||
    !Number.isSafeInteger(input.lines) || input.lines < 1 || input.lines > 10000) {
    throw new QuoteError("已簽 MOU 缺少完整的機型、數量或聯絡資料，請核對案件。");
  }
  return {
    id: key, number: equipmentCaseNumber(key), name: String(row.name || ""), company: String(row.company),
    address: String(row.address || "").trim(), phone: String(row.phone || "").trim(), jobTitle: String(row.job_title || "").trim(),
    email: String(row.email).trim(), variant: equipmentConfigurationLabels[base], plus: input.configuration === "plus",
    quantity: input.lines, trial: input.purchaseOption === "Trial-based PO (TBP)",
    site: [input.installationSite, input.installationPostalCode, input.installationMarket].filter(Boolean).join(", ").replace(/\s+/g, " ").trim(),
    msrp: Number(row.msrp) > 0 && Number.isFinite(Number(row.msrp)) ? Number(row.msrp) : null,
    currency: String(row.currency || ""), started: !!row.odoo_draft_started_at, orderId: Number(row.odoo_draft_id) || null,
  };
}

export async function prepareDraft(id: string) {
  const source = await draftCase(id);
  if (!source) return null;
  const seller = await draftCompany();
  const existing = await search<Existing>("sale.order", [
    ["company_id", "=", seller.id], "|", ["origin", "=", source.number], ["client_order_ref", "=", source.number],
  ], ["id", "name", "state"], 2, "id desc", contextFor(seller.id));
  if (existing.length > 1) throw new QuoteError("此案件已有多筆 Odoo 文件，請在 Odoo 核對，系統不會重複建單。");
  if (existing.length) {
    if (source.orderId && source.orderId !== existing[0].id) throw new QuoteError(pending);
    return { kind: "existing" as const, existing: existing[0], source };
  }
  if (source.started) throw new QuoteError(pending);
  const customer = await draftBuyers(seller.id, source.company, source.email);
  const [terms, template, incoterm, office] = await Promise.all([
    paymentTerms(seller.id), equipmentTemplate(seller.id), equipmentIncoterms(seller.id),
    customer.createFor && !customer.createFor.parentId ? addressSuggestion(source) : null,
  ]);
  const catalog = await draftCatalog(seller.id, source.variant, source.plus, source.quantity);
  // Compare only the main line and PLUS. Services and accessories are outside MOU MSRP.
  const { equipmentTotal, priceDiffers } = equipmentComparison(catalog.lines, 0, source);
  const validUntil = new Date(Date.now() + template.days * 86400000).toISOString().slice(0, 10);
  const data = { source, seller, ...customer, office, terms, template, incoterm, ...catalog, equipmentTotal, priceDiffers, validUntil };
  const version = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  return { kind: "ready" as const, ...data, version };
}

export type DraftPreview = Extract<Awaited<ReturnType<typeof prepareDraft>>, { kind: "ready" }>;

// Serialize customer creation across cases sharing a company or email. On an
// ambiguous response, leave the claim in place and reconcile via the next read.
export async function createCustomer(id: string, staffOid: string, form: FormData) {
  const preview = await prepareDraft(id);
  if (!preview || preview.kind !== "ready" || !preview.createFor || form.get("confirmCustomer") !== "yes" ||
      form.get("version") !== preview.version) throw new QuoteError("請重新核對 MOU 與 Odoo 客戶資料。");
  const { source, seller, createFor } = preview;
  const address = createFor.parentId ? {} : await customerAddress(source.address, form, seller.id, preview.office?.fields);
  const digest = (value: string) => createHash("sha256").update(normalize(value)).digest("hex");
  const sql = database();
  await sql`CREATE TABLE IF NOT EXISTS pv_odoo_customer_claims (
    case_id uuid PRIMARY KEY, company_hash text UNIQUE NOT NULL, email_hash text UNIQUE NOT NULL,
    staff_oid text NOT NULL, started_at timestamptz NOT NULL DEFAULT now()
  )`;
  const [claim] = await sql`INSERT INTO pv_odoo_customer_claims (case_id, company_hash, email_hash, staff_oid)
    SELECT id, ${digest(source.company)}, ${digest(source.email)}, ${staffOid}
    FROM pv_equipment_mou_acceptances WHERE id=${source.id}::uuid AND completed_at IS NOT NULL
      AND quotation_reference IS NULL AND contract_reference IS NULL AND odoo_draft_started_at IS NULL
    ON CONFLICT DO NOTHING RETURNING case_id`;
  const uncertain = "客戶資料正在建立或結果待核對，請重新整理，並至 Odoo 核對聯絡人。";
  if (!claim) throw new QuoteError(uncertain);
  let release = true;
  try {
    const current = await draftBuyers(seller.id, source.company, source.email);
    if (current.createFor?.parentId !== createFor.parentId) throw new QuoteError("客戶已變更，請重新整理。");
    const contact = {
      company_id: seller.id, name: source.name.trim(), email: source.email, is_company: false, type: "contact", lang: "en_US",
      ...(source.jobTitle && { function: source.jobTitle }), ...(source.phone && { phone: source.phone }),
    };
    const vals = createFor.parentId ? { ...contact, parent_id: createFor.parentId } : {
      name: source.company.trim(), company_id: seller.id, is_company: true,
      lang: "en_US", ...address, child_ids: [[0, 0, contact]],
    };
    release = false;
    const response = await odooRequest("res.partner/create", {
      vals_list: [vals], context: { ...contextFor(seller.id), mail_create_nosubscribe: true },
    });
    if ([400, 401, 403, 404, 422].includes(response.status)) {
      release = true;
      throw new QuoteError("Odoo 拒絕新增客戶，請核對聯絡人權限及資料。");
    }
    if (!response.ok) throw new QuoteError(uncertain);
    const ids = await response.json();
    if (!Array.isArray(ids) || ids.length !== 1 || !Number.isSafeInteger(ids[0]) || ids[0] < 1) throw new QuoteError(uncertain);
    release = true;
  } catch (error) {
    throw error instanceof QuoteError ? error : new QuoteError(uncertain);
  } finally {
    if (release) await sql`DELETE FROM pv_odoo_customer_claims WHERE case_id=${source.id}::uuid AND staff_oid=${staffOid}`;
  }
}

function amount(form: FormData, field: string) {
  const value = String(form.get(field) ?? "");
  if (Number(value) <= 0 || !/^\d{1,10}(\.\d{1,2})?$/.test(value)) throw new QuoteError("請輸入有效的美元金額，最多兩位小數。");
  return Number(value).toFixed(2);
}

function draftValues(preview: DraftPreview, form: FormData) {
  if (form.get("version") !== preview.version) throw new QuoteError("案件、價格或客戶已變更，請重新整理後再核對。");
  const partner = preview.buyers.find(b => String(b.id) === form.get("buyer"));
  if (!partner || form.get("confirm") !== "yes") throw new QuoteError("請選擇正確的 Odoo 客戶並確認報價內容。");
  const { source, machines, extension, tool } = preview;
  function field(key: string, fallback = "") {
    const values = form.getAll(key);
    if (values.length > 1 || (values.length && typeof values[0] !== "string")) throw new QuoteError("請核對報價欄位。");
    return String(values[0] ?? fallback);
  }
  const code = field("incoterm", preview.incoterm.code);
  const termOfDelivery = preview.incoterm.options.find(option => option.code === code);
  if (!termOfDelivery) throw new QuoteError("請選擇有效的 Odoo 交貨條件。");
  const location = field("incoterm_location", preview.incoterm.location).trim();
  if (!location || location.length > 255 || /[\x00-\x1F\x7F]/.test(location)) {
    throw new QuoteError("請填寫交貨地點，最多 255 字。");
  }
  const id = field("machine");
  const main = machines.find(item => String(item.id) === id);
  if (!main) throw new QuoteError("請選擇可用的 Odoo 主機品項。");
  function units(key: string, min: number) {
    const raw = field(key, "0");
    if (!/^\d{1,5}$/.test(raw) || Number(raw) < min || Number(raw) > 10000) throw new QuoteError("請核對設備及選配數量。");
    return Number(raw);
  }
  const quantity = units("quantity", 1);
  const plusQty = units("plusQty", 0);
  const toolQty = units("toolQty", 0);
  const rawDiscount = field("discount");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(rawDiscount) || Number(rawDiscount) > 100) {
    throw new QuoteError("折扣請填 0 至 100%，最多兩位小數。");
  }
  const discount = Number(rawDiscount);
  const items = [{ ...main, quantity }];
  if (plusQty) {
    if (!extension) throw new QuoteError("無法取得 PLUS 單價。");
    items.push({ ...extension, quantity: plusQty });
  }
  if (equipmentComparison(items, discount, source).priceDiffers && form.get("confirmPrice") !== "yes") {
    throw new QuoteError("Odoo 設備小計與 MOU 參考價不同，請確認差額。");
  }
  const modes = form.getAll("purchaseMode");
  const mode = modes[0] ?? (source.trial ? "tbp" : "standard");
  if (modes.length > 1 || (mode !== "tbp" && mode !== "standard")) throw new QuoteError("請核對交易方式。");
  const trial = mode === "tbp";
  const term = preview.terms[mode];
  if (!term) throw new QuoteError("請在 Odoo 核對所選交易方式的付款條件。");
  if (toolQty) {
    if (!tool) throw new QuoteError("無法取得 JB Removal Tool 單價。");
    items.push({ ...tool, quantity: toolQty });
  }
  const manDays = field("manDays", "0");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(manDays)) throw new QuoteError("請輸入有效的安裝人日數。");
  if (Number(manDays)) items.push({ ...preview.installation, quantity: Number(manDays) });
  const panels = field("panels", "0");
  if (!/^\d{1,9}$/.test(panels) || (!trial && Number(panels))) throw new QuoteError("請核對 TBP 計費片數。");
  const notes = [trial ? "Trial-based PO (TBP)" : "Standard sales", `Installation site: ${source.site}`];
  notes.push(`Applicable payment terms: ${term.name}.`);
  if (toolQty) notes.push("Handheld JB Removal Tool: DDP to the agreed destination.");
  if (trial) {
    if (form.get("permit") !== "yes") throw new QuoteError("請先確認客戶的太陽能板回收許可及試用名額。");
    const days = Number(form.get("days"));
    if (!Number.isInteger(days) || days < 1 || days > 180) throw new QuoteError("試用天數須為 1 至 180 天。");
    if (!preview.usage) throw new QuoteError("請核對 TBP 單價。");
    if (Number(panels)) items.push({ ...preview.usage, quantity: Number(panels) });
    notes.push(`Trial: ${days} days. Deposit: USD ${amount(form, "deposit")} (separate from subtotal).`,
      "Equipment prices are for reference. The equipment total is not the trial payment due.",
      `TBP usage fee: USD ${preview.usage.price.toFixed(2)} per panel${discount ? " before discount" : ""}.`);
  }
  if (!Number(manDays)) notes.push("Installation, commissioning and training are excluded from this subtotal.");
  const orderLine: [number, number, Record<string, unknown>][] = items.map(item => [0, 0, {
    product_id: item.id, product_uom_qty: item.quantity, price_unit: item.price, discount,
  }]);
  // Reference models are display-only. Never take their prices or quantities from the form.
  const included = new Set([main.id]);
  for (const reference of form.getAll("referenceMachine")) {
    const product = machines.find(item => String(item.id) === reference);
    if (!product || included.has(product.id)) throw new QuoteError("請核對參考機型，不可重複或與主機相同。");
    included.add(product.id);
    orderLine.push([0, 0, {
      product_id: product.id, name: `${product.label} (unit price for reference only)`,
      product_uom_qty: 0, price_unit: product.price, discount: 0,
    }]);
  }
  orderLine.push([0, 0, { display_type: "line_note", name: notes.join("\n") }]);
  const remarks = form.get("remarks") ?? "";
  if (typeof remarks !== "string" || remarks.replace(/\r\n?/g, "\n").length > 2000 ||
      /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(remarks)) throw new QuoteError("請核對報價備註，最多 2,000 字。");
  if (remarks.trim()) orderLine.push([0, 0, { display_type: "line_note", name: remarks.trim().replace(/\r\n?/g, "\n") }]);
  return { partner_id: partner.id, company_id: preview.seller.id, pricelist_id: preview.list.id, state: "draft",
    // Do not preload the Equipment Sales template's other machines or optional lines.
    sale_order_template_id: false, note: preview.template.note, payment_term_id: term.id,
    incoterm: termOfDelivery.id, incoterm_location: location,
    origin: source.number, validity_date: preview.validUntil, order_line: orderLine };
}

// Reserve atomically before the quotation write. A missing response may mean Odoo
// committed the order, so only a definite rejection can release the reservation.
export async function createDraft(id: string, staffOid: string, form: FormData) {
  const preview = await prepareDraft(id);
  if (!preview || preview.kind !== "ready") throw new QuoteError("此案件無法另建草稿，請重新整理確認進度。");
  const vals = draftValues(preview, form);
  const sql = database();
  const key = preview.source.id;
  const [claim] = await sql`UPDATE pv_equipment_mou_acceptances
    SET odoo_draft_started_at=now(), odoo_draft_creator=${staffOid}, odoo_draft_company_id=${preview.seller.id}
    WHERE id=${key}::uuid AND completed_at IS NOT NULL AND quotation_reference IS NULL
    AND contract_reference IS NULL AND odoo_draft_started_at IS NULL RETURNING id`;
  if (!claim) throw new QuoteError("另一位同事已處理此案件，請重新整理。");
  try {
    const response = await odooRequest("sale.order/create", {
      vals_list: [vals], context: { ...contextFor(preview.seller.id), mail_create_nosubscribe: true },
    });
    if ([400, 401, 403, 404, 422].includes(response.status)) {
      await sql`UPDATE pv_equipment_mou_acceptances SET odoo_draft_started_at=NULL, odoo_draft_creator=NULL, odoo_draft_company_id=NULL
        WHERE id=${key}::uuid AND odoo_draft_creator=${staffOid} AND odoo_draft_id IS NULL`;
      throw new QuoteError("Odoo 拒絕建立草稿，請核對銷售權限、客戶及產品設定。");
    }
    if (!response.ok) throw new QuoteError(pending);
    const ids: unknown = await response.json();
    if (!Array.isArray(ids) || ids.length !== 1 || !Number.isSafeInteger(ids[0]) || ids[0] < 1) throw new QuoteError(pending);
    await sql`UPDATE pv_equipment_mou_acceptances SET odoo_draft_id=${ids[0]}
      WHERE id=${key}::uuid AND odoo_draft_creator=${staffOid} AND odoo_draft_id IS NULL`;
  } catch (error) {
    throw error instanceof QuoteError ? error : new QuoteError(pending);
  }
}

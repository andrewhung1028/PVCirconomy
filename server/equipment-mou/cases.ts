import { equipmentMouHasSalesAgent, type EquipmentMouTerms, type EquipmentMouInput } from "../../lib/equipment-mou";
import type { inquiryText } from "../../lib/equipment-mou-copy";
import { database } from "../db/client";

let signingStoreReady: Promise<void> | undefined;

export function initializeSigningStore() {
  signingStoreReady ??= (async () => {
    const sql = database();
    await sql`CREATE TABLE IF NOT EXISTS pv_equipment_mou_acceptances (
      id uuid PRIMARY KEY, document jsonb NOT NULL,
      signed_at timestamptz NOT NULL DEFAULT now(), completed_at timestamptz
    )`;
    // Independently verified public offices. Never amend a signed document to enrich its address.
    await sql`CREATE TABLE IF NOT EXISTS pv_equipment_offices (
      company text NOT NULL, domain text NOT NULL, address text NOT NULL,
      source_url text NOT NULL, verified_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (company, domain, address)
    )`;
    await sql`ALTER TABLE pv_equipment_mou_acceptances
      ADD COLUMN IF NOT EXISTS completed_at timestamptz,
      ADD COLUMN IF NOT EXISTS quotation_reference text,
      ADD COLUMN IF NOT EXISTS contract_reference text,
      ADD COLUMN IF NOT EXISTS odoo_draft_started_at timestamptz,
      ADD COLUMN IF NOT EXISTS odoo_draft_creator text,
      ADD COLUMN IF NOT EXISTS odoo_draft_company_id integer,
      ADD COLUMN IF NOT EXISTS odoo_draft_id integer`;
  })().catch(error => {
    signingStoreReady = undefined;
    throw error;
  });
  return signingStoreReady;
}

export function salesCaseId(value: string) {
  const id = value.trim().replace(/^PV-/i, "");
  return /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ? id.toLowerCase() : null;
}

export const equipmentSeller = "PV Circonomy Company";

// Follow the seller recorded at signature, even if the market configuration changes later.
export function directEquipmentCase(market: string, terms?: EquipmentMouTerms | null) {
  return market !== "JP" && (!terms || (terms.seller === equipmentSeller && !equipmentMouHasSalesAgent(terms)));
}

export async function listSalesCases(query: string) {
  const id = salesCaseId(query);
  if (query && !id) return [];
  await initializeSigningStore();
  const sql = database();
  const rows = await sql`SELECT id::text, document->'contact'->>'company' AS company, document->'contact'->>'email' AS email,
    document->'terms' AS terms,
    document->'input'->>'installationMarket' AS market, document->'input'->>'purchaseOption' AS purchase,
    completed_at, quotation_reference, contract_reference, odoo_draft_started_at, odoo_draft_company_id, odoo_draft_id FROM pv_equipment_mou_acceptances
    WHERE completed_at IS NOT NULL AND (${id}::uuid IS NULL OR id = ${id}::uuid)
    ORDER BY completed_at DESC, id DESC LIMIT 25`;
  return rows.map(row => Object.assign(row, { direct: directEquipmentCase(row.market, row.terms) }));
}

export async function linkSalesDocument(id: string, reference: string, kind: string, verifiedOrderId: number | null = null) {
  if (!salesCaseId(id) || !reference || reference.length > 120 || /[\x00-\x1f]/.test(reference)) return false;
  await initializeSigningStore();
  const sql = database();
  // Replaying the same entry is safe; concurrent entries cannot replace another reference.
  const rows = kind === "quotation"
    ? await sql`UPDATE pv_equipment_mou_acceptances SET quotation_reference=${reference},
        odoo_draft_id=coalesce(odoo_draft_id, ${verifiedOrderId}::integer)
      WHERE id=${id}::uuid AND completed_at IS NOT NULL AND (quotation_reference IS NULL OR quotation_reference=${reference})
        AND (odoo_draft_started_at IS NULL OR ${verifiedOrderId}::integer IS NOT NULL)
        AND (odoo_draft_id IS NULL OR odoo_draft_id=${verifiedOrderId}::integer) RETURNING id`
    : kind === "contract"
      ? await sql`UPDATE pv_equipment_mou_acceptances SET contract_reference=${reference}
        WHERE id=${id}::uuid AND completed_at IS NOT NULL AND quotation_reference IS NOT NULL
        AND (contract_reference IS NULL OR contract_reference=${reference}) RETURNING id` : [];
  return rows.length === 1;
}

export async function getSignedMou(id: string) {
  const caseId = salesCaseId(id);
  if (!caseId) return null;
  await initializeSigningStore();
  const sql = database();
  const [row] = await sql`SELECT id, signed_at, completed_at, document->'content' AS content,
    document->'input'->>'locale' AS locale FROM pv_equipment_mou_acceptances
    WHERE id = ${caseId}::uuid AND completed_at IS NOT NULL`;
  if (!row) return null;
  return {
    id: String(row.id),
    content: row.content as ReturnType<typeof inquiryText>,
    locale: row.locale as EquipmentMouInput["locale"],
    confirmedAt: new Date(row.signed_at).toISOString(),
    completedAt: new Date(row.completed_at).toISOString(),
  };
}

// Quote viewers see only completed cases with a saved reference, not the inquiry/contact list.
export async function listedQuotes(query: string) {
  const id = salesCaseId(query);
  await initializeSigningStore();
  const sql = database();
  return sql`SELECT id::text, document->'contact'->>'company' AS company, quotation_reference
    FROM pv_equipment_mou_acceptances
    WHERE completed_at IS NOT NULL AND quotation_reference IS NOT NULL
      AND document->'input'->>'installationMarket' IS DISTINCT FROM 'JP'
      AND (document->'terms' IS NULL OR (document->'terms'->>'seller' = ${equipmentSeller}
        AND document->'terms'->>'agent' IS NULL
        AND coalesce(document->'terms'->'agentCandidates', '[]'::jsonb) = '[]'::jsonb))
      AND (${query} = '' OR id = ${id}::uuid OR lower(quotation_reference) = lower(${query}))
    ORDER BY completed_at DESC, id DESC LIMIT 25`;
}

export async function quoteCase(id: string) {
  const caseId = salesCaseId(id);
  if (!caseId) return null;
  const [row] = await listSalesCases(caseId);
  if (!row) return null;
  return {
    id: String(row.id), company: String(row.company || ""), email: String(row.email || ""),
    direct: row.direct,
    quotation_reference: row.quotation_reference as string | null,
    draftCompanyId: row.odoo_draft_company_id as number | null,
    draftId: row.odoo_draft_id as number | null,
    pendingDraft: !!row.odoo_draft_started_at && !row.odoo_draft_id,
  };
}

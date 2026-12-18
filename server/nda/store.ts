import "server-only";
import { createHash } from "node:crypto";
import { database } from "../db/client";
import { initializeSigningStore, salesCaseId } from "../equipment-mou/cases";
import { equipmentCaseNumber } from "../../lib/equipment-sales-case";
import type { EquipmentMouReview } from "../../lib/equipment-mou";
import { defaultNdaTopics, ndaTopics, type NdaTopic } from "../../lib/nda-topics";
import { ndaVersion, sellerConsent, signatureConsent, type Agreement, type Signature } from "../../lib/mutual-nda";

import { ndaClauses, noticeB, partyB } from "./terms";
import { marketNames } from "../../lib/our-solution/market";

export const hash = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
export class NdaError extends Error {}
export const invalid = () => new NdaError("文件狀態已變更或邀請已失效，請重新整理。");
export type Staff = { email: string; oid: string; adminRole: string };
export function signerEmails() {
  return (process.env.NDA_SIGNER_EMAIL || "andrew@pvcirconomy.com")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((email) => email.endsWith("@pvcirconomy.com"));
}

export function signerAllowed(staff: Pick<Staff, "email" | "adminRole">, seller: string) {
  return staff.adminRole === "admin" && seller === partyB && signerEmails().includes(staff.email.toLowerCase());
}

let ready: Promise<void> | undefined;
export function initNda() {
  ready ??= (async () => {
    await initializeSigningStore();
    const sql = database();
    await sql`CREATE TABLE IF NOT EXISTS pv_nda_projects (
      id uuid PRIMARY KEY, mou_id uuid UNIQUE REFERENCES pv_equipment_mou_acceptances(id),
      details jsonb, created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
      CHECK ((mou_id IS NOT NULL AND id=mou_id AND details IS NULL) OR (mou_id IS NULL AND details IS NOT NULL))
    )`;
    await sql`ALTER TABLE pv_nda_projects ADD COLUMN IF NOT EXISTS topic_draft jsonb`;
    await sql`CREATE TABLE IF NOT EXISTS pv_mutual_ndas (
      id uuid PRIMARY KEY, case_id uuid NOT NULL REFERENCES pv_nda_projects(id),
      snapshot text NOT NULL, digest text NOT NULL, invited_at timestamptz NOT NULL DEFAULT now(),
      invited_by text NOT NULL, inviter_oid text NOT NULL, deadline timestamptz NOT NULL DEFAULT now()+interval '14 days',
      token_hash text UNIQUE, invitation_sent timestamptz,
      code_hash text, code_sent timestamptz, attempts int NOT NULL DEFAULT 0, sends int NOT NULL DEFAULT 0,
      access_hash text, verified_at timestamptz,
      customer jsonb, seller jsonb, seller_oid text, expires_at timestamptz, protected_until timestamptz,
      closed_at timestamptz, closed_by text,
      pdf_base64 text, pdf_hash text, mail_started timestamptz, mail_accepted timestamptz,
      CHECK (seller IS NULL OR (customer IS NOT NULL AND pdf_hash IS NOT NULL AND expires_at IS NOT NULL))
    )`;
    await sql`ALTER TABLE pv_mutual_ndas
      ADD COLUMN IF NOT EXISTS notice_started timestamptz,
      ADD COLUMN IF NOT EXISTS notice_accepted timestamptz,
      ADD COLUMN IF NOT EXISTS notice_recipients jsonb`;
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS pv_nda_one_current ON pv_mutual_ndas(case_id) WHERE closed_at IS NULL`;
  })().catch((e) => {
    ready = undefined;
    throw e;
  });
  return ready;
}

export function snapshot(row: { [key: string]: unknown }) {
  if (typeof row.snapshot !== "string" || hash(row.snapshot) !== row.digest) throw invalid();
  return JSON.parse(row.snapshot) as Agreement;
}

export function validatedTopics(raw: unknown): NdaTopic[] {
  if (Array.isArray(raw)) {
    const ids = ndaTopics.map((item) => item.id).filter((id) => raw.includes(id));
    if (ids.length === raw.length) return ids;
  }
  throw new NdaError("合作標籤無效，請重新整理後再試。");
}

function draftTerms(state: unknown) {
  // An explicitly cleared selection must stay empty when the draft is reopened.
  const topics = state == null ? [...defaultNdaTopics] : validatedTopics((state as { topics: unknown }).topics);
  return { version: ndaVersion, topics, clauses: ndaClauses(topics) };
}

export async function draftAgreement(caseId: string) {
  const key = salesCaseId(caseId);
  if (!key) return null;
  await initNda();
  const sql = database();
  const [row] =
    await sql`SELECT p.topic_draft,completed_at,document->'contact' AS contact,document->'terms' AS terms,document->'input' AS input
    FROM pv_equipment_mou_acceptances m LEFT JOIN pv_nda_projects p ON p.mou_id=m.id
    WHERE m.id=${key}::uuid AND completed_at IS NOT NULL`;
  if (!row) {
    const [project] = await sql`SELECT details,topic_draft FROM pv_nda_projects WHERE id=${key}::uuid AND mou_id IS NULL`;
    if (!project) return null;
    const { company, address, contact, title, email, subject } = project.details;
    const draft = draftTerms(project.topic_draft);
    const omitSubject = !draft.topics.includes("tbp") && /\b(?:TBP|test[ -]+before[ -]+purchase|trial[ -]+based PO)\b/i.test(subject);
    const agreement: Agreement = {
      ...draft,
      reference: "NDA-" + key,
      mouDate: null,
      ...(omitSubject ? {} : { project: subject }),
      seller: partyB,
      noticeB,
      company,
      address,
      contact,
      title,
      email,
      market: "",
      site: "",
      purchase: "",
      consent: signatureConsent,
      sellerConsent,
    };
    return {
      agreement, mouSeller: null, mouLaw: null, digest: hash(JSON.stringify(agreement)), agent: false,
      topicState: project.topic_draft,
    };
  }
  const { contact, terms, input } = row as unknown as EquipmentMouReview;
  if (
    !contact?.company ||
    !contact.name ||
    !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(contact.email) ||
    !terms?.seller ||
    !terms.governingLaw ||
    !input?.installationMarket
  ) {
    throw new NdaError("已簽 MOU 的公司、聯絡人、準據法或安裝地資料不完整，請先核對原件。");
  }
  const draft = draftTerms(row.topic_draft);
  const purchase = input.purchaseOption || "Standard sales";
  const includePurchase = (purchase === "Standard sales" && draft.topics.includes("sales")) ||
    (purchase === "Trial-based PO (TBP)" && draft.topics.includes("tbp"));
  const agreement: Agreement = {
    ...draft,
    reference: equipmentCaseNumber(key),
    mouDate: new Date(row.completed_at).toISOString(),
    seller: partyB,
    noticeB,
    company: contact.company,
    contact: contact.name,
    title: contact.jobTitle || "",
    address: contact.address || "",
    email: contact.email.trim().toLowerCase(),
    market: marketNames["en-US"][input.installationMarket],
    site: [input.installationSite, input.installationPostalCode].filter(Boolean).join(", "),
    purchase: includePurchase ? purchase : "",
    sellerConsent,
    consent: signatureConsent,
  };
  return {
    agreement,
    topicState: row.topic_draft,
    mouSeller: terms.seller,
    mouLaw: terms.governingLaw,
    digest: hash(JSON.stringify(agreement)),
    agent: !!(terms.agent || terms.agentCandidates?.length),
  };
}

const iso = (value: unknown) =>
  value ? new Date(String(value instanceof Date ? value.toISOString() : value)).toISOString() : null;
export async function ndaHistory(caseId: string) {
  await initNda();
  const sql = database();
  const rows =
    await sql`SELECT id::text, snapshot,digest,invited_at,invited_by,deadline,invitation_sent,customer,seller,
    expires_at,protected_until,closed_at,closed_by,pdf_hash,mail_accepted,mail_started,
    notice_started,notice_accepted,notice_recipients,
    coalesce(expires_at,deadline)<=now() AS expired FROM pv_mutual_ndas WHERE case_id=${caseId}::uuid
    ORDER BY invited_at DESC, id DESC`;
  return rows.map((row) => ({
    id: String(row.id),
    agreement: snapshot(row),
    digest: String(row.digest),
    invited: iso(row.invited_at)!,
    by: String(row.invited_by),
    deadline: iso(row.deadline)!,
    sent: iso(row.invitation_sent),
    customer: row.customer as Signature | null,
    seller: row.seller as Signature | null,
    expires: iso(row.expires_at),
    protectedUntil: iso(row.protected_until),
    closed: iso(row.closed_at),
    closedBy: row.closed_by as string | null,
    pdfHash: row.pdf_hash as string | null,
    noticeStarted: iso(row.notice_started),
    noticeAccepted: iso(row.notice_accepted),
    noticeRecipients: (row.notice_recipients ?? []) as string[],
    mailed: iso(row.mail_accepted),
    sending: iso(row.mail_started),
    active: !row.closed_at && !row.expired,
    status: ndaStatus(row),
  }));
}

function ndaStatus(row: Record<string, unknown>) {
  return row.seller
    ? row.expired
      ? "已到期"
      : "已生效"
    : row.closed_by
      ? "已撤回"
      : row.expired
        ? "邀請已到期"
        : row.customer
          ? "待我方簽署"
          : row.invitation_sent
            ? "待客戶簽署"
            : "邀請待確認";
}

export async function completedPdf(caseId: string, id: string) {
  if (!salesCaseId(caseId) || !salesCaseId(id)) return null;
  await initNda();
  const sql = database();
  const [row] = await sql`SELECT pdf_base64,pdf_hash,customer,seller FROM pv_mutual_ndas
    WHERE case_id=${caseId}::uuid AND id=${id}::uuid AND seller IS NOT NULL`;
  if (!row) return null;
  const bytes = Buffer.from(row.pdf_base64, "base64");
  if (hash(bytes) !== row.pdf_hash) throw invalid();
  return {
    bytes,
    name: "NDA-" + id + ".pdf",
    customer: row.customer.email as string,
    seller: row.seller.email as string,
  };
}

export async function ndaStatuses(ids: string[]) {
  const result = new Map<string, string>();
  if (!ids.length) return result;
  await initNda();
  const sql = database();
  const rows =
    await sql`SELECT DISTINCT ON(case_id) case_id, customer IS NOT NULL AS customer, seller IS NOT NULL AS seller,
    closed_by, invitation_sent, coalesce(expires_at,deadline)<=now() AS expired
    FROM pv_mutual_ndas WHERE case_id=ANY(${ids}::uuid[]) ORDER BY case_id, invited_at DESC,id DESC`;
  for (const row of rows) result.set(row.case_id, ndaStatus(row));
  return result;
}

export async function standaloneList(term: string, page: number) {
  await initNda();
  const sql = database();
  const rows =
    await sql`SELECT id,details->>'company' AS company,details->>'email' AS email,details->>'subject' AS subject,created_at
    FROM pv_nda_projects WHERE mou_id IS NULL AND
    strpos(lower(concat_ws(' ',details->>'company',details->>'email',details->>'subject','NDA-'||id)),lower(${term}::text))>0
    ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET ${page * 25}`;
  const statuses = await ndaStatuses(rows.map((r) => r.id));
  return {
    more: rows.length > 25,
    items: rows
      .slice(0, 25)
      .map((r) => ({
        id: String(r.id),
        company: String(r.company),
        email: String(r.email),
        subject: String(r.subject),
        created: iso(r.created_at)!,
        status: statuses.get(r.id) ?? "草稿",
      })),
  };
}

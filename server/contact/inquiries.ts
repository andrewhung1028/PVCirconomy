import { database } from "../db/client";

const pageSize = 25;

export async function ensureContactInquiries() {
  const sql = database();
  await sql`CREATE TABLE IF NOT EXISTS pv_contact_inquiries (
    id uuid PRIMARY KEY,
    reference text UNIQUE NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    company text NOT NULL DEFAULT '',
    topic text NOT NULL,
    message text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  return sql;
}

export type ContactInquiry = {
  id: string;
  reference: string;
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  created_at: string;
};

export async function listContactInquiries(before: unknown) {
  const cursor = typeof before === "string" && Number.isFinite(Date.parse(before)) ? new Date(before).toISOString() : null;
  const sql = await ensureContactInquiries();
  const rows = await sql`SELECT id::text AS id, reference, name, email, company, topic, message, created_at
    FROM pv_contact_inquiries
    WHERE (${cursor}::timestamptz IS NULL OR created_at < ${cursor}::timestamptz)
    ORDER BY created_at DESC, id DESC
    LIMIT ${pageSize + 1}` as ContactInquiry[];
  const records = rows.slice(0, pageSize).map(row => ({ ...row, created_at: new Date(row.created_at).toISOString() }));
  return {
    records,
    older: rows.length > pageSize ? records.at(-1)?.created_at : undefined,
    showLatest: cursor !== null,
  };
}

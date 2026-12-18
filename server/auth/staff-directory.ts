import "server-only";
import { database } from "../db/client";
import { initialRoles, isStaffRole, staffRole, type StaffRole } from "./roles";

export function staffAddress(value: string) {
  const email = value.trim().toLowerCase();
  if (!/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:pvcirconomy\.com|tsgc\.com\.tw)$/.test(email)
      || email.split("@")[0].length > 64) return null;
  return email;
}

// Provision on first use. Serializing DDL avoids collisions between proxy and page workers.
async function initialize() {
  const sql = database();
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(194782652)`,
    sql`CREATE TABLE IF NOT EXISTS pv_staff_roles (
      email text PRIMARY KEY,
      role text NOT NULL CHECK (role IN ('admin','sales','viewer','denied')),
      revision integer NOT NULL DEFAULT 1
    )`,
    sql`CREATE TABLE IF NOT EXISTS pv_staff_role_events (
      id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      email text NOT NULL, old_role text, new_role text NOT NULL, actor text NOT NULL,
      actor_oid text NOT NULL, changed_at timestamptz NOT NULL DEFAULT now()
    )`,
    sql`INSERT INTO pv_staff_roles(email, role)
      SELECT key, value FROM jsonb_each_text(${JSON.stringify(initialRoles)}::jsonb)
      ON CONFLICT (email) DO NOTHING`,
  ]);
}

async function readDirectory<T>(query: () => Promise<T>) {
  try {
    return await query();
  } catch (error) {
    if ((error as {code?: string})?.code !== "42P01") throw error;
    await initialize();
    return query();
  }
}

// Never cache a permission in the login token. A revoked grant must stay revoked on DB errors.
export async function effectiveRole(email: string): Promise<StaffRole> {
  const address = staffAddress(email);
  if (!address) return "denied";
  if (!process.env.DATABASE_URL && !process.env.VERCEL) return staffRole(address);
  const sql = database();
  const [row] = await readDirectory(() => sql`SELECT role FROM pv_staff_roles WHERE email=${address}`);
  return isStaffRole(row?.role) ? row.role : "denied";
}

export async function staffDirectory() {
  const sql = database();
  const rows = await readDirectory(() => sql`SELECT email, role, revision FROM pv_staff_roles ORDER BY email`);
  const events = await sql`SELECT email, old_role, new_role, actor, changed_at FROM pv_staff_role_events ORDER BY id DESC LIMIT 20`;
  return {
    users: rows.map(row => ({email: String(row.email), role: row.role as StaffRole, revision: Number(row.revision)})),
    events: events.map(row => ({email: String(row.email), before: row.old_role as StaffRole | null,
      after: row.new_role as StaffRole, actor: String(row.actor), time: new Date(row.changed_at).toISOString()})),
  };
}

export async function setStaffRole(actor: {email: string; oid: string}, target: string, role: string, revision: number) {
  const email = staffAddress(target);
  const admin = staffAddress(actor.email);
  if (!email || !admin || !actor.oid || !isStaffRole(role) || !Number.isSafeInteger(revision)
      || revision < 0 || revision > 2147483646 || (!revision && role === "denied")) return "invalid";
  if (email === admin) return "self";

  const sql = database();
  // Check the actor under the same lock as the edit, including when two admins edit each other.
  // Revision zero is an insert only. A stale form cannot overwrite a concurrent update.
  const changed = await sql`WITH locked AS MATERIALIZED (
    SELECT email, role, revision FROM pv_staff_roles
    WHERE email IN (${admin}, ${email}) ORDER BY email FOR UPDATE
  ), allowed AS (
    SELECT 1 FROM locked WHERE email=${admin} AND role='admin'
  ), added AS (
    INSERT INTO pv_staff_roles (email, role)
    SELECT ${email}, ${role} FROM allowed WHERE ${revision}::integer=0
    ON CONFLICT DO NOTHING RETURNING email, role
  ), edited AS (
    UPDATE pv_staff_roles r SET role=${role}, revision=r.revision+1
    FROM locked l, allowed
    WHERE r.email=${email} AND l.email=r.email AND r.revision=${revision}::integer AND r.role<>${role}
    RETURNING r.email, l.role AS old_role, r.role
  )
  INSERT INTO pv_staff_role_events (email, old_role, new_role, actor, actor_oid)
    SELECT email, NULL, role, ${admin}, ${actor.oid} FROM added
    UNION ALL SELECT email, old_role, role, ${admin}, ${actor.oid} FROM edited
    RETURNING email`;
  return changed.length === 1 ? "saved" : "conflict";
}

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
async function initialize(missingTable: boolean) {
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
    ...(missingTable ? [sql`INSERT INTO pv_staff_roles(email, role)
      SELECT key, value FROM jsonb_each_text(${JSON.stringify(initialRoles)}::jsonb)
      ON CONFLICT (email) DO NOTHING`] : []),
    // Only rows predating the new column inherit access. New rows always default
    // to false, and re-running initialization never undoes an explicit revocation.
    sql`ALTER TABLE pv_staff_roles ADD COLUMN IF NOT EXISTS simulator boolean`,
    sql`UPDATE pv_staff_roles SET simulator=(role IN ('admin','sales','viewer')) WHERE simulator IS NULL`,
    sql`ALTER TABLE pv_staff_roles ALTER COLUMN simulator SET DEFAULT false,
      ALTER COLUMN simulator SET NOT NULL`,
    sql`ALTER TABLE pv_staff_role_events ADD COLUMN IF NOT EXISTS old_simulator boolean,
      ADD COLUMN IF NOT EXISTS new_simulator boolean`,
  ]);
}

async function readDirectory<T>(query: () => Promise<T>) {
  try {
    return await query();
  } catch (error) {
    const code = (error as {code?: string})?.code;
    if (code !== "42P01" && code !== "42703") throw error;
    await initialize(code === "42P01");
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

export async function canUseSimulator(email: string): Promise<boolean> {
  const address = staffAddress(email);
  if (!address) return false;
  const sql = database();
  const [row] = await readDirectory(() => sql`SELECT simulator FROM pv_staff_roles WHERE email=${address}`);
  return row?.simulator === true;
}

export async function staffDirectory() {
  const sql = database();
  const rows = await readDirectory(() => sql`SELECT email, role, simulator, revision FROM pv_staff_roles ORDER BY email`);
  const events = await readDirectory(() => sql`SELECT email, old_role, new_role, old_simulator, new_simulator,
    actor, changed_at FROM pv_staff_role_events ORDER BY id DESC LIMIT 20`);
  return {
    users: rows.map(row => ({email: String(row.email), role: row.role as StaffRole, simulator: row.simulator === true, revision: Number(row.revision)})),
    events: events.map(row => ({email: String(row.email), before: row.old_role as StaffRole | null,
      after: row.new_role as StaffRole, simulatorBefore: row.old_simulator as boolean | null,
      simulatorAfter: row.new_simulator as boolean | null, actor: String(row.actor), time: new Date(row.changed_at).toISOString()})),
  };
}

export async function setStaffRole(actor: {email: string; oid: string}, target: string, role: string,
    revision: number, simulator: boolean, confirmAdmin = false) {
  const email = staffAddress(target);
  const admin = staffAddress(actor.email);
  if (!email || !admin || !actor.oid || !isStaffRole(role) || !Number.isSafeInteger(revision)
      || revision < 0 || revision > 2147483646 || typeof simulator !== "boolean"
      || (!revision && role === "denied" && !simulator)) return "invalid";
  if (email === admin && (role !== "admin" || !revision)) return "self";
  const requiresConfirmation = role === "admin" && confirmAdmin !== true;
  if (!revision && requiresConfirmation) return "confirm";

  // Lock and re-check the actor and the target in a single statement. A simulator
  // change does not require reconfirming an existing admin role, but promotion does.
  const sql = database();
  const changed = await readDirectory(() => sql`WITH locked AS MATERIALIZED (
    SELECT email, role, simulator, revision FROM pv_staff_roles
    WHERE email IN (${admin}, ${email}) ORDER BY email FOR UPDATE
  ), allowed AS (
    SELECT 1 FROM locked WHERE email=${admin} AND role='admin'
  ), added AS (
    INSERT INTO pv_staff_roles (email, role, simulator)
    SELECT ${email}, ${role}, ${simulator}::boolean FROM allowed WHERE ${revision}::integer=0
    ON CONFLICT DO NOTHING RETURNING email, role, simulator
  ), edited AS (
    UPDATE pv_staff_roles r SET role=${role}, simulator=${simulator}::boolean, revision=r.revision+1
    FROM locked l, allowed
    WHERE r.email=${email} AND l.email=r.email AND r.revision=${revision}::integer
      AND (NOT ${requiresConfirmation}::boolean OR l.role='admin')
      AND (r.role<>${role} OR r.simulator<>${simulator}::boolean)
    RETURNING r.email, l.role AS old_role, r.role, l.simulator AS old_simulator, r.simulator
  ), recorded AS (
    INSERT INTO pv_staff_role_events (email, old_role, new_role, old_simulator, new_simulator, actor, actor_oid)
      SELECT email, NULL, role, NULL, simulator, ${admin}::text, ${actor.oid}::text FROM added
      UNION ALL SELECT email, old_role, role, old_simulator, simulator, ${admin}::text, ${actor.oid}::text FROM edited
      RETURNING email
  )
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM recorded) THEN 'saved'
    WHEN ${requiresConfirmation}::boolean AND EXISTS (
      SELECT 1 FROM locked, allowed WHERE email=${email} AND revision=${revision}::integer AND role<>'admin'
    ) THEN 'confirm'
    ELSE 'conflict' END AS outcome`);
  if (changed[0]?.outcome === "saved") return "saved";
  return changed[0]?.outcome === "confirm" ? "confirm" : "conflict";
}

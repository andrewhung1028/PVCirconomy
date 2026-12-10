import { database } from "@/server/db/client";
import { limit } from "@/server/delivery/limits";
import { jsonBody, reply, sameOrigin } from "@/server/delivery/http";

export const runtime = "nodejs";

const topics = ["general", "investment", "partnership", "equipment", "recycling"] as const;

function text(value: unknown, max: number) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= max ? value.trim() : null;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply({ error: "invalid_origin" }, 403);
  if (!process.env.DATABASE_URL) return reply({ error: "database_unavailable" }, 503);
  try {
    if (await limit(request, "contact", 8, 3600) === false) return reply({ error: "rate_limited" }, 429);
  } catch {
    return reply({ error: "database_unavailable" }, 503);
  }
  let body: Record<string, unknown>;
  try { body = await jsonBody(request, 20000); } catch { return reply({ error: "invalid_body" }, 400); }
  const name = text(body.name, 200);
  const email = typeof body.email === "string" && body.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ? body.email.trim() : null;
  const company = typeof body.company === "string" && body.company.length <= 200 ? body.company.trim() : "";
  const message = text(body.message, 4000);
  const topic = topics.includes(body.topic as typeof topics[number]) ? body.topic : "general";
  if (!name || !email || !message) return reply({ error: "Please provide your name, email and message." }, 400);
  const id = crypto.randomUUID();
  const reference = `CI-${id.slice(-8).toUpperCase()}`;
  try {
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
    await sql`INSERT INTO pv_contact_inquiries (id, reference, name, email, company, topic, message)
      VALUES (${id}, ${reference}, ${name}, ${email}, ${company}, ${topic}, ${message})`;
    return reply({ ok: true, reference });
  } catch {
    return reply({ error: "Unable to save your inquiry. Please try again." }, 503);
  }
}

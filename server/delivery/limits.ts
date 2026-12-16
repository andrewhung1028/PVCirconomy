import { createHash } from "node:crypto";
import { database } from "../db/client";
import { initializeDelivery } from "./store";

export function limit(request: Pick<Request, "headers">, kind: string, max: number, seconds: number) {
  const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown";
  return limitKey(kind, ip.split(",")[0].trim(), max, seconds);
}

export async function limitKey(kind: string, key: string, max: number, seconds: number) {
  await initializeDelivery();
  const bucket = createHash("sha256").update(kind + "|" + key).digest("hex");
  const sql = database();
  const [row] = await sql`INSERT INTO pv_delivery_rate_limits(bucket,requests,expires_at)
    VALUES(${bucket},1,now()+(${seconds}*interval '1 second'))
    ON CONFLICT(bucket) DO UPDATE SET
      requests=CASE WHEN pv_delivery_rate_limits.expires_at<=now() THEN 1 ELSE pv_delivery_rate_limits.requests+1 END,
      expires_at=CASE WHEN pv_delivery_rate_limits.expires_at<=now() THEN now()+(${seconds}*interval '1 second') ELSE pv_delivery_rate_limits.expires_at END
    RETURNING requests`;
  return row.requests <= max;
}

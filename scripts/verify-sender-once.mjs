// Read-only mailbox resolution for the single address approved in the production check.
import { neon } from "@neondatabase/serverless";

const from = "business@pvcirconomy.com";
const to = "andrew@pvcirconomy.com";
const sha = process.env.VERCEL_GIT_COMMIT_SHA;

async function check() {
  if (process.env.VERCEL_ENV !== "production" || !sha || !process.env.DATABASE_URL) return;
  const sql = neon(process.env.DATABASE_URL);
  const [job] = await sql`UPDATE pv_mail_sender_checks SET state='claimed', updated_at=NOW()
    WHERE revision=${sha} AND state='ready' AND expires_at>NOW()
    AND sender=${from} AND recipient=${to} RETURNING revision`;
  if (!job) return;

  const record = (state, detail) => sql`UPDATE pv_mail_sender_checks
    SET state=${state},detail=${detail},updated_at=NOW() WHERE revision=${sha}`;
  const failure = async (stage, response) => {
    const data = await response.json().catch(() => null);
    const code = data?.error?.code || data?.error;
    await record(stage, response.status + " " + (/^[a-zA-Z0-9_.-]{1,80}$/.test(code || "") ? code : ""));
  };
  if (process.env.MICROSOFT_MAIL_ENABLED !== "true") return record("disabled", "");
  const tokenResponse = await fetch("https://login.microsoftonline.com/" + process.env.MICROSOFT_TENANT_ID + "/oauth2/v2.0/token", {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({
      client_id: process.env.MICROSOFT_CLIENT_ID, client_secret: process.env.MICROSOFT_CLIENT_SECRET,
      grant_type: "client_credentials", scope: "https://graph.microsoft.com/.default",
    }),
  });
  if (!tokenResponse.ok) return failure("auth_failed", tokenResponse);
  const token = await tokenResponse.json();
  const headers = { Authorization: "Bearer " + token.access_token, "Content-Type": "application/json" };
  // Only check exact matches. No new permissions, user lists, message content or email submissions.
  const address = from.replaceAll("'", "''");
  const base = "https://graph.microsoft.com/v1.0/";
  async function lookup(path, select, filter) {
    const query = new URLSearchParams({ "$select": select });
    if (filter) {
      query.set("$filter", filter);
      query.set("$top", "2");
      query.set("$count", "true");
    }
    try {
      const res = await fetch(base + path + "?" + query, {
        method:"GET", headers:{...headers, ConsistencyLevel:"eventual"}, redirect:"error",
        signal:AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (!res.ok) return {http:res.status,code:String(data.error?.code || "").slice(0,60)};
      if (!filter) return {http:res.status};
      const exact = data.value.find(item=>item.mail?.toLowerCase()===from);
      const result = {matches:data.value.length,primary:!!exact};
      if (path === "users" && exact) {
        // Only a matching primary address can be a candidate. Keep its identifier in the private check.
        result.id = exact.id;
        result.mailbox = await lookup("users/" + encodeURIComponent(exact.id) + "/mailFolders/sentitems", "id");
      }
      return result;
    } catch { return {http:"unavailable"}; }
  }
  const checks = {
    direct: await lookup("users/" + encodeURIComponent(from) + "/mailFolders/sentitems","id"),
    primary: await lookup("users","id,mail","mail eq '" + address + "'"),
    alias: await lookup("users","id,mail","proxyAddresses/any(p:p eq 'smtp:" + address + "')"),
    group: await lookup("groups","mail","mail eq '" + address + "'"),
  };
  await record("checked", JSON.stringify(checks));
}
await check().catch(() => console.error("Address check incomplete."));

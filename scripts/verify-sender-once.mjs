// One authorized delivery check. Only a matching, unexpired, single-use production job can send.
// No HTTP endpoint, no retries and no form or quotation records.
import { neon } from "@neondatabase/serverless";
import { setTimeout as wait } from "node:timers/promises";

const from = "business@pvcirconomy.com";
const to = "andrew@pvcirconomy.com";
const sha = process.env.VERCEL_GIT_COMMIT_SHA;
const mailbox = "https://graph.microsoft.com/v1.0/users/" + encodeURIComponent(from);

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
  const subject = "PV Circonomy 網站寄件測試 · " + sha.slice(0, 8);
  const message = {
    subject,
    body: {contentType: "Text", content: "Andrew 您好，\n\n這是您指定的網站寄件測試。請確認這封信的寄件人顯示為 business@pvcirconomy.com。\n\n本信僅供測試，無須回覆。\n\nPV Circonomy"},
    toRecipients: [{emailAddress:{address:to}}],
  };
  await record("sending", "");
  const sent = await fetch(mailbox + "/sendMail", {
    method: "POST", headers, body: JSON.stringify({message, saveToSentItems:true}),
    redirect: "error", signal: AbortSignal.timeout(15000),
  });
  if (!sent.ok) return failure("rejected", sent);
  await record("accepted", String(sent.status));
  // Inspect only the sender and recipient on this exact test's sent copy.
  const query = new URLSearchParams({
    "$filter": "subject eq '" + subject + "'", "$select": "from,toRecipients", "$top": "1",
  });
  for (const delay of [1500, 4000, 8000]) {
    await wait(delay);
    const result = await fetch(mailbox + "/mailFolders/sentitems/messages?" + query, {
      method: "GET", headers, redirect: "error", signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) return failure("accepted_read_unavailable", result);
    const [copy] = (await result.json()).value;
    if (!copy) continue;
    const matches = copy.from?.emailAddress?.address?.toLowerCase() === from &&
      copy.toRecipients?.length === 1 && copy.toRecipients[0].emailAddress.address.toLowerCase() === to;
    return record(matches ? "verified" : "address_mismatch", String(sent.status));
  }
}
await check().catch(() => console.error("Sender check incomplete. Check the delivery record before taking any further action."));

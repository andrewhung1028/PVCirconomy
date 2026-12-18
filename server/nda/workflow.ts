import "server-only";
import { createHmac, randomBytes, randomInt, randomUUID } from "node:crypto";
import { database } from "../db/client";
import { authConfig } from "../auth/microsoft";
import { sendBusinessCaseMessage } from "../delivery/communications";
import { ndaDate, type Signature } from "../../lib/mutual-nda";
import {
  completedPdf,
  draftAgreement,
  hash,
  initNda,
  invalid,
  NdaError,
  signerAllowed,
  snapshot,
  validatedTopics,
  type Staff,
} from "./store";
import { ndaPdf } from "./pdf";

function mail(email: string, subject: string, content: string, file?: Awaited<ReturnType<typeof completedPdf>>) {
  return sendBusinessCaseMessage(
    {
      subject: "PV Circulator | " + subject,
      body: { contentType: "Text", content },
      toRecipients: [{ emailAddress: { address: email } }],
      ...(file ? { ccRecipients: [{ emailAddress: { address: file.seller } }] } : {}),
    },
    file ? [{ name: file.name, bytes: file.bytes }] : [],
  );
}

const secret = () => randomBytes(32).toString("base64url");
const validSecret = (s: string) => /^[A-Za-z0-9_-]{43}$/.test(s);
function codeHash(token: string, code: string) {
  const config = authConfig();
  if (!config) throw invalid();
  return createHmac("sha256", config.key)
    .update("nda-code:" + token + ":" + code)
    .digest("hex");
}
export function validSignature(name: string, title: string, place: string, consent: boolean) {
  return (
    consent &&
    [name, title, place].every(
      (s) =>
        typeof s === "string" &&
        s.trim().length > 0 &&
        s.length <= 120 &&
        !/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s),
    )
  );
}
function operator(staff: Staff) {
  if (!staff.oid || !["admin", "sales"].includes(staff.adminRole)) throw invalid();
}

async function ensureProject(caseId: string, mou: boolean, staff: Staff) {
  if (!mou) return;
  const sql = database();
  await sql`INSERT INTO pv_nda_projects (id,mou_id,created_by) VALUES (${caseId}::uuid,${caseId}::uuid,${staff.email})
    ON CONFLICT DO NOTHING`;
}

export async function saveTopics(caseId: string, digest: string, values: unknown[], staff: Staff) {
  operator(staff);
  const topics = validatedTopics(values);
  const draft = await draftAgreement(caseId);
  if (!draft || draft.digest !== digest) throw invalid();
  await ensureProject(caseId, !!draft.agreement.mouDate, staff);
  const sql = database();
  const [saved] = await sql`UPDATE pv_nda_projects
    SET topic_draft=${JSON.stringify({ topics, revision: randomUUID() })}::jsonb
    WHERE id=${caseId}::uuid AND topic_draft IS NOT DISTINCT FROM ${draft.topicState == null ? null : JSON.stringify(draft.topicState)}::jsonb
    AND NOT EXISTS (SELECT 1 FROM pv_mutual_ndas WHERE case_id=${caseId}::uuid
      AND closed_at IS NULL AND coalesce(expires_at,deadline)>now())
    RETURNING id`;
  if (!saved) throw invalid();
}

export async function invite(caseId: string, digest: string, staff: Staff) {
  operator(staff);
  const draft = await draftAgreement(caseId);
  const config = authConfig();
  if (!draft || draft.digest !== digest || !config) throw invalid();
  const { agreement } = draft;
  if (agreement.email === staff.email.toLowerCase()) throw new NdaError("邀請人與客戶不得使用同一信箱。");
  const token = secret(),
    id = randomUUID(),
    sql = database();
  await ensureProject(caseId, !!agreement.mouDate, staff);
  await sql`UPDATE pv_mutual_ndas SET closed_at=now(),token_hash=NULL,code_hash=NULL,access_hash=NULL
    WHERE case_id=${caseId}::uuid AND closed_at IS NULL AND coalesce(expires_at,deadline)<=now()`;
  // Reserve the reviewed topic revision atomically with the invitation so a concurrent edit cannot slip in.
  const [created] = await sql`WITH reserved AS (
    UPDATE pv_nda_projects SET topic_draft=${JSON.stringify({ topics: agreement.topics ?? [], revision: id })}::jsonb
    WHERE id=${caseId}::uuid AND topic_draft IS NOT DISTINCT FROM ${draft.topicState == null ? null : JSON.stringify(draft.topicState)}::jsonb
      AND NOT EXISTS (SELECT 1 FROM pv_mutual_ndas WHERE case_id=${caseId}::uuid AND closed_at IS NULL)
    RETURNING id
  )
    INSERT INTO pv_mutual_ndas(id,case_id,snapshot,digest,invited_by,inviter_oid,token_hash)
    SELECT ${id}::uuid,id,${JSON.stringify(agreement)},${digest},${staff.email},${staff.oid},${hash(token)} FROM reserved
    ON CONFLICT DO NOTHING RETURNING deadline`;
  if (!created) throw invalid();
  try {
    await mail(
      agreement.email,
      "Mutual NDA invitation",
      [
        "Please review the Mutual Non-Disclosure Agreement for " + agreement.reference + ".",
        "Use the link below and request a verification code at this email address. Do not forward this link.",
        new URL("/nda/#" + token, config.origin).toString(),
        "Both signatures are required by " + ndaDate(created.deadline) + ".",
        "If you cannot sign for your company or the details are incorrect, contact your sales representative.",
      ].join("\n\n"),
    );
    await sql`UPDATE pv_mutual_ndas SET invitation_sent=now() WHERE id=${id}::uuid`;
  } catch {
    throw new NdaError("無法確認邀請是否送達。請重新整理並核對寄件備份，必要時撤回後重新邀請。");
  }
}

export async function withdraw(caseId: string, id: string, staff: Staff) {
  operator(staff);
  const sql = database();
  const [row] = await sql`UPDATE pv_mutual_ndas SET closed_at=now(),closed_by=${staff.email},
    token_hash=NULL,code_hash=NULL,access_hash=NULL WHERE case_id=${caseId}::uuid AND id=${id}::uuid
    AND seller IS NULL AND closed_at IS NULL AND deadline>now() RETURNING id`;
  if (!row) throw invalid();
}

// The invitation secret stays in the URL fragment. No agreement data is returned until mailbox verification.
export async function requestCode(token: string) {
  if (!validSecret(token)) throw invalid();
  await initNda();
  const sql = database(),
    code = String(randomInt(100000, 1000000));
  const [row] = await sql`UPDATE pv_mutual_ndas SET code_sent=now(),code_hash=${codeHash(token, code)},
    attempts=0,sends=sends+1 WHERE token_hash=${hash(token)} AND customer IS NULL AND deadline>now()
    AND closed_at IS NULL AND sends<10 AND (code_sent IS NULL OR code_sent<now()-interval '60 seconds')
    RETURNING snapshot,digest`;
  if (!row) throw invalid();
  await mail(
    snapshot(row).email,
    "NDA verification code",
    "Your verification code is " +
      code +
      ". It expires in 10 minutes. Do not share it. If you did not request it, ignore this email.",
  );
}

export async function verifyCode(token: string, code: string) {
  if (!validSecret(token) || !/^\d{6}$/.test(code)) throw invalid();
  const sql = database(),
    access = secret(),
    expected = codeHash(token, code);
  const [row] = await sql`UPDATE pv_mutual_ndas SET attempts=attempts+1,
    access_hash=CASE WHEN code_hash=${expected} THEN ${hash(access)} ELSE access_hash END,
    verified_at=CASE WHEN code_hash=${expected} THEN now() ELSE verified_at END,
    code_hash=CASE WHEN code_hash=${expected} THEN NULL ELSE code_hash END
    WHERE token_hash=${hash(token)} AND code_hash IS NOT NULL AND attempts<5
      AND code_sent>now()-interval '10 minutes' AND deadline>now() AND closed_at IS NULL AND customer IS NULL
    RETURNING snapshot,digest,access_hash,deadline`;
  if (!row || row.access_hash !== hash(access)) throw invalid();
  return { agreement: snapshot(row), access, digest: row.digest, deadline: new Date(row.deadline).toISOString() };
}

export async function customerSign(
  access: string,
  digest: string,
  name: string,
  title: string,
  place: string,
  consent: boolean,
) {
  if (!validSecret(access) || !validSignature(name, title, place, consent)) throw invalid();
  const sql = database();
  const [row] = await sql`SELECT snapshot,digest,verified_at FROM pv_mutual_ndas
    WHERE access_hash=${hash(access)} AND digest=${digest} AND closed_at IS NULL`;
  if (!row) throw invalid();
  const a = snapshot(row);
  if (name.trim().normalize("NFC") !== a.contact.trim().normalize("NFC")) throw invalid();
  const sig: Signature = {
    name: name.trim(),
    title: title.trim(),
    place: place.trim(),
    email: a.email,
    signed: new Date().toISOString(),
    verified: new Date(row.verified_at).toISOString(),
    method: "Email verification code",
    digest,
  };
  const [saved] = await sql`UPDATE pv_mutual_ndas SET customer=${JSON.stringify(sig)}::jsonb,
    token_hash=NULL,access_hash=NULL,code_hash=NULL WHERE access_hash=${hash(access)} AND digest=${digest}
    AND customer IS NULL AND verified_at>now()-interval '30 minutes' AND deadline>now() AND closed_at IS NULL RETURNING id`;
  if (!saved) throw invalid();
  return { signed: sig.signed, reference: a.reference };
}

export function anniversary(iso: string, years: number) {
  const date = new Date(iso),
    month = date.getUTCMonth();
  date.setUTCFullYear(date.getUTCFullYear() + years);
  if (date.getUTCMonth() !== month) date.setUTCDate(0);
  return date.toISOString();
}

export async function countersign(
  caseId: string,
  id: string,
  digest: string,
  staff: Staff,
  name: string,
  title: string,
  place: string,
  consent: boolean,
) {
  if (!staff.oid || staff.adminRole !== "admin" || !validSignature(name, title, place, consent)) throw invalid();
  const sql = database();
  const [row] = await sql`SELECT snapshot,digest,customer FROM pv_mutual_ndas WHERE case_id=${caseId}::uuid
    AND id=${id}::uuid AND customer IS NOT NULL AND seller IS NULL AND deadline>now() AND closed_at IS NULL`;
  if (!row || row.digest !== digest || row.customer.digest !== digest) throw invalid();
  const agreement = snapshot(row);
  if (!signerAllowed(staff, agreement.seller) || staff.email.toLowerCase() === agreement.email) throw invalid();
  const signed = new Date().toISOString();
  const seller: Signature = {
    name: name.trim(),
    title: title.trim(),
    place: place.trim(),
    email: staff.email,
    signed,
    verified: signed,
    method: "Microsoft staff session checked",
    digest,
  };
  const expires = anniversary(signed, 5),
    protectedUntil = expires;
  const pdf = await ndaPdf({ id, agreement, customer: row.customer, seller, expires, protectedUntil, digest });
  const [saved] = await sql`UPDATE pv_mutual_ndas SET seller=${JSON.stringify(seller)}::jsonb,seller_oid=${staff.oid},
    expires_at=${expires},protected_until=${protectedUntil},pdf_base64=${pdf.toString("base64")},pdf_hash=${hash(pdf)}
    WHERE case_id=${caseId}::uuid AND id=${id}::uuid AND digest=${digest} AND seller IS NULL
      AND customer IS NOT NULL AND deadline>now() AND closed_at IS NULL RETURNING id`;
  if (!saved) throw invalid();
  await deliver(caseId, id, staff);
}

export async function deliver(caseId: string, id: string, staff: Staff) {
  operator(staff);
  const file = await completedPdf(caseId, id);
  if (!file) throw invalid();
  const sql = database();
  const [claim] = await sql`UPDATE pv_mutual_ndas SET mail_started=now() WHERE id=${id}::uuid
    AND mail_accepted IS NULL AND (mail_started IS NULL OR mail_started<now()-interval '5 minutes') RETURNING id`;
  if (!claim) throw invalid();
  try {
    await mail(
      file.customer,
      "Signed Mutual NDA",
      "Both parties have signed. The completed agreement and signature record are attached.",
      file,
    );
    await sql`UPDATE pv_mutual_ndas SET mail_accepted=now() WHERE id=${id}::uuid`;
  } catch {
    throw new NdaError("雙方已簽署，PDF 已保存。尚未確認郵件送達，請核對寄件備份後再重試。");
  }
}

export async function createStandalone(form: FormData, staff: Staff) {
  operator(staff);
  function field(key: string, limit: number) {
    const value = form.get(key);
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.length > limit ||
      /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value)
    ) {
      throw new NdaError("請填妥所有欄位，並確認沒有換行或特殊控制字元。");
    }
    return value.trim();
  }
  const email = field("email", 254).toLowerCase();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) || email === staff.email.toLowerCase()) {
    throw new NdaError("請填寫對方簽署人的有效電子信箱。");
  }
  const details = {
    company: field("company", 180),
    address: field("address", 300),
    contact: field("contact", 120),
    title: field("title", 120),
    subject: field("subject", 300),
    email,
  };
  await initNda();
  const key = randomUUID(),
    sql = database();
  await sql`INSERT INTO pv_nda_projects (id,details,created_by) VALUES(${key}::uuid,${JSON.stringify(details)}::jsonb,${staff.email})`;
  return key;
}

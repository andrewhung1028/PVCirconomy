const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { PGlite } = require("@electric-sql/pglite");
const Module = require("node:module");
require("./helpers/typescript.cjs");
const db = new PGlite();
const sql = async (parts, ...args) =>
  (
    await db.query(
      parts.reduce((t, s, i) => t + s + (i < args.length ? "$" + (i + 1) : ""), ""),
      args,
    )
  ).rows;
const messages = [];
const background = [];
const staff = { email: "emily.cheng@pvcirconomy.com", oid: "fixture", adminRole: "sales" };
const admin = { email: "andrew@pvcirconomy.com", oid: "fixture2", adminRole: "admin" };
let current = staff,
  failed = false;
delete process.env.NDA_SIGNER_EMAIL;
delete process.env.DATABASE_URL;
delete process.env.VERCEL;

const load = Module._load;
Module._load = function (name, ...rest) {
  if (name === "server-only") return {};
  if (name === "next/server") return { after: (task) => background.push(task) };
  if (name.endsWith("/db/client")) return { database: () => sql };
  if (name.endsWith("/auth/microsoft"))
    return {
      trustedOrigin: (req) => req.headers.get("origin") === "https://example.org",
      authConfig: () => ({ origin: "https://example.org", key: Buffer.alloc(32) }),
      staffSession: async () => current,
    };
  if (name.endsWith("/delivery/communications"))
    return {
      sendBusinessCaseMessage: async (msg, files) => {
        if (failed) throw Error("mock mail failure");
        messages.push({ body: msg.body.content, recipients: msg.toRecipients, cc: msg.ccRecipients, files });
      },
    };
  if (name === "next/navigation")
    return {
      notFound() {
        throw Error("404");
      },
      redirect() {
        throw Error("redirect");
      },
    };
  return load.call(this, name, ...rest);
};
const {
  draftAgreement,
  standaloneList,
  ndaStatuses,
  ndaHistory,
  completedPdf,
  initNda,
  hash,
} = require("../server/nda/store.ts");
const {
  createStandalone,
  saveTopics,
  invite,
  withdraw,
  requestCode,
  verifyCode,
  customerSign,
  notifyCountersign,
  countersign,
  anniversary,
  deliver,
} = require("../server/nda/workflow.ts");
const { ndaClauses } = require("../server/nda/terms.ts");
const { ndaTopics } = require("../lib/nda-topics.ts");
const { agreementDetails } = require("../lib/mutual-nda.ts");
const { POST } = require("../app/api/nda/route.ts");
const { GET } = require("../app/admin/inquiries/[id]/nda/pdf/route.ts");
const { manageNda } = require("../app/admin/inquiries/[id]/nda/actions.ts");
Module._load = load;
const key = randomUUID(),
  other = randomUUID();
const doc = {
  terms: {
    seller: "PV Circonomy Company",
    agent: null,
    agentCandidates: [],
    governingLaw:
      "Governing law. This Article is governed by the laws in force at the proposed installation site (United States), including applicable national, federal, state or provincial law.",
  },
  contact: {
    company: "Sample Solar Recycling Ltd.",
    name: "Alex Sample",
    address: "10 Example Road, San Diego, CA",
    email: "alex@example.org",
    jobTitle: "Director",
  },
  input: {
    installationMarket: "US",
    installationSite: "San Diego",
    installationPostalCode: "92101",
    purchaseOption: "Trial-based PO (TBP)",
  },
};
const tok = () => messages.at(-1).body.match(/#([\w-]{43})/)[1];
const code = () => messages.at(-1).body.match(/\b[0-9]{6}\b/)[0];
const api = (body, origin = "https://example.org") =>
  POST(
    new Request("https://example.org/api/nda/", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
function checkTopics() {
  const markers = {
    sales: /standard (?:sales|commercial terms)/i,
    tbp: /\bTBP\b|test before purchase|trial-based/i,
    agency: /\bagency\b/i,
    exclusive: /exclusive distribution/i,
    visit: /site visits?/i,
    technical: /operating manuals|maintenance/i,
    business: /business case/i,
    offtake: /offtake/i,
    manufacturing: /manufactur/i,
    repair: /repair/i,
  };
  assert.deepEqual(ndaTopics.map((t) => t.id), Object.keys(markers));
  for (let mask = 0; mask < 2 ** ndaTopics.length; mask++) {
    const ids = ndaTopics.filter((_, i) => mask & (1 << i)).map((t) => t.id);
    const clauses = ndaClauses(ids);
    const text = clauses.map(([, body]) => body.join(" ")).join(" ");
    assert.doesNotMatch(text, /Taiwan|reference facilities in California/i);
    assert.match(text, /operational data from reference facilities,/);
    assert.equal(text.includes("4.3 The following"), ids.length > 0);
    for (const { id, recital, text: example } of ndaTopics) {
      const included = ids.includes(id);
      assert.equal(markers[id].test(text), included, id + " in " + ids);
      assert.equal(clauses[0][1].some((line) => line.endsWith(recital)), included);
      assert.equal(clauses[4][1].some((line) => line.endsWith(example)), included);
    }
  }
}
async function run() {
  checkTopics();
  await initNda();
  await sql`INSERT INTO pv_equipment_mou_acceptances(id,document,completed_at)
    VALUES (${key},${JSON.stringify(doc)},now()),(${other},${JSON.stringify(doc)},null)`;
  assert.equal(await draftAgreement(other), null);
  assert.equal(anniversary("2028-02-29T12:00:00Z", 3), "2031-02-28T12:00:00.000Z");
  const initial = await draftAgreement(key);
  const defaults = ["sales", "visit", "technical", "business"];
  assert.deepEqual(initial.agreement.topics, defaults);
  assert.doesNotMatch(JSON.stringify(initial.agreement), /TBP|test before purchase|trial-based/i);
  const details = agreementDetails(initial.agreement);
  assert.deepEqual(details.blocks, [
    { label: "Party A /", company: doc.contact.company, address: doc.contact.address,
      contact: doc.contact.name, email: doc.contact.email },
    { label: "Party B /", company: "PV Circonomy Company",
      address: "33380 Zeiders Road, Suite 103, Menifee, CA 92584, USA",
      contact: "Chia-Tsung (Andrew) Hung", email: "andrew@pvcirconomy.com" },
  ]);
  assert.deepEqual(agreementDetails({ ...initial.agreement, title: "" }).blocks, details.blocks);
  const previous = agreementDetails({ ...initial.agreement, version: "PVC-MNDA-2026.3", noticeB: "Archived notices" });
  assert.deepEqual(previous.blocks, []);
  assert.deepEqual(previous.rows[3], ["Party B · Notices", "Archived notices"]);
  assert.equal(details.rows.some(([label]) => label === "Purchase model"), false);
  await assert.rejects(saveTopics(key, initial.digest, ["tbp"], { ...staff, adminRole: "viewer" }));
  await assert.rejects(saveTopics(key, initial.digest, ["tbp", "tbp"], staff));
  await assert.rejects(saveTopics(key, initial.digest, ["unknown"], staff));
  const edits = await Promise.allSettled([
    saveTopics(key, initial.digest, ["visit", "tbp"], staff),
    saveTopics(key, initial.digest, ["visit", "tbp"], staff),
  ]);
  assert.equal(edits.filter((r) => r.status === "fulfilled").length, 1);
  const draft = await draftAgreement(key);
  assert.deepEqual(draft.agreement.topics, ["tbp", "visit"]);
  assert.notEqual(initial.digest, draft.digest);
  await assert.rejects(saveTopics(key, initial.digest, [], staff));
  await assert.rejects(invite(key, initial.digest, staff));
  assert.equal(draft.agreement.version, "PVC-MNDA-2026.4");
  assert.equal(draft.agreement.purchase, doc.input.purchaseOption);
  assert.match(JSON.stringify(draft.agreement.clauses[4]), /4[.]3 .*trial protocols.*facility layouts/);
  assert.doesNotMatch(JSON.stringify(draft.agreement.clauses[4]), /commission structures/);
  const digest = draft.digest;
  assert.equal(draft.agreement.email, doc.contact.email);
  assert.equal(draft.mouLaw, doc.terms.governingLaw);
  const text = JSON.stringify(draft.agreement);
  assert.doesNotMatch(text, /Tecnoteam|Nicolosi|Italy/i);
  assert.match(text, /laws of the State of California and applicable federal law of the United States/);
  assert.match(text, /seat of arbitration shall be Menifee, California, United States/);
  assert.doesNotMatch(text, /laws of Taiwan|Tainan, Taiwan/);
  assert.doesNotMatch(text, /tsgc|both entities/i);
  assert.equal(draft.agreement.seller, "PV Circonomy Company");
  assert.equal(draft.agreement.clauses.length, 14);
  current = { ...staff, adminRole: "viewer" };
  await assert.rejects(manageNda(key, "", new FormData()), /404/);
  await assert.rejects(invite(key, digest, current));
  await assert.rejects(invite(key, "outdated-version", staff));
  assert.equal(messages.length, 0);
  assert.equal((await api({ action: "code" }, "https://other.example.org")).status, 403);
  await invite(key, digest, staff);
  await assert.rejects(saveTopics(key, digest, ["agency"], staff));
  assert.deepEqual((await ndaHistory(key))[0].agreement, draft.agreement);
  const withdrawn = tok();
  await requestCode(withdrawn);
  const otp = code();
  for (let i = 0; i < 5; i++) await assert.rejects(verifyCode(withdrawn, "000000"));
  await assert.rejects(verifyCode(withdrawn, otp));
  await withdraw(key, (await ndaHistory(key))[0].id, staff);
  await assert.rejects(requestCode(withdrawn));
  assert.equal((await ndaHistory(key))[0].status, "已撤回");
  await invite(key, digest, staff);
  const expired = tok();
  await sql`UPDATE pv_mutual_ndas SET deadline=now()-interval '1 day' WHERE closed_at IS NULL`;
  await assert.rejects(requestCode(expired));
  const results = await Promise.allSettled([invite(key, digest, staff), invite(key, digest, staff)]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  const token = tok();
  assert.deepEqual(messages.at(-1).cc.map(r => r.emailAddress.address), [staff.email]);
  const id = (await ndaHistory(key))[0].id;
  const counter = (actor) =>
    countersign(key, id, digest, actor, "Jamie Example", "Authorized representative", "Tainan, Taiwan (台南)", true);
  await assert.rejects(counter(admin));
  assert.equal((await api({ action: "code", token })).status, 200);
  await assert.rejects(requestCode(token));
  const value = code();
  assert.equal(messages.at(-1).cc, undefined);
  assert.deepEqual(messages.at(-1).recipients.map(r => r.emailAddress.address), [doc.contact.email]);
  const { access, agreement } = await (await api({ action: "verify", token, code: value })).json();
  assert.deepEqual(agreement, draft.agreement);
  await assert.rejects(verifyCode(token, value));
  const sign = (name = "Alex Sample", consent = true, d = digest) =>
    customerSign(access, d, name, "Director", "San Diego, USA", consent);
  await assert.rejects(sign("Other"));
  await assert.rejects(sign(undefined, false));
  await assert.rejects(sign(undefined, true, "bad"));
  assert.equal(background.length, 0);
  const beforeNotice = messages.length;
  const signRequest = { action: "sign", access, digest, name: "Alex Sample", title: "Director", place: "San Diego, USA",
    consent: true, email: "other@example.org", recipients: ["other@example.org"] };
  const signed = await api(signRequest);
  assert.equal(signed.status, 200);
  assert.deepEqual(Object.keys(await signed.json()).sort(), ["reference", "signed"]);
  assert.equal(messages.length, beforeNotice);
  assert.equal((await api(signRequest)).status, 409);
  assert.equal(background.length, 1);
  await background.shift()();
  assert.equal(messages.length, beforeNotice + 1);
  const notification = messages.at(-1);
  assert.deepEqual(notification.recipients.map((r) => r.emailAddress.address), [staff.email, admin.email]);
  assert.ok(notification.body.includes("https://example.org/admin/inquiries/" + key + "/nda/"));
  assert.ok(notification.body.includes(agreement.reference));
  assert.ok(!notification.body.includes(agreement.email) && !notification.body.includes(token));
  assert.deepEqual(notification.files, []);
  const [notified] = await ndaHistory(key);
  assert.ok(notified.noticeAccepted);
  assert.deepEqual(notified.noticeRecipients, [staff.email, admin.email]);
  await assert.rejects(notifyCountersign(key, id));
  await assert.rejects(sign());
  await assert.rejects(requestCode(token));
  await assert.rejects(counter(staff));
  await assert.rejects(counter({ ...admin, email: agreement.email }));
  assert.equal((await ndaHistory(key))[0].status, "待我方簽署");
  failed = true;
  await assert.rejects(counter(admin), /PDF 已保存/);
  failed = false;
  const [final] = await ndaHistory(key);
  assert.equal(final.status, "已生效");
  assert.equal(final.mailed, null);
  assert.equal(final.expires, anniversary(final.seller.signed, 5));
  assert.equal(final.protectedUntil, final.expires);
  await assert.rejects(counter(admin));
  await assert.rejects(invite(key, digest, staff));
  await assert.rejects(withdraw(key, id, staff));
  await assert.rejects(deliver(key, id, admin));
  await sql`UPDATE pv_mutual_ndas SET mail_started=now()-interval '6 minutes' WHERE id=${id}`;
  await deliver(key, id, staff);
  await assert.rejects(deliver(key, id, admin));
  const file = await completedPdf(key, id);
  assert.equal(await completedPdf(other, id), null);
  assert.equal(file.bytes.subarray(0, 5).toString(), "%PDF-");
  const { PDFDocument, PDFName } = require("pdf-lib");
  const parsed = await PDFDocument.load(file.bytes);
  const links = parsed.getPage(0).node.Annots().asArray().map((ref) =>
    parsed.context.lookup(ref).lookup(PDFName.of("A")).lookup(PDFName.of("URI")).decodeText()
  );
  assert.deepEqual(links, ["mailto:" + doc.contact.email, "mailto:andrew@pvcirconomy.com"]);
  assert.equal(hash(file.bytes), final.pdfHash);
  assert.deepEqual(file.bytes, messages.at(-1).files[0].bytes);
  assert.equal(messages.at(-1).recipients[0].emailAddress.address, agreement.email);
  assert.deepEqual(messages.at(-1).cc.map(r => r.emailAddress.address), [admin.email, staff.email]);
  const get = () => GET(new Request("https://example.org/pdf/?id=" + id), { params: Promise.resolve({ id: key }) });
  assert.equal((await get()).status, 403);
  current = staff;
  assert.equal((await get()).status, 200);
  if (process.env.NDA_SAMPLE_DIR) {
    const { PDFDocument, rgb } = require("pdf-lib");
    const pdf = await PDFDocument.load(file.bytes);
    for (const page of pdf.getPages())
      page.drawText("SAMPLE ONLY     /     NOT EXECUTED", { x: 334, y: 32, size: 10, color: rgb(0.65, 0.18, 0.08) });
    require("node:fs").writeFileSync(process.env.NDA_SAMPLE_DIR + "/Mutual-NDA-sample.pdf", await pdf.save());
  }
  await sql`UPDATE pv_mutual_ndas SET expires_at=now()-interval '1 day' WHERE id=${id}`;
  assert.equal((await ndaHistory(key))[0].status, "已到期");
  await invite(key, digest, staff);
  assert.equal((await ndaHistory(key)).length, 4);
  assert.deepEqual((await completedPdf(key, id)).bytes, file.bytes);
  const form = new FormData();
  const fields = {
    company: "Example Distribution Inc.",
    address: "100 Sample Street, USA",
    contact: "Sam Example",
    title: "CEO",
    subject: "Distribution in France",
    email: "sam@example.org",
  };
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  await assert.rejects(createStandalone(form, { ...staff, adminRole: "viewer" }));
  await assert.rejects(createStandalone(new FormData(), staff));
  const independent = await createStandalone(form, staff);
  assert.equal((await sql`SELECT * FROM pv_equipment_mou_acceptances WHERE id=${independent}`).length, 0);
  const base = await draftAgreement(independent);
  assert.deepEqual(base.agreement.topics, defaults);
  const selection = new FormData();
  selection.set("action", "topics");
  selection.set("digest", base.digest);
  selection.append("topic", "agency");
  selection.append("topic", "exclusive");
  await assert.rejects(manageNda(independent, "", selection), /redirect/);
  const edited = await draftAgreement(independent);
  await saveTopics(independent, edited.digest, [], staff);
  const cleared = await draftAgreement(independent);
  assert.deepEqual(cleared.agreement.topics, []);
  assert.notEqual(cleared.digest, base.digest);
  assert.doesNotMatch(JSON.stringify(cleared.agreement.clauses), /4[.]3 The following|TBP|Site visits/);
  await saveTopics(independent, cleared.digest, ["agency", "exclusive"], staff);
  const standalone = await draftAgreement(independent);
  assert.deepEqual(standalone.agreement.topics, ["agency", "exclusive"]);
  const preview = (digest) =>
    GET(new Request("https://example.org/pdf/?draft=" + digest), { params: Promise.resolve({ id: independent }) });
  assert.equal((await preview(base.digest)).status, 409);
  const draftFile = await preview(standalone.digest);
  assert.equal(draftFile.status, 200);
  assert.match(draftFile.headers.get("content-disposition"), /NDA-draft/);
  if (process.env.NDA_SAMPLE_DIR)
    require("node:fs").writeFileSync(
      process.env.NDA_SAMPLE_DIR + "/Standalone-NDA-draft.pdf",
      Buffer.from(await draftFile.arrayBuffer()),
    );
  assert.equal(standalone.agreement.mouDate, null);
  assert.equal(standalone.agreement.project, fields.subject);
  assert.equal((await standaloneList("distribution", 0)).items[0].status, "草稿");
  assert.equal((await standaloneList("other", 0)).items.length, 0);
  await invite(independent, standalone.digest, admin);
  const token2 = tok();
  assert.deepEqual(messages.at(-1).cc.map(r => r.emailAddress.address), [admin.email]);
  await requestCode(token2);
  const review = await verifyCode(token2, code());
  assert.deepEqual(review.agreement, standalone.agreement);
  const accepted = await api({ action: "sign", access: review.access, digest: review.digest, name: fields.contact,
    title: fields.title, place: "Paris, France", consent: true });
  assert.equal(accepted.status, 200);
  failed = true;
  const originalError = console.error;
  const errors = [];
  try {
    console.error = (...args) => errors.push(args);
    await background.shift()();
  } finally {
    failed = false;
    console.error = originalError;
  }
  assert.equal(errors.length, 1);
  const [entry] = await ndaHistory(independent);
  assert.equal(entry.status, "待我方簽署");
  assert.equal(entry.noticeAccepted, null);
  assert.ok(entry.noticeStarted);
  await assert.rejects(notifyCountersign(independent, entry.id));
  await sql`UPDATE pv_mutual_ndas SET notice_started=now()-interval '6 minutes' WHERE id=${entry.id}`;
  process.env.NDA_SIGNER_EMAIL = [admin.email.toUpperCase(), admin.email, "terry.ko@pvcirconomy.com", "other@example.org"].join(",");
  const retries = await Promise.allSettled([
    notifyCountersign(independent, entry.id), notifyCountersign(independent, entry.id),
  ]);
  assert.equal(retries.filter((r) => r.status === "fulfilled").length, 1);
  assert.deepEqual(messages.at(-1).recipients.map((r) => r.emailAddress.address), [staff.email, admin.email]);
  delete process.env.NDA_SIGNER_EMAIL;
  assert.equal((await ndaStatuses([key, independent])).get(independent), "待我方簽署");
  await assert.rejects(
    countersign(key, entry.id, review.digest, admin, "Jamie Example", "Director", "California", true),
  );
  await countersign(independent, entry.id, review.digest, admin, "Jamie Example", "Director", "California", true);
  assert.deepEqual(messages.at(-1).cc.map(r => r.emailAddress.address), [admin.email]);
  assert.equal((await standaloneList("sam@example.org", 0)).items[0].status, "已生效");
  assert.equal(await completedPdf(key, entry.id), null);
  assert.ok((await completedPdf(independent, entry.id)).bytes.length > 5000);
  assert.equal((await ndaStatuses([key])).get(key), "待客戶簽署");
  form.set("subject", "TBP at reference facility");
  const trial = await createStandalone(form, staff);
  const trialDraft = await draftAgreement(trial);
  assert.doesNotMatch(JSON.stringify(trialDraft.agreement), /TBP/);
  await saveTopics(trial, trialDraft.digest, ["tbp"], staff);
  assert.equal((await draftAgreement(trial)).agreement.project, form.get("subject"));
  const same = await createStandalone(form, admin);
  const sameDraft = await draftAgreement(same);
  await invite(same, sameDraft.digest, staff);
  const sameToken = tok();
  assert.deepEqual(messages.at(-1).cc.map(r => r.emailAddress.address), [staff.email]);
  await requestCode(sameToken);
  const sameReview = await verifyCode(sameToken, code());
  const sameSigned = await customerSign(sameReview.access, sameReview.digest, fields.contact, fields.title, "Paris", true);
  await notifyCountersign(same, sameSigned.id);
  assert.deepEqual(messages.at(-1).recipients.map((r) => r.emailAddress.address), [admin.email, staff.email]);
  console.log(
    "NDA passed: invite and final CC, private OTP, creator and signer notification, deduplication and retries, all topic combinations, standalone and signed cases, roles, stale/duplicate/revoked invites, OTP, two signatures, delivery recovery, PDF, expiry and renewal",
  );
}
run()
  .finally(() => db.close())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });

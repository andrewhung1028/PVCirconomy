const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
require("./helpers/typescript.cjs");
const { topics } = require("../app/solutions/inquiry/topics.ts");
const { outputText } = ts.transpileModule(
  fs.readFileSync(require.resolve("../app/solutions/inquiry/submit.ts"), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
);

// Keep this isolated from the live email service, including when run with production credentials.
const sent = [];
let fail = false, limited = false;
const action = {};
new Function("require", "exports", outputText)(id => {
  if (id === "next/headers") return { headers: async () => new Headers() };
  if (id === "@/server/inquiry-guard") return {
    validInquiryEmail: require("../server/inquiry-guard.ts").validInquiryEmail,
    allowInquiry: async () => !limited,
  };
  if (id === "./topics") return require("../app/solutions/inquiry/topics.ts");
  assert.equal(id, "@/server/delivery/communications");
  return { sendBusinessCaseMessage: async message => {
    if (fail) throw new Error("offline");
    sent.push(message);
  } };
}, action);

const request = (overrides) => {
  const data = new FormData();
  const fields = {
    topic: "materials", name: "Test", email: "example@example.com", organization: "Test organization",
    material: "Cell powder", location: "Taiwan", message: "Test inquiry", consent: "on", ...overrides,
  };
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return action.sendProjectInquiry(data);
};

(async () => {
  for (const invalid of [{ topic: "constructor" }, { topic: "other" }, { email: "bad" },
    { consent: "" }, { name: "a\nb" }, { website: "spam" }, { message: " " },
    { organization: "" }, { message: "a".repeat(2001) }, { location: "" }]) {
    assert.equal(await request(invalid), "invalid");
  }
  limited = true;
  assert.equal(await request(), "limited");
  limited = false;
  assert.equal(sent.length, 0);
  for (const [topic, { title }] of Object.entries(topics)) {
    assert.equal(await request({ topic, material: topic === "materials" ? "Cell powder" : "" }), "sent");
    const mail = sent.at(-1);
    assert.equal(mail.subject, title);
    assert.deepEqual(mail.toRecipients, [{ emailAddress: { address: "sales@pvcirconomy.com" } }]);
    assert.deepEqual(mail.replyTo, [{ emailAddress: { address: "example@example.com" } }]);
    assert.match(mail.body.content, /location: Taiwan/);
    assert.equal(mail.body.content.includes("material: Cell powder"), topic === "materials");
  }
  fail = true;
  assert.equal(await request(), "failed");
  assert.equal(sent.length, Object.keys(topics).length);
  console.log("Project inquiries passed validation, routing and delivery failure checks with mocked email.");
})().catch(error => { console.error(error); process.exitCode = 1; });

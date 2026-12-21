const assert = require("node:assert/strict");
const Module = require("node:module");
require("./helpers/typescript.cjs");

let staff = null;
const queries = [];
const load = Module._load;
Module._load = function(name, ...args) {
  if (name.endsWith("/auth/microsoft")) return {staffSession: async () => staff};
  if (name.endsWith("/db/client")) return {database: () => async (_, ...values) => {
    queries.push(values);
    return [{mime: "model/gltf-binary", bytes: Buffer.from("glTF").toString("base64")}];
  }};
  return load.call(this, name, ...args);
};
const {GET} = require("../app/api/internal-manuals/[book]/[asset]/route.ts");
const {readerPage} = require("../server/equipment-manuals/review-view.ts");
Module._load = load;

async function test() {
  const asset = (file, book = "operation") => GET(null, {params: Promise.resolve({book, asset: file})});
  assert.equal((await asset("step22-1.glb")).status, 401);
  assert.equal((await asset("motion22-1.glb")).status, 401);
  staff = {};
  for (const name of ["motion22-0.glb", "motion22-8.glb", "step22-0.glb", "step22-8.glb", "other.glb", "../step22-1.glb"]) {
    assert.equal((await asset(name)).status, 404);
  }
  assert.equal((await asset("step22-1.glb", "installation")).status, 404);
  assert.equal((await asset("motion22-1.glb", "installation")).status, 404);
  assert.equal(queries.length, 0);
  for (const prefix of ["step22", "motion22"]) for (let i = 1; i <= 7; i++) {
    const file = prefix + "-" + i + ".glb";
    const response = await asset(file);
    assert.equal(response.headers.get("content-type"), "model/gltf-binary");
    assert.match(response.headers.get("cache-control"), /private, no-store/);
    assert.equal(await response.text(), "glTF");
    assert.deepEqual(queries.at(-1).slice(-2), ["operation", file]);
  }

  const html = '<html><head><style></style></head><body><main><figure class="manual-step22" id="step22-1"><img src="diagram.png"><figcaption>Original</figcaption></figure></main></body></html>';
  for (const other of [readerPage("site", html, false, false), readerPage("operation", "<main></main>", false, false)]) {
    assert.doesNotMatch(await other.text(), /<script/);
    assert.doesNotMatch(other.headers.get("content-security-policy"), /script-src|connect-src/);
  }
  let previous;
  for (const edit of [false, true]) {
    const page = readerPage("operation", html, edit, false);
    const body = await page.text();
    const nonce = body.match(/<script defer nonce="([^"]+)" src="\/manual-viewer.js"/)[1];
    const policy = page.headers.get("content-security-policy");
    assert.notEqual(previous, nonce);
    previous = nonce;
    assert.ok(policy.includes("script-src 'nonce-" + nonce + "'; connect-src 'self'"));
    assert.match(policy, /default-src 'none'/);
    assert.match(body, /diagram.png/);
    assert.equal(body.includes("edit-link\" id=\"edit-0"), edit);
  }
  console.log("Manual viewer access, CSP and edit mode passed");
}
test().catch(error => { console.error(error); process.exitCode = 1; });

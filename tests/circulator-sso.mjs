// node --test tests/circulator-sso.mjs
// Exercise the handlers in memory with synthetic staff and Microsoft responses.
// No database, network requests or real OAuth credentials.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';
import * as jose from 'jose';

const require = createRequire(import.meta.url);
const {NextRequest, NextResponse} = require('next/server');
const env = {
  NODE_ENV:'production', MICROSOFT_CLIENT_ID:randomUUID(), MICROSOFT_TENANT_ID:randomUUID(),
  MICROSOFT_CLIENT_SECRET:randomUUID(), AUTH_SECRET:randomBytes(32).toString('hex'),
  AUTH_ORIGIN:'https://www.pvcirconomy.com',
};
const staff = {email:'test-staff@pvcirconomy.com', role:'staff', oid:randomUUID(), tenant:env.MICROSOFT_TENANT_ID};
const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');

function fixture() {
  let role = 'viewer', simulator = false, cookie;
  const mocks = {
    jose, 'node:crypto':require('node:crypto'), 'next/server':{NextResponse},
    'next/headers':{cookies:async()=>({get:()=>cookie})},
    'staff-directory':{effectiveRole:async()=>role,canUseSimulator:async()=>simulator}, roles:{staffHome:()=>'/admin/orders/'},
    google:{customerCookie:'customer'}, 'internal-manuals':{internalBook:()=>undefined},
  };
  function load(file) {
    const source = readFileSync(new URL('../'+file,import.meta.url),'utf8');
    const {outputText} = ts.transpileModule(source, {compilerOptions:{
      target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS,
    }});
    const exports = {};
    const resolve = name => mocks[name] ?? mocks[name.split('/').at(-1)];
    const fakeFetch = async () => Response.json({id_token:'stub'});
    new Function('exports','require','process','fetch',outputText)(exports, resolve, {env},fakeFetch);
    return exports;
  }
  const microsoft = mocks.microsoft = load('server/auth/microsoft.ts');
  microsoft.microsoftIdentity = async () => staff;
  const bridge = mocks.circulator = load('server/auth/circulator.ts');
  const broker = load('app/api/auth/circulator/route.ts');
  const login = load('app/api/auth/microsoft/login/route.ts');
  const callback = load('app/api/auth/microsoft/callback/route.ts');
  const url = env.AUTH_ORIGIN + bridge.broker;
  const post = (action,token,proof,headers={}) => broker.POST(new Request(url,{
    method:'POST',headers:{'Content-Type':'application/json',...headers},
    body:JSON.stringify({action,token,verifier:proof}),
  }));
  return {bridge,microsoft,post,
    get:()=>broker.GET(new Request(url+'?challenge='+challenge)),
    login:(value=challenge)=>login.GET(new Request(env.AUTH_ORIGIN+'/api/auth/microsoft/login/?circulator='+value)),
    callback:(state,cookie)=>callback.GET(new NextRequest(env.AUTH_ORIGIN+'/api/auth/microsoft/callback/?state='+state+'&code=stub',
      {headers:{cookie:microsoft.stateCookie+'='+cookie}})),
    setCookie:value=>{cookie=value}, setRole:value=>{role=value}, setSimulator:value=>{simulator=value},
  };
}

test('Microsoft login binds the simulator challenge to signed state and a fixed return URL',async()=>{
  const f = fixture();
  const auth = await f.login();
  const url = new URL(auth.headers.get('location'));
  assert.equal(url.origin,'https://login.microsoftonline.com');
  const cookie = auth.cookies.get(f.microsoft.stateCookie).value;
  const state = await f.microsoft.verify(cookie,'microsoft-state');
  assert.equal(state.circulator,challenge);
  assert.equal(state.state,url.searchParams.get('state'));
  const invalid = await f.callback('wrong-state',cookie);
  assert.equal(invalid.cookies.get(f.microsoft.sessionCookie),undefined);
  const success = await f.callback(state.state,cookie);
  const destination = env.AUTH_ORIGIN + f.bridge.broker+'?challenge='+challenge;
  assert.equal(success.headers.get('location'),destination);
  f.setCookie(success.cookies.get(f.microsoft.sessionCookie));
  assert.equal((await f.login()).headers.get('location'),destination);
  assert.equal((await f.login('https://example.org')).headers.get('location'),env.AUTH_ORIGIN+'/admin/orders/');
});

test('a simulator-only employee can sign in and a backend admin with the box unchecked cannot',async()=>{
  const f = fixture();
  assert.equal((await f.get()).headers.get('location'),f.bridge.simulator+'/?auth=denied');
  const signed = await f.microsoft.sign(staff,'staff-session','10m');
  f.setCookie({value:signed});
  for (const role of ['admin','sales','viewer','denied']) {
    f.setRole(role);
    assert.equal((await f.get()).headers.get('location'),f.bridge.simulator+'/?auth=denied');
  }
  f.setSimulator(true);
  assert.equal((await f.microsoft.staffSession()).adminRole,'denied');
  const response = await f.get();
  assert.equal(response.status,200);
  assert.match(response.headers.get('cache-control'),/no-store/);
  const html = await response.text();
  assert.ok(html.includes('action="'+f.bridge.simulator+'/api/identity"'));
  assert.ok(!html.includes(signed));
  const code = html.match(/name="code" value="([^"]+)"/)[1];
  assert.equal((await f.post('exchange',code,'a'.repeat(43))).status,403);
  assert.equal((await f.post('check',code)).status,403);
  assert.equal((await f.post('exchange',code,verifier,{origin:'https://example.org'})).status,400);
  const data = await (await f.post('exchange',code,verifier)).json();
  assert.equal(data.ok,true);
  assert.equal(data.expires,jose.decodeJwt(signed).exp);
  assert.equal(await f.microsoft.verify(data.token,'staff-session'),null);
  assert.deepEqual(await (await f.post('check',data.token)).json(),{ok:true});
  f.setRole('admin');
  assert.equal((await f.post('check',data.token)).status,200);
  f.setSimulator(false);
  assert.equal((await f.post('check',data.token)).status,403);
  assert.equal((await f.post('exchange',code,verifier)).status,403);
  assert.equal((await f.get()).headers.get('location'),f.bridge.simulator+'/?auth=denied');
});

test('rejects different issuer, audience, tenant and expired simulator sessions',async()=>{
  const f = fixture();
  const end = Math.floor(Date.now()/1000)+600;
  const token = await f.bridge.issue('session',staff,end);
  const claims = jose.decodeJwt(token);
  for (const patch of [{iss:'https://example.org'}, {aud:'pv-staff'}, {tenant:randomUUID()}, {exp:1}]) {
    const other = await new jose.SignJWT({...claims,...patch}).setProtectedHeader({alg:'HS256'}).sign(f.microsoft.authConfig().key);
    assert.equal(await f.bridge.authorize('session',other),null);
  }
});

// node --test tests/staff-simulator.mjs
// Run the production SQL against disposable PostgreSQL. No network, real logins or DATABASE_URL.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import ts from 'typescript';

function load(name, modules = {}) {
  const source = readFileSync(new URL('../server/auth/'+name+'.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {compilerOptions:{
    target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS,
  }});
  const exports = {};
  const resolve = path => {
    if (!(path in modules)) throw Error('Unexpected dependency '+path);
    return modules[path];
  };
  new Function('exports','require','process',outputText)(exports,resolve,{env:{VERCEL:'1'}});
  return exports;
}

// Neon defers execution of tagged statements until awaited or batched.
function neon(db) {
  const sql = (parts, ...params) => {
    const text = parts.reduce((query,part,i)=>query+'$'+i+part);
    const run = async client => (await client.query(text, params)).rows;
    return {run, then:(ok,fail)=>run(db).then(ok,fail)};
  };
  sql.transaction = batch => db.transaction(async tx => {
    const results = [];
    for (const q of typeof batch === 'function' ? batch(sql) : batch) results.push(await q.run(tx));
    return results;
  });
  return sql;
}

test('simulator authorization is independent of website roles', async t => {
  const db = new PGlite();
  t.after(()=>db.close());
  const roles = load('roles');
  const directory = () => load('staff-directory',{
    'server-only':{}, './roles':roles, '../db/client':{database:()=>neon(db)},
  });
  const {setStaffRole, staffDirectory, effectiveRole, canUseSimulator} = directory();
  const [admin, peer] = Object.keys(roles.initialRoles).filter(email=>roles.initialRoles[email]==='admin');
  const actor = {email:admin,oid:'test-admin'};
  const disabled = 'former@tsgc.com.tw', operator = 'operator@tsgc.com.tw';
  const get = async email => (await staffDirectory()).users.find(row=>row.email===email);

  await t.test('migrate existing grants without enabling disabled or unknown accounts', async () => {
    await db.exec(`
      CREATE TABLE pv_staff_roles (
        email text PRIMARY KEY, role text NOT NULL CHECK (role IN ('admin','sales','viewer','denied')),
        revision integer NOT NULL DEFAULT 1
      );
      CREATE TABLE pv_staff_role_events (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        email text NOT NULL, old_role text, new_role text NOT NULL, actor text NOT NULL,
        actor_oid text NOT NULL, changed_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    for (const [email, role] of Object.entries({...roles.initialRoles,[disabled]:'denied'})) {
      await db.query('INSERT INTO pv_staff_roles(email,role) VALUES ($1,$2)',[email,role]);
    }
    await db.query("INSERT INTO pv_staff_role_events(email,new_role,actor,actor_oid) VALUES ($1,'denied',$2,$3)",
      [disabled,admin,actor.oid]);
    assert.equal(await canUseSimulator(admin),true);
    const {users,events} = await staffDirectory();
    assert.equal(users.length,6);
    for (const user of users) {
      assert.equal(user.role,roles.initialRoles[user.email] ?? 'denied');
      assert.equal(user.simulator,user.email!==disabled);
    }
    assert.equal(events.at(-1).email,disabled);
    assert.equal(await canUseSimulator(disabled),false);
    assert.equal(await canUseSimulator(operator),false);
  });

  await t.test('simulator-only grants neither create admin access nor affect aliases', async () => {
    assert.equal(await setStaffRole(actor,'Operator@tsgc.com.tw','denied',0,true,false),'saved');
    assert.equal(await effectiveRole(operator),'denied');
    assert.equal(roles.roleCanAccess(await effectiveRole(operator),'orders'),false);
    assert.equal(await canUseSimulator(operator),true);
    assert.equal(await canUseSimulator('operator@pvcirconomy.com'),false);
    assert.equal(await setStaffRole(actor,'operator@example.org','denied',0,true,false),'invalid');
    assert.equal(await setStaffRole(actor,operator,'viewer',0,true,false),'conflict');
    assert.notEqual(await setStaffRole({email:operator,oid:'test-operator'},peer,'admin',1,false,false),'saved');
    const {events:[created]} = await staffDirectory();
    assert.equal(created.actor,admin);
    assert.equal(created.email,operator);
    assert.equal(created.before,null);
    assert.equal(created.after,'denied');
    assert.equal(created.simulatorAfter,true);
  });

  await t.test('revocation is durable, audited, and cannot be undone from a stale form', async () => {
    const {revision} = await get(peer);
    assert.equal(await setStaffRole(actor,peer,'admin',revision,false,false),'saved');
    assert.equal(await effectiveRole(peer),'admin');
    assert.equal(await canUseSimulator(peer),false);
    assert.equal(await setStaffRole(actor,peer,'viewer',revision,true,false),'conflict');
    const next = directory();
    assert.equal(await next.canUseSimulator(peer),false);
    const {events:[event]} = await next.staffDirectory();
    assert.equal(event.email,peer);
    assert.equal(event.before,'admin');
    assert.equal(event.after,'admin');
    assert.equal(event.simulatorBefore,true);
    assert.equal(event.simulatorAfter,false);
    assert.equal(await setStaffRole(actor,operator,'denied',(await get(operator)).revision,false,false),'saved');
    assert.equal(await canUseSimulator(operator),false);
    assert.equal(await effectiveRole(operator),'denied');
  });

  await t.test('role changes do not grant simulator access and admin confirmation remains enforced', async () => {
    const user = 'salesperson@tsgc.com.tw';
    assert.equal(await setStaffRole(actor,user,'viewer',0,false,false),'saved');
    assert.equal(await canUseSimulator(user),false);
    const {revision} = await get(user);
    assert.notEqual(await setStaffRole(actor,user,'admin',revision,true,false),'saved');
    assert.equal(await effectiveRole(user),'viewer');
    assert.equal(await canUseSimulator(user),false);
    assert.equal(await setStaffRole(actor,user,'admin',revision,false,true),'saved');
    assert.equal(await effectiveRole(user),'admin');
    assert.equal(await canUseSimulator(user),false);
    const self = await get(admin);
    assert.notEqual(await setStaffRole(actor,admin,'viewer',self.revision,false,false),'saved');
    assert.deepEqual(await get(admin),self);
    assert.equal(await setStaffRole(actor,admin,'admin',self.revision,false,false),'saved');
    assert.equal(await effectiveRole(admin),'admin');
    assert.equal(await canUseSimulator(admin),false);
  });
});

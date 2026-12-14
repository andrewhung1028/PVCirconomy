const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),{randomBytes}=require('node:crypto');
const base='http://localhost:3118',secret=randomBytes(48).toString('base64url'),tenant='11111111-1111-4111-8111-111111111111';
const env={...process.env,AUTH_SECRET:secret,MICROSOFT_TENANT_ID:tenant,MICROSOFT_CLIENT_ID:'22222222-2222-4222-8222-222222222222',MICROSOFT_CLIENT_SECRET:'local-test',AUTH_ORIGIN:base,MICROSOFT_MAIL_ENABLED:'false'};delete env.DATABASE_URL;
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3118'],{env,stdio:'ignore'});
(async()=>{let browser;try{
 for(let i=0;i<100;i++){try{await fetch(base+'/api/auth/session/');break;}catch{await new Promise(r=>setTimeout(r,100));}}
 browser=await chromium.launch({...(process.env.PV_TEST_BROWSER_PATH?{executablePath:process.env.PV_TEST_BROWSER_PATH}:{}),headless:true});
 for(const width of [1440,390]){const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/business-case/');await page.getByRole('status').filter({hasText:'Built-in fallback'}).waitFor();
 const businessCase = await require("./business-case-menu.cjs")(page);
 await page.screenshot({path:`/tmp/pv-navigation-${width}.png`});
 await businessCase.click();
 await page.locator('#pv-company-panel').waitFor({state:'hidden'});
 assert.equal(new URL(page.url()).pathname,'/business-case/');
 console.log(`Passed: ${width}px Business Case in Company, keyboard preview and calculator URL.`);
 await page.getByRole('combobox',{name:'Operating region',exact:true}).selectOption('US-CA');await page.getByRole('button',{name:/CALCULATE BUSINESS CASE/}).click();await page.waitForFunction(()=>document.querySelector('#business-case')?.textContent.includes('PV Circulator'));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:`/tmp/pv-business-case-${width}.png`,fullPage:false});assert.equal(errors.length,0,errors.join('\n'));
 const {SignJWT}=await import('jose');const cookie=await new SignJWT({kind:'staff-session',role:'staff',tenant,oid:'local-test',email:'andrew@tsgc.com.tw'}).setProtectedHeader({alg:'HS256'}).setIssuer('pv-circonomy').setAudience('pv-staff').setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(secret));await page.context().addCookies([{name:'pv_staff_session',value:cookie,url:base}]);
 const first={number:1,version:'49231bc1-0000-4000-8000-000000000001',createdAt:new Date().toISOString(),data:{}},old={number:0,id:'49231bc1-0000-4000-8000-000000000002',createdAt:new Date().toISOString(),actorEmail:'andrew@tsgc.com.tw',note:'older',active:false};let published=0,restored=0;
 await page.route('**/api/admin/our-solution-data/',r=>r.fulfill({status:503,json:{error:'local-test'}}));
 await page.route('**/api/admin/business-case-data/',async r=>{if(r.request().method()==='POST'){const body=r.request().postDataJSON();assert.equal(body.expectedVersion,first.version);if(body.restoreVersion)restored++;else published++;}return r.fulfill({json:{active:first,history:[old]}});});
 await page.route('**/api/admin/business-case-data/import/',r=>r.fulfill({json:{data:{},expectedVersion:first.version,fileName:'seed-v1.xlsx',diff:[...Array.from({length:101},(_,i)=>({field:'regions.US-'+i,label:'US-'+i+': hourlyWage',sheet:'Operating Regions',key:'US-'+i,kind:i===0?'added':i===1?'removed':'changed',before:'41.32',after:'42'}))]}}));
 await page.goto(base+'/admin/system/');const section=page.getByRole('region',{name:'Business Case 主檔',exact:true});await section.locator('input[type=file]').setInputFiles('data/business-case/seed-v1.xlsx');const details=section.locator('details').filter({hasText:'Operating Regions'});await details.locator('summary').click();assert.equal(await details.locator('tbody tr').count(),50);await details.getByRole('button',{name:'下一頁',exact:true}).click();assert.equal(await details.locator('tbody tr').count(),50);await details.getByRole('button',{name:'下一頁',exact:true}).click();assert.equal(await details.locator('tbody tr').count(),1);await details.scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/pv-business-case-admin-${width}.png`,fullPage:false});await section.getByRole('button',{name:'4. 發布新版本',exact:true}).click();await section.getByText('新版本已發布，Business Case 網頁將使用這份資料。',{exact:true}).waitFor();assert.equal(published,1);await section.getByRole('button',{name:'還原此版本',exact:true}).click();await section.getByText('已建立還原版本。',{exact:true}).waitFor();assert.equal(restored,1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(errors.length,0,errors.join('\n'));await page.close();console.log(`Passed: ${width}px calculator and admin upload/diff/publish/restore, no overflow or JavaScript errors.`);
 }
 await require('./business-case-eu-ui.cjs')({browser,base});
 await require('./business-case-race-ui.cjs')({browser,base});
 }finally{if(browser)await browser.close();server.kill('SIGTERM');}})().catch(e=>{console.error(e);process.exitCode=1;});

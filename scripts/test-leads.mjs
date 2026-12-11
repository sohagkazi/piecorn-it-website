import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile,readdir} from 'node:fs/promises';
import worker from '../dist/server/index.js';
const sqlite=new DatabaseSync(':memory:');for(const name of (await readdir('drizzle')).filter(x=>x.endsWith('.sql')).sort())sqlite.exec(await readFile('drizzle/'+name,'utf8'));
const DB={prepare(sql){let args=[];return {bind(...values){args=values;return this},async first(){return sqlite.prepare(sql).get(...args)},async all(){return {results:sqlite.prepare(sql).all(...args)}},async run(){return sqlite.prepare(sql).run(...args)}}},async batch(statements){sqlite.exec('BEGIN');try{const result=await Promise.all(statements.map(x=>x.run()));sqlite.exec('COMMIT');return result}catch(error){sqlite.exec('ROLLBACK');throw error}}};
const pending=[],ctx={waitUntil:p=>pending.push(p)},base='https://piecorn.test',ops='owner-test-token-with-at-least-32-characters';
const data={name:'Test lead',phone:'০১৩২২ ০৮৮০৮০',service:'marketing',package:'web',monthlyBDT:1,details:'A useful short project inquiry',consent:'yes',submissionKey:crypto.randomUUID(),started:Date.now()-5000,language:'bn'};
const post=(payload,ip='test-client')=>worker.fetch(new Request(base+'/api/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json','cf-connecting-ip':ip},body:JSON.stringify(payload)}),{DB},ctx);
const first=await post(data);assert.equal(first.status,201);const saved=await first.json();await Promise.all(pending);
const row=sqlite.prepare('SELECT * FROM inquiries WHERE id=?').get(saved.id);assert.equal(row.monthly_bdt,5000);assert.equal(row.package_id,'web');assert.equal(row.service,'web');assert.equal(row.phone,'01322088080');assert.equal(row.stage,'');assert.ok(row.consent_at);assert.equal(row.contact_preference,'phone');
const again=await post(data);assert.equal(again.status,200);assert.equal((await again.json()).id,saved.id);assert.equal(sqlite.prepare('SELECT count(*) AS n FROM inquiries').get().n,1);assert.equal(sqlite.prepare('SELECT status FROM notification_outbox').get().status,'waiting_configuration');
assert.equal((await post({...data,package:'fake',submissionKey:crypto.randomUUID()})).status,400);assert.equal((await post({...data,package:'',service:'web',contactPreference:'email',submissionKey:crypto.randomUUID()})).status,400);assert.equal((await post({...data,consent:'',submissionKey:crypto.randomUUID()})).status,400);
const protectedCall=(path,method='GET',token=ops,extra={})=>worker.fetch(new Request(base+path,{method,headers:{Authorization:'Bearer '+token}}),{DB,OPS_TOKEN:ops,...extra},ctx);
assert.equal((await protectedCall('/api/owner/inquiries','GET','wrong')).status,401);assert.equal((await worker.fetch(new Request(base+'/api/owner/inquiries'),{DB},ctx)).status,404);
const originalFetch=globalThis.fetch;let calls=0,fail=true,keys=[];
globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');calls++;keys.push(options.headers['Idempotency-Key']);const body=JSON.parse(options.body);assert.deepEqual(body.to,['piecornitsolutions@gmail.com']);assert.match(body.text,/Business Launch/);assert.match(body.text,/5000/);return fail?new Response('{}',{status:503}):new Response(JSON.stringify({id:'provider-test-123'}),{status:200,headers:{'Content-Type':'application/json'}})};
try{
 const config={RESEND_API_KEY:'test-only',FROM_EMAIL:'verified@example.test'};
 const failed=await protectedCall('/api/owner/notifications/retry','POST',ops,config);assert.equal((await failed.json()).accepted,0);assert.equal(sqlite.prepare('SELECT status FROM notification_outbox').get().status,'retry');
 sqlite.prepare('UPDATE notification_outbox SET next_attempt_at=0').run();fail=false;
 const retry=await protectedCall('/api/owner/notifications/retry','POST',ops,config);assert.equal((await retry.json()).accepted,1);assert.equal(sqlite.prepare('SELECT status FROM notification_outbox').get().status,'accepted');assert.equal(calls,2);assert.equal(keys[0],keys[1]);
 await protectedCall('/api/owner/notifications/retry','POST',ops,config);assert.equal(calls,2);
 const list=await (await protectedCall('/api/owner/inquiries')).json();assert.equal(list.inquiries[0].notification_status,'accepted');
}finally{globalThis.fetch=originalFetch}
for(const language of ['bn','en']){const html=await(await worker.fetch(new Request(base+'/'+language+'/contact?package=automation'),{DB},ctx)).text();assert.match(html,/AI &amp; Workflow Automation/);assert.match(html,language==='bn'?/১৫,০০০/:/15,000/);assert.ok(html.includes('tel:+8801322088080'));assert.ok(html.includes('https://wa.me/8801322088080'));assert.ok(!html.includes('piecornit@gmail.com'));}
console.log('PASS: short form, Bengali phone, server-authoritative package price, idempotency, consent audit, durable outbox, authorization, retry and provider acceptance. No real email was sent.');

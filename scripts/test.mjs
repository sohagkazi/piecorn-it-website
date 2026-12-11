import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {DatabaseSync} from 'node:sqlite';
import {readFile,readdir} from 'node:fs/promises';
const db=new DatabaseSync(':memory:');for(const p of (await readdir('drizzle')).filter(x=>x.endsWith('.sql')).sort())db.exec(await readFile('drizzle/'+p,'utf8'));
const DB={prepare(sql){let args=[];return {bind(...a){args=a;return this},async first(){return db.prepare(sql).get(...args)},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return db.prepare(sql).run(...args)}}},async batch(stmts){db.exec('BEGIN');try{const results=await Promise.all(stmts.map(s=>s.run()));db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}};
const pending=[],ctx={waitUntil:p=>pending.push(p)},origin='http://localhost:4173';
const routes=['/','/services','/services/web','/services/marketing','/services/branding','/services/automation','/solutions','/portfolio','/portfolio/everyday-store','/portfolio/local-services','/portfolio/connected-sales','/about','/resources','/resources/website-checklist','/resources/automation-guide','/contact','/privacy'];
for(const l of ['bn','en'])for(const p of routes){const r=await worker.fetch(new Request(origin+'/'+l+p),{DB},ctx);assert.equal(r.status,200,p);const html=await r.text();assert.match(html,new RegExp('lang="'+l+'"'));assert.match(html,/rel="canonical"/);for(const match of html.matchAll(/href="(\/(?:bn|en)[^"]*)"/g)){const target=new URL(match[1].replaceAll('&amp;','&'),origin);const rr=await worker.fetch(new Request(target),{DB},ctx);assert.equal(rr.status,200,target.href)}}
const good={name:'QA Test',phone:'+8801700000000',email:'qa@example.com',stage:'new',service:'web',details:'Test project inquiry',consent:'yes',started:Date.now()-10000,language:'en'};
const post=async(d,ip='test')=>worker.fetch(new Request(origin+'/api/inquiries',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','cf-connecting-ip':ip},body:JSON.stringify(d)}),{DB},ctx);
assert.equal((await post({...good,phone:'bad'})).status,400);assert.equal((await post({...good,website:'spam'})).status,400);assert.equal((await post({...good,consent:''})).status,400);
const saved=await post(good);assert.equal(saved.status,201);assert.match((await saved.json()).id,/^PC-/);assert.equal(db.prepare('SELECT count(*) as n FROM inquiries').get().n,1);
for(let i=0;i<4;i++)assert.equal((await post(good)).status,201);assert.equal((await post(good)).status,429);await Promise.all(pending);
assert.equal((await worker.fetch(new Request(origin+'/en/missing'),{DB},ctx)).status,404);
console.log('PASS: 34 localized pages, internal links, metadata, database submission, validation, honeypot, consent, rate limit and 404.');

// Run beside the Namecheap bundle using node website/hosting/test-password.cjs.
// All data is temporary. The mail transport is replaced before the server loads.
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path=require('node:path');
const http=require('node:http');
const {EventEmitter}=require('node:events');
const {Writable}=require('node:stream');
const email='owner@example.test', legacy=randomBytes(24).toString('hex');
process.env.DATA_DIR=mkdtempSync(path.join(tmpdir(),'piecorn-auth-check-'));
process.env.ADMIN_EMAIL=email;
process.env.ADMIN_PASSWORD_HASH='';
process.env.ADMIN_PASSWORD=legacy;
const outbox=[];
require('node:child_process').spawn=(bin,args)=>{
  assert.equal(bin,'/usr/sbin/sendmail');
  const child=new EventEmitter();
  child.stdin=new Writable({write(data,encoding,next){outbox.push(data.toString());next()}});
  child.stdin.once('finish',()=>child.emit('close',0));
  return child;
};
const realListen=http.Server.prototype.listen;
http.Server.prototype.listen=function(){
  return realListen.call(this,0,'127.0.0.1',()=>check(this).catch(err=>{console.error(err);process.exitCode=1}).finally(()=>this.close()));
};
require('../../namecheap-app/server.cjs');

async function check(server){
 const origin='http://127.0.0.1:'+server.address().port;
 const send=(url,body,headers={})=>fetch(origin+url,{redirect:'manual',method:body?'POST':'GET',body:body?new URLSearchParams(body):undefined,headers:{Origin:origin,...headers}});
 const login=password=>send('/admin/login',{email,password});
 const cookie=response=>response.headers.get('set-cookie').split(';')[0];
 const change='/admin/change-password',forgot='/admin/forgot-password',reset='/admin/reset-password';
 const next=randomBytes(20).toString('hex'),last=randomBytes(20).toString('hex');
 const form={email,current:legacy,password:next,confirm:next};
 const before=await login(legacy);
 assert.equal(before.status,303);
 assert.match(await(await send('/admin/login')).text(),/পাসওয়ার্ড ভুলে গেছেন/);
 for(const url of [change,forgot,reset]){
   const page=await send(url);
   assert.equal(page.status,200);
   new Function((await page.text()).match(/<script>([\s\S]+?)<\/script>/)[1]);
 }
 assert.equal((await send(change,form,{Origin:'https://foreign.example'})).status,403);
 assert.equal((await send(change,{...form,current:'incorrect'})).status,401);
 assert.equal((await send(change,{...form,confirm:'missing'})).status,400);
 assert.equal((await send(change,form)).status,303);
 assert.equal((await login(legacy)).status,401);
 assert.equal((await send('/api/admin/content',null,{Cookie:cookie(before)})).status,401);
 const session=await login(next);assert.equal(session.status,303);
 const unknown=await send(forgot,{email:'other@example.test'});
 assert.equal(outbox.length,0);
 const sent=await send(forgot,{email});assert.equal(await unknown.text(),await sent.text());
 assert.equal(outbox.length,1);
 await send(forgot,{email});assert.equal(outbox.length,1);
 const token=outbox[0].match(/https:\/\/piecornit\.com\/admin\/reset-password#([\w-]+)/)[1];
 assert.equal(token.length,43);
 const newValues={token,password:last,confirm:last};
 assert.equal((await send(reset,{...newValues,token:'not-a-reset'})).status,400);
 const db=new (require('node:sqlite').DatabaseSync)(path.join(process.env.DATA_DIR,'piecorn.sqlite'));
 assert.notEqual(db.prepare('SELECT digest FROM owner_resets').get().digest,token);
 db.exec('UPDATE owner_resets SET issued=0');
 assert.equal((await send(reset,newValues)).status,400);
 db.prepare('UPDATE owner_resets SET issued=?').run(Date.now());
 assert.equal((await send(reset,newValues)).status,303);
 assert.equal((await send(reset,newValues)).status,400);
 assert.equal((await send('/api/admin/content',null,{Cookie:cookie(session)})).status,401);
 assert.equal((await login(next)).status,401);
 assert.equal((await login(last)).status,303);
 assert.equal(db.prepare('SELECT version FROM owner_credentials').get().version,2);
 db.close();
 console.log('PASS: owner changes, login, session revocation, expiry, one-use recovery, recipient checks and throttling. No email sent.');
}

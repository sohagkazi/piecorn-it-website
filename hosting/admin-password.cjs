'use strict';
const crypto = require('node:crypto');
const {promisify} = require('node:util');
const {spawn} = require('node:child_process');
const scrypt = promisify(crypto.scrypt);
const params = {N:32768, r:8, p:3, maxmem:64*1024*1024};
const timeout = 15*60*1000;
const digest = value => crypto.createHash('sha256').update(value).digest('hex');

function setup(db) {
  db.exec('CREATE TABLE IF NOT EXISTS owner_credentials (id INTEGER PRIMARY KEY CHECK(id=1), verifier TEXT NOT NULL, version INTEGER NOT NULL);'+
    'CREATE TABLE IF NOT EXISTS owner_resets (digest TEXT PRIMARY KEY, email TEXT NOT NULL, issued INTEGER NOT NULL, version INTEGER NOT NULL);'+
    'CREATE TABLE IF NOT EXISTS owner_limits (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_ms INTEGER NOT NULL);');
}
function activeConfig(db,cfg,master){
  const row=db.prepare('SELECT * FROM owner_credentials WHERE id=1').get();
  const version=row?.version||0;
  if(row){
    cfg.passwordHash=row.verifier;
    cfg.passwordPlain='';
    cfg.configured=cfg.emails.length>0;
  }
  cfg.version=version;
  cfg.sessionSecret=version?crypto.createHmac('sha256',master).update('owner-session-'+version).digest():master;
  return cfg;
}
async function verify(password, cfg, legacy){
  if(!password || password.length>1024)return false;
  if(!cfg.version)return legacy(password,cfg);
  const [salt,key]=cfg.passwordHash.split(':');
  const candidate=await scrypt(password,Buffer.from(salt,'hex'),64,params);
  return crypto.timingSafeEqual(candidate,Buffer.from(key,'hex'));
}
function allowed(db,key,limit,ms){
  const now=Date.now();
  db.prepare('DELETE FROM owner_limits WHERE until_ms<=?').run(now);
  return db.prepare('INSERT INTO owner_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 RETURNING attempts').get(digest(key),now+ms).attempts<=limit;
}
function sendLink(email,token){
  if(!/^[A-Za-z0-9_.+%-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))return Promise.resolve(false);
  const lines=['From: Piecorn IT <noreply@piecornit.com>','To: '+email,'Subject: Piecorn IT - Reset your admin password',
    'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','',
    'Piecorn IT অ্যাডমিনের নতুন পাসওয়ার্ড সেট করতে নিচের লিংকটি খুলুন। এটি একবার ব্যবহার করা যাবে এবং ১৫ মিনিট পর্যন্ত কার্যকর থাকবে।','',
    'https://piecornit.com/admin/reset-password#'+token,'',
    'আপনি অনুরোধ না করে থাকলে এই ইমেইলটি উপেক্ষা করুন। লিংকটি কাউকে দেবেন না।',''];
  return new Promise(resolve=>{
    const mail=spawn('/usr/sbin/sendmail',['-i','-t'],{stdio:['pipe','ignore','ignore'],timeout:15000});
    mail.on('error',()=>resolve(false));
    mail.stdin.on('error',()=>resolve(false));
    mail.on('close',code=>resolve(code===0));
    mail.stdin.end(lines.join('\n'));
  });
}
function commit(db,cfg,hash,token){
  db.exec('BEGIN IMMEDIATE');
  try{
    const current=db.prepare('SELECT version FROM owner_credentials WHERE id=1').get()?.version||0;
    if(current!==cfg.version)throw Error('stale');
    if(token){
      const row=db.prepare('DELETE FROM owner_resets WHERE digest=? AND version=? AND issued>? RETURNING email').get(digest(token),current,Date.now()-timeout);
      if(!row||!cfg.emails.includes(row.email))throw Error('expired');
    }
    db.prepare('INSERT INTO owner_credentials VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET version=excluded.version,verifier=excluded.verifier').run(hash,current+1);
    db.exec('DELETE FROM owner_resets; COMMIT');
    return true;
  }catch{db.exec('ROLLBACK');return false;}
}

const routes=['/admin/forgot-password','/admin/reset-password','/admin/change-password'];
async function handle(req,res,{pathname,origin,ip,adminCfg:cfg,app,readBody,loginPageHTML,verifyPassword}){
  if(!routes.includes(pathname))return false;
  const reset=pathname===routes[1],forgot=pathname===routes[0],db=app.database;
  const page=(status,message='',view=forgot?'forgot':reset?'reset':'change')=>{
    res.writeHead(status,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
    res.end(req.method==='HEAD'?undefined:loginPageHTML(message,cfg.configured,view));return true;
  };
  if(!cfg.configured)return page(503,'অ্যাডমিন অ্যাকাউন্ট চালু নেই।','notice');
  if(req.method==='GET'||req.method==='HEAD')return page(200);
  if(req.method!=='POST')return page(405,'অনুরোধটি গ্রহণ করা যায়নি।');
  if(!['https://piecornit.com','https://www.piecornit.com'].includes(origin)&&!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))return page(403,'মূল সাইট থেকে চেষ্টা করুন।');
  if(req.headers.origin!==origin||!/^application\/x-www-form-urlencoded\b/i.test(req.headers['content-type']||''))return page(403,'আবার লগইন পেজ থেকে শুরু করুন।');
  const form=new URLSearchParams((await readBody(req)).toString('utf8'));
  const email=(form.get('email')||'').trim().toLowerCase();
  if(forgot){
    const now=Date.now();
    db.prepare('DELETE FROM owner_resets WHERE issued<=?').run(now-timeout);
    if(allowed(db,'forgot:'+ip,10,timeout)&&cfg.emails.includes(email)&&allowed(db,'mail:'+email,3,timeout)
       &&!db.prepare('SELECT 1 FROM owner_resets WHERE email=? AND issued>?').get(email,now-60000)){
      const token=crypto.randomBytes(32).toString('base64url');
      db.prepare('INSERT INTO owner_resets VALUES(?,?,?,?)').run(digest(token),email,now,cfg.version);
      sendLink(email,token).then(ok=>{if(!ok){db.prepare('DELETE FROM owner_resets WHERE digest=?').run(digest(token));console.error('Owner reset mail transport unavailable');}}).catch(()=>console.error('Owner mail failed'));
    }
    return page(200,'','sent');
  }
  const password=form.get('password')||'';
  if([...password].length<12||password.length>128||!password.trim()||password!==form.get('confirm'))
    return page(400,'পাসওয়ার্ড দুটি মিলিয়ে অন্তত ১২ অক্ষর দিন।');
  const token=reset?form.get('token')||'':'';
  if(!allowed(db,'password:'+ip,10,timeout))return page(429,'১৫ মিনিট পর আবার চেষ্টা করুন।');
  if(reset){
    if(!/^[\w-]{43}$/.test(token)||!db.prepare('SELECT 1 FROM owner_resets WHERE digest=? AND issued>? AND version=?').get(digest(token),Date.now()-timeout,cfg.version))
      return page(400,'লিংকটির মেয়াদ শেষ হয়েছে বা এটি ব্যবহার করা হয়েছে। নতুন লিংক নিন।','notice');
  }else if(!cfg.emails.includes(email)||!await verify(form.get('current'),cfg,verifyPassword)){
    return page(401,'ইমেইল বা বর্তমান পাসওয়ার্ড মিলছে না।');
  }
  if(await verify(password,cfg,verifyPassword))return page(400,'আগের পাসওয়ার্ড থেকে আলাদা একটি পাসওয়ার্ড দিন।');
  const salt=crypto.randomBytes(24);
  const hash=salt.toString('hex')+':'+(await scrypt(password,salt,64,params)).toString('hex');
  if(!commit(db,cfg,hash,token))return page(409,'এটি আর ব্যবহার করা যাবে না। নতুন করে চেষ্টা করুন।','notice');
  res.writeHead(303,{Location:'/admin/login?changed=1','Set-Cookie':'piecorn_admin=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0','Cache-Control':'no-store'});
  res.end();return true;
}
module.exports={setup,handle,activeConfig,verify};

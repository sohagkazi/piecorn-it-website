import {readSite} from './catalog.js';
import {business,packageTerms} from './business.js';
import {monthlyPackages} from './content.js';
const leadJSON=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const shortText=(data,key)=>typeof data[key]==='string'?data[key].trim():'';
const normalizedPhone=value=>value.replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c))).replace(/[\s()-]/g,'');
export async function processLeadNotifications(env,limit=5){
 const ready=!!(env.RESEND_API_KEY&&env.FROM_EMAIL&&(env.BUSINESS_EMAIL||business.email));
 if(!ready){await env.DB.prepare("UPDATE notification_outbox SET status='waiting_configuration' WHERE status='pending'").run();return {configured:false,accepted:0,attempted:0}}
 const now=Date.now(),jobs=await env.DB.prepare("SELECT o.*,i.* FROM notification_outbox o JOIN inquiries i ON i.id=o.inquiry_id WHERE o.status IN ('pending','waiting_configuration','retry','sending') AND o.attempts<5 AND o.next_attempt_at<=? AND o.locked_until<=? ORDER BY i.created_at LIMIT ?").bind(now,now,Math.max(1,Math.min(limit,10))).all();
 let accepted=0,attempted=0;
 for(const lead of jobs.results||[]){
  if(lead.first_attempt_at&&now-lead.first_attempt_at>23*3600000){await env.DB.prepare("UPDATE notification_outbox SET status='review_required',last_error='Retry window exceeded; inspect provider before resending' WHERE inquiry_id=?").bind(lead.id).run();continue}
  const claim=await env.DB.prepare("UPDATE notification_outbox SET status='sending',locked_until=?,attempts=attempts+1,first_attempt_at=COALESCE(first_attempt_at,?) WHERE inquiry_id=? AND status IN ('pending','waiting_configuration','retry','sending') AND locked_until<=? AND attempts<5 RETURNING attempts").bind(now+60000,now,lead.id,now).first();
  if(!claim)continue;attempted++;
  const packageName=packageTerms[lead.package_id]?.name||'Custom service consultation';
  const text=['New Piecorn IT inquiry',`Reference: ${lead.id}`,`Submitted: ${lead.created_at}`,`Name: ${lead.name}`,`Phone: ${lead.phone}`,`Email: ${lead.email||'Not supplied'}`,`Business: ${lead.business||'Not supplied'}`,`Service: ${lead.service}`,`Package: ${packageName}`,`Monthly package price (BDT): ${lead.monthly_bdt??'Not selected'}`,`Business stage: ${lead.stage||'Not supplied'}`,`Preferred contact: ${lead.contact_preference||'phone'}`,`Additional project budget: ${lead.budget||'Not supplied'}`,`Timeline: ${lead.timeline||'Not supplied'}`,'Project details:',lead.details].join('\n');
  try{
   const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'piecorn-inquiry/'+lead.id},signal:AbortSignal.timeout(8000),body:JSON.stringify({from:env.FROM_EMAIL,to:[env.BUSINESS_EMAIL||business.email],subject:'Piecorn IT inquiry '+lead.id,text,...(lead.email?{reply_to:lead.email}:{})})});
   if(!response.ok){const transient=response.status===429||response.status>=500;await env.DB.prepare('UPDATE notification_outbox SET status=?,locked_until=0,next_attempt_at=?,last_error=? WHERE inquiry_id=?').bind(transient&&claim.attempts<5?'retry':'failed',now+Math.min(900000,60000*2**(claim.attempts-1)),'Provider HTTP '+response.status,lead.id).run();continue}
   const result=await response.json();if(!result.id)throw new Error('Invalid provider response');
   await env.DB.prepare("UPDATE notification_outbox SET status='accepted',locked_until=0,provider_id=?,accepted_at=?,last_error=NULL WHERE inquiry_id=?").bind(result.id,new Date().toISOString(),lead.id).run();accepted++;
  }catch{await env.DB.prepare('UPDATE notification_outbox SET status=?,locked_until=0,next_attempt_at=?,last_error=? WHERE inquiry_id=?').bind(claim.attempts<5?'retry':'failed',now+Math.min(900000,60000*2**(claim.attempts-1)),'Provider request failed',lead.id).run()}
 }
 return {configured:true,accepted,attempted};
}
export async function handleInquiry(request,env,ctx){
 let site;try{site=await readSite(env)}catch{return leadJSON({error:'Service unavailable'},503)}const {monthlyPackages}=site;
 let data;const bn=request.headers.get('accept-language')?.startsWith('bn');
 try{const length=Number(request.headers.get('content-length')||0);if(length>15000)return leadJSON({error:bn?'অনুরোধটি অনেক বড়।':'Request too large.'},413);const raw=await request.text();if(raw.length>15000)return leadJSON({error:'Request too large.'},413);data=JSON.parse(raw);if(!data||typeof data!=='object'||Array.isArray(data))throw Error()}catch{return leadJSON({error:bn?'সঠিক তথ্য পাঠান।':'Invalid request.'},400)}
 const local=data.language!=='en',error=(a,b,status=400)=>leadJSON({error:local?a:b},status),clean=k=>shortText(data,k);
 if(request.headers.get('origin')!==new URL(request.url).origin)return error('অননুমোদিত অনুরোধ।','Request origin is not allowed.',403);
 if(clean('website')||!Number.isFinite(Number(data.started))||Date.now()-Number(data.started)<1500)return error('আবার চেষ্টা করুন।','Please try again.');
 const phone=normalizedPhone(clean('phone')),packageId=clean('package'),hasPackage=Object.hasOwn(monthlyPackages,packageId),service=hasPackage?(site.packages.find(p=>p.id===packageId)?.serviceId||packageId):clean('service'),stage=clean('stage'),preference=clean('contactPreference')||'phone',key=clean('submissionKey')||crypto.randomUUID();
 if(packageId&&!hasPackage)return error('সঠিক প্যাকেজ বেছে নিন।','Choose a valid package.');
 if(!clean('name')||clean('name').length>200||!/^\+?[0-9]{7,15}$/.test(phone)||![...site.services.map(s=>s.id),'unsure'].includes(service)||!['','new','growing'].includes(stage)||!['phone','whatsapp','email'].includes(preference)||clean('details').length<10||clean('details').length>4000||data.consent!=='yes'||['email','business','budget','timeline'].some(k=>clean(k).length>200)||!/^[-a-zA-Z0-9]{8,80}$/.test(key)||(clean('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean('email')))||(preference==='email'&&!clean('email')))return error('নাম, সঠিক ফোন, সার্ভিস, সম্মতি ও অন্তত ১০ অক্ষরের বিবরণ দিন। ইমেইলে যোগাযোগ চাইলে ইমেইলও দিন।','Provide a name, valid phone, service, consent and at least 10 characters of details. Supply an email if you prefer email contact.');
 if(!env.DB)return error('ফর্মটি সাময়িকভাবে বন্ধ। ফোন বা WhatsApp-এ যোগাযোগ করুন।','The form is temporarily unavailable. Please call or use WhatsApp.',503);
 try{
  const existing=await env.DB.prepare('SELECT id FROM inquiries WHERE submission_key=?').bind(key).first();if(existing)return leadJSON({id:existing.id,saved:true,duplicate:true},200);
  const now=Date.now(),ip=request.headers.get('cf-connecting-ip')||'local',bucket=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+':'+Math.floor(now/3600000))))).map(x=>x.toString(16).padStart(2,'0')).join('');
  const count=await env.DB.prepare('INSERT INTO rate_limits (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').bind(bucket,now+3600000).first();if(count.count>5)return error('অনেক অনুরোধ এসেছে। এক ঘণ্টা পরে চেষ্টা করুন অথবা ফোন করুন।','Too many requests. Please try again in an hour or call us.',429);
  const id='PC-'+crypto.randomUUID().slice(0,8).toUpperCase(),created=new Date(now).toISOString();
  try{await env.DB.batch([
   env.DB.prepare('INSERT INTO inquiries (id,created_at,name,phone,email,business,stage,service,budget,timeline,details,language,package_id,monthly_bdt,consent_at,contact_preference,submission_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,created,clean('name'),phone,clean('email'),clean('business'),stage,service,clean('budget'),clean('timeline'),clean('details'),local?'bn':'en',hasPackage?packageId:null,hasPackage?monthlyPackages[packageId].monthlyBDT:null,created,preference,key),
   env.DB.prepare('INSERT INTO notification_outbox (inquiry_id,status) VALUES (?,?)').bind(id,'pending')
  ])}catch(cause){const concurrent=await env.DB.prepare('SELECT id FROM inquiries WHERE submission_key=?').bind(key).first();if(concurrent)return leadJSON({id:concurrent.id,saved:true,duplicate:true},200);throw cause}
  ctx.waitUntil(processLeadNotifications(env).catch(()=>console.error('Notification queue processing failed')));
  ctx.waitUntil(env.DB.batch([env.DB.prepare('DELETE FROM notification_outbox WHERE inquiry_id IN (SELECT id FROM inquiries WHERE created_at < ?)').bind(new Date(now-365*86400000).toISOString()),env.DB.prepare('DELETE FROM inquiries WHERE created_at < ?').bind(new Date(now-365*86400000).toISOString()),env.DB.prepare('DELETE FROM rate_limits WHERE expires < ?').bind(now)]));
  return leadJSON({id,saved:true},201);
 }catch{console.error('Inquiry persistence failed');return error('জমা হয়নি। আবার চেষ্টা করুন অথবা ফোন করুন।','Could not save your request. Please try again or call us.',503)}
}
export async function handleOwnerAPI(request,env){
 if(!env.OPS_TOKEN||env.OPS_TOKEN.length<32)return leadJSON({error:'Not found'},404);
 const supplied=request.headers.get('authorization')||'';const a=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(supplied))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Bearer '+env.OPS_TOKEN)));let mismatch=0;for(let i=0;i<a.length;i++)mismatch|=a[i]^b[i];if(mismatch)return leadJSON({error:'Unauthorized'},401);
 if(!env.DB)return leadJSON({error:'Storage unavailable'},503);
 const path=new URL(request.url).pathname;
 if(path==='/api/owner/notifications/retry'&&request.method==='POST')return leadJSON(await processLeadNotifications(env));
 if(path==='/api/owner/inquiries'&&request.method==='GET'){const rows=await env.DB.prepare('SELECT i.*,o.status AS notification_status,o.attempts,o.last_error,o.accepted_at FROM inquiries i LEFT JOIN notification_outbox o ON i.id=o.inquiry_id ORDER BY i.created_at DESC LIMIT 100').all();return leadJSON({inquiries:rows.results||[]})}
 return leadJSON({error:'Not found'},404);
}

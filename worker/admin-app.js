const root=document.querySelector('#admin-root'),notice=document.querySelector('#notice');const labels={service:'সার্ভিস',package:'সমাধান / প্যাকেজ',work:'কাজ / পোর্টফোলিও',article:'রিসোর্স',page:'পেজ',faq:'সাধারণ প্রশ্ন',settings:'সাইট সেটিংস'};const fieldLabels={fee:'এককালীন সার্ভিস ফি (টাকা) — কাস্টম কোটের জন্য খালি রাখুন',highlightsBn:'মূল সুবিধা — বাংলা (প্রতি লাইনে একটি)',highlightsEn:'Highlights — English (one per line)',titleBn:'শিরোনাম — বাংলা',titleEn:'Title — English',summaryBn:'সংক্ষিপ্ত বিবরণ — বাংলা',summaryEn:'Summary — English',bodyBn:'মূল লেখা — বাংলা',bodyEn:'Body — English',featuresBn:'সুবিধা — বাংলা (প্রতি লাইনে একটি)',featuresEn:'Features — English (one per line)',price:'মাসিক মূল্য (টাকা)',serviceId:'সম্পর্কিত সার্ভিস',badge:'ব্যাজ',termsBn:'শর্ত — বাংলা',termsEn:'Terms — English',termsApproved:'প্যাকেজের পরিমাণ ও শর্ত অনুমোদিত',isDemo:'ধারণামূলক ডেমো',approved:'বাস্তব ক্লায়েন্টের কাজ প্রকাশের অনুমতি আছে',imageUrl:'ছবির HTTPS লিংক',projectUrl:'প্রজেক্টের HTTPS লিংক',phone:'ফোন (+880...)',phoneDisplay:'ফোন প্রদর্শন',whatsapp:'WhatsApp (880...)',email:'ব্যবসায়িক ইমেইল',responseBn:'উত্তর দেওয়ার সময় — বাংলা',responseEn:'Response time — English',heroTitleBn:'হোমপেজ শিরোনাম — বাংলা',heroTitleEn:'Homepage title — English',heroSummaryBn:'হোমপেজ বিবরণ — বাংলা',heroSummaryEn:'Homepage summary — English',footerBn:'ফুটার — বাংলা',footerEn:'Footer — English',audienceBn:'কার জন্য — বাংলা',audienceEn:'Audience — English',requirementsBn:'যা প্রয়োজন — বাংলা',requirementsEn:'Requirements — English',tagBn:'ট্যাগ — বাংলা',tagEn:'Tag — English',categoryBn:'ক্যাটাগরি — বাংলা',categoryEn:'Category — English'};
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el},button=(text,fn,secondary=false)=>{const el=node('button',text,secondary?'secondary':'');el.type='button';el.onclick=()=>Promise.resolve(fn()).catch(error=>notice.textContent=error.message);return el};async function api(url,data){const response=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}),result=await response.json();if(!response.ok)throw Error(result.error||'Request failed');return result}let catalog=[],fields={},selectedKind='service';
async function content(){notice.textContent='';const result=await api('/api/admin/content');catalog=result.items;fields=result.fields;root.replaceChildren();const nav=node('nav');for(const [kind,label]of Object.entries(labels)){const choice=button(label,()=>{selectedKind=kind;for(const el of nav.children)el.classList.remove('is-active');choice.classList.add('is-active');contentList()});choice.classList.toggle('is-active',kind===selectedKind);nav.append(choice)};root.append(nav,node('div',null,'panel'));contentList()}
let showTrash=false;
async function trashService(item,restore=false){
 const message='“'+item.data.titleBn+'” ডিলিট করবেন? সার্ভিস ও সংশ্লিষ্ট প্যাকেজ সাইট থেকে সরবে। পুরোনো অর্ডার থাকবে।';
 if(!restore&&!confirm(message))return;
 await api('/api/admin/content',{action:restore?'restore':'delete',kind:'service',slug:item.slug,revision:item.revision});
 showTrash=false;
 await content();
 notice.textContent=restore?'ফিরিয়ে আনা হয়েছে। সাইটে দেখাতে সম্পাদনা করে প্রকাশ করুন।':'ট্র্যাশে সরানো হয়েছে। চাইলে ফিরিয়ে আনতে পারবেন।';
}
function contentList(){
 const panel=root.querySelector('.panel'),service=selectedKind==='service';
 const all=catalog.filter(x=>x.kind===selectedKind);
 if(!service)showTrash=false;
 const top=node('div',null,'actions');
 panel.replaceChildren(node('h1',labels[selectedKind]),top);
 if(selectedKind!=='settings')top.append(button(service?'＋ সার্ভিস যোগ করুন':'নতুন যুক্ত করুন',()=>{showTrash=false;edit({kind:selectedKind,slug:'',data:{isDemo:true},revision:0,sort_order:0})}));
 if(service)top.append(button(showTrash?'সার্ভিস তালিকা':'ট্র্যাশ ('+all.filter(x=>x.state==='deleted').length+')',()=>{showTrash=!showTrash;contentList()},true));
 const items=all.filter(x=>(x.state==='deleted')===showTrash);
 if(!items.length)panel.append(node('p',showTrash?'ট্র্যাশ খালি।':'এখনো কিছু যোগ করা হয়নি।','muted'));
 for(const item of items){
  const row=node('div',null,'row'),copy=node('div'),actions=node('div',null,'actions');
  const state={published:'প্রকাশিত',archived:'আর্কাইভ',draft:'খসড়া',deleted:'ট্র্যাশ'}[item.state];
  copy.append(node('strong',item.data.titleBn||item.data.titleEn),node('p',item.slug+' · '+state+(item.data.fee?' · ৳'+item.data.fee.toLocaleString('bn-BD')+' এককালীন':'')+(item.hasDraft&&item.state==='draft'?' · অপ্রকাশিত পরিবর্তন আছে':''),'muted'));
  if(showTrash)actions.append(button('ফিরিয়ে আনুন',()=>trashService(item,true),true));
  else{
   if(service&&item.state==='published'){const view=node('a','দেখুন ↗','view-service');view.href='/bn/services/'+item.slug;view.target='_blank';view.rel='noopener';actions.append(view)}
   actions.append(button('সম্পাদনা',()=>edit(item),true));
   if(service){const del=button('ডিলিট',()=>trashService(item),true);del.classList.add('danger');actions.append(del)}
  }
  row.append(copy,actions);panel.append(row);
 }
}
function benefitEditor(panel,data,controls){
 const group=node('section',null,'benefit-editor'),list=node('div');
 const lines=lang=>String(data['features'+lang]||'').split(/\r?\n/).filter(x=>x.trim());
 const bn=lines('Bn'),en=lines('En');
 function append(a='',b=''){
  const card=node('div',null,'benefit-row'),pair=node('div',null,'benefit-pair');
  for(const [lang,title,line]of [['Bn','সুবিধা — বাংলা',a],['En','Benefit — English',b]]){
   const field=node('label',title),input=node('textarea');input.rows=3;input.dataset.lang=lang;input.value=line;
   input.placeholder=lang==='Bn'?'শিরোনাম | সংক্ষিপ্ত বিবরণ':'Title | Short description';
   input.maxLength=1200;field.append(input);pair.append(field);
  }
  const del=button('সুবিধা ডিলিট করুন',()=>{if(!Array.from(pair.querySelectorAll('textarea')).some(el=>el.value)||confirm('এই সুবিধাটি দুই ভাষা থেকেই সরাবেন?'))card.remove()},true);
  del.classList.add('danger');card.append(pair,del);list.append(card);return card;
 }
 group.append(node('h2','সুবিধার তালিকা'),node('p','প্রতিটি ঘরে শিরোনাম লিখুন। বিস্তারিত দিতে শিরোনামের পর | দিয়ে বিবরণ লিখুন। পরিবর্তন শেষে প্রকাশ করুন।','muted'),list,button('＋ সুবিধা যোগ করুন',()=>append().querySelector('textarea').focus(),true));
 for(let i=0;i<Math.max(bn.length,en.length,1);i++)append(bn[i],en[i]);
 for(const lang of ['Bn','En'])controls['features'+lang]={get value(){return Array.from(list.querySelectorAll('[data-lang='+lang+']'),el=>el.value.trim().replace(/\s*[\r\n]+\s*/g,' ')).filter(Boolean).join('\n')}};
 panel.append(group);
}
function edit(item){root.replaceChildren(button('কনটেন্টে ফিরুন',content,true));const panel=node('form',null,'panel');panel.onsubmit=e=>e.preventDefault();panel.append(node('h1',labels[item.kind]+(item.slug?' সম্পাদনা':' যোগ করুন')));const slugLabel=node('label','ঠিকানার নাম (ইংরেজি ছোট অক্ষর ও হাইফেন)'),slug=node('input');slug.value=item.slug;slug.required=true;slug.pattern='[-a-z0-9]{1,70}';slug.disabled=!!item.slug;slugLabel.append(slug);panel.append(slugLabel);const sortLabel=node('label','প্রদর্শনের ক্রম'),sort=node('input');sort.type='number';sort.value=item.sort_order;sortLabel.append(sort);panel.append(sortLabel);const controls={};for(const field of fields[item.kind]){
 if(item.kind==='service'&&field.startsWith('features')){
   if(field==='featuresBn')benefitEditor(panel,item.data,controls);
   continue;
 }
 const label=node('label',fieldLabels[field]||field);let control;if(['termsApproved','isDemo','approved'].includes(field)){control=node('input');control.type='checkbox';control.checked=item.data[field]===true}else if(field==='serviceId'){control=node('select');for(const service of catalog.filter(x=>x.kind==='service'&&!['archived','deleted'].includes(x.state))){const option=node('option',service.data.titleBn);option.value=service.slug;control.append(option)}control.value=item.data[field]||control.options[0]?.value||''}else{control=node(/body|summary|features|highlights|terms|requirements|audience|footer/i.test(field)?'textarea':'input');control.value=item.data[field]??'';if(field==='price'||field==='fee')control.type='number';
 if(field==='fee'){control.min=1;control.max=10000000;control.step=1;if(item.slug==='entrepreneur-support'){control.required=true;label.textContent='এককালীন সার্ভিস ফি (টাকা)'}}if(field.startsWith('title'))control.required=true}control.name=field;label.append(control);panel.append(label);controls[field]=control}const actions=node('div',null,'actions');let saving=false;async function save(action){if(saving||!panel.reportValidity())return;
 if(item.kind==='service'&&action==='publish'){
  for(const row of panel.querySelectorAll('.benefit-row')){
   const pair=Array.from(row.querySelectorAll('textarea'));
   if(pair.some(input=>input.value.trim())&&pair.some(input=>!input.value.trim())){
    const missing=pair.find(input=>!input.value.trim());missing.setCustomValidity('সুবিধাটি বাংলা ও ইংরেজি দুই ভাষায় লিখুন।');missing.reportValidity();missing.oninput=()=>missing.setCustomValidity('');return;
   }
  }
 }const data=Object.fromEntries(Object.entries(controls).map(([key,el])=>[key,el.type==='checkbox'?el.checked:el.value]));saving=true;for(const b of actions.querySelectorAll('button'))b.disabled=true;try{await api('/api/admin/content',{kind:item.kind,slug:slug.value.trim(),creating:!item.slug,data,sort_order:Number(sort.value),revision:item.revision,action});await content();notice.textContent=action==='publish'?'প্রকাশিত হয়েছে। সাইটে দেখা যাবে।':action==='archive'?'আর্কাইভ হয়েছে। সাইট থেকে সরানো হয়েছে।':'খসড়া সংরক্ষিত। সাইটে প্রকাশ হয়নি।'}finally{saving=false;for(const b of actions.querySelectorAll('button'))b.disabled=false}}actions.append(button('খসড়া সংরক্ষণ',()=>save('draft'),true),button('প্রকাশ করুন',()=>save('publish')));if(item.slug&&item.kind!=='settings')actions.append(button('আর্কাইভ করুন',()=>{if(confirm('সাইট থেকে সরিয়ে আর্কাইভ করবেন?'))return save('archive')},true));panel.append(actions);root.append(panel)}
if(['piecornit.com','www.piecornit.com'].includes(location.hostname)){
 const change=node('a','পাসওয়ার্ড পরিবর্তন');change.href='/admin/change-password';document.querySelector('header').append(change);
 const logout=node('a','লগ আউট');logout.href='/admin/logout';document.querySelector('header').append(logout);
}
let page=1,statusFilter='';async function orders(){notice.textContent='';const result=await api('/api/admin/orders?page='+page+'&status='+statusFilter);root.replaceChildren(node('h1','অর্ডার'));const filter=node('select');for(const value of ['', 'new','reviewing','confirmed','in_progress','completed','canceled']){const option=node('option',value||'সব স্ট্যাটাস');option.value=value;filter.append(option)}filter.value=statusFilter;filter.onchange=()=>{statusFilter=filter.value;page=1;document.querySelector('[data-tab=orders]').classList.add('is-active');orders().catch(e=>notice.textContent=e.message)};root.append(filter);const panel=node('div',null,'panel');if(!result.items.length)panel.append(node('p','কোনো অর্ডার নেই।'));for(const order of result.items){const row=node('div',null,'row'),copy=node('div');copy.append(node('strong',order.customer_name+' · '+(order.item_slug==='entrepreneur-support'?'উদ্যোক্তা রেজিস্ট্রেশন':order.item_slug)),node('p',new Date(order.created_at).toLocaleString('bn-BD')+' · '+order.status,'muted'));row.append(copy,button('বিস্তারিত',()=>orderDetail(order.id),true));panel.append(row)}root.append(panel);const nav=node('nav');if(page>1)nav.append(button('আগের',()=>{page--;return orders()}));if(result.hasMore)nav.append(button('পরের',()=>{page++;return orders()}));root.append(nav)}
async function orderDetail(id){const {order}=await api('/api/admin/orders?id='+encodeURIComponent(id));root.replaceChildren(button('অর্ডারে ফিরুন',orders,true));const panel=node('div',null,'panel');panel.append(node('h1',order.customer_name));for(const [label,value]of [['রেফারেন্স',order.id],['তারিখ',order.created_at],['ফোন',order.phone],['ইমেইল',order.email],['ব্যবসা',order.business_name],['বিবরণ',order.details],['মূল্য',order.price_amount===null?'কাস্টম কোট':'৳'+order.price_amount.toLocaleString('bn-BD')+(order.billing_period==='one_time'?' এককালীন':' / মাস')]]){panel.append(node('strong',label),node('pre',value||'—'))}const snapshot=JSON.parse(order.item_snapshot);panel.append(node('h2','অর্ডারের সময়কার প্যাকেজ / সার্ভিস'));for(const key of ['titleBn','titleEn','summaryBn','featuresBn','featuresEn','termsBn','termsEn'])if(snapshot[key])panel.append(node('pre',snapshot[key]));const status=node('select');for(const value of ['new','reviewing','confirmed','in_progress','completed','canceled']){const option=node('option',value);option.value=value;status.append(option)}status.value=order.status;const notes=node('textarea');notes.value=order.admin_notes;notes.maxLength=4000;panel.append(node('h2','স্ট্যাটাস'),status,node('h2','অভ্যন্তরীণ নোট'),notes,button('পরিবর্তন সংরক্ষণ',async()=>{await api('/api/admin/orders',{id,version:order.version,status:status.value,notes:notes.value});await orderDetail(id);notice.textContent='অর্ডার আপডেট হয়েছে।'}));root.append(panel)}
for(const tab of document.querySelectorAll('[data-tab]'))tab.onclick=()=>{window.dispatchEvent(new Event('piecorn-admin-tab'));for(const el of document.querySelectorAll('[data-tab]'))el.classList.toggle('is-active',el===tab);(tab.dataset.tab==='chat'?window.PiecornAdminChat.open(root):tab.dataset.tab==='orders'?orders():content()).catch(e=>notice.textContent=e.message)};document.querySelector('[data-tab=orders]').classList.add('is-active');orders().catch(e=>notice.textContent=e.message);

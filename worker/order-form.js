const orderForm=document.querySelector('#order-form');if(orderForm){
 const langEn=document.documentElement.lang==='en',local=(a,b)=>langEn?b:a;
 const select=orderForm.elements.namedItem('item'),note=orderForm.querySelector('#order-fee-note');
 const applying=()=>select.value==='service/entrepreneur-support';
 function syncChoice(){
  const selected=select.selectedOptions[0];
  if(!selected)return;
  note.replaceChildren();note.hidden=!selected.dataset.fee;
  if(!note.hidden){
    const fee=document.createElement('strong');
    fee.textContent=local('এককালীন সার্ভিস ফি ','One-time service fee ')+selected.dataset.fee;
    note.append(fee);
    if(selected.dataset.note){const terms=document.createElement('p');terms.textContent=selected.dataset.note;note.append(terms)}
  }
  orderForm.elements.namedItem('details').placeholder=selected.dataset.hint||'';
  orderForm.querySelector('[type=submit]').textContent=applying()?local('রেজিস্ট্রেশন জমা দিন','Submit registration'):local('অর্ডার অনুরোধ পাঠান','Send order request');
  const heading=document.querySelector('.page-head h1');
  if(heading)heading.textContent=applying()?local('উদ্যোক্তা মেন্টরিংয়ে রেজিস্ট্রেশন','Entrepreneur registration'):local('অর্ডার অনুরোধ','Place an order request');
  const lang=document.querySelector('a.lang');
  if(lang)lang.href=(langEn?'/bn':'/en')+'/order?kind='+select.value.split('/')[0]+'&item='+select.value.split('/')[1];
 }
 select.addEventListener('change',syncChoice);syncChoice();
 let key=crypto.randomUUID(),started=Date.now();orderForm.addEventListener('submit',async event=>{event.preventDefault();const button=orderForm.querySelector('button[type=submit]'),status=document.querySelector('#order-status'),data=Object.fromEntries(new FormData(orderForm)),[kind,slug]=data.item.split('/');const isRegistration=applying();button.disabled=true;select.disabled=true;status.textContent=local('পাঠানো হচ্ছে…','Sending…');try{const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,kind,slug,submissionKey:key,started})}),result=await response.json();if(!response.ok)throw Error(result.error);orderForm.innerHTML='';const title=document.createElement('h2');title.textContent=isRegistration?local('রেজিস্ট্রেশনের অনুরোধ পেয়েছি','Registration request received'):local('অর্ডারের অনুরোধ পেয়েছি','Order request received');const text=document.createElement('p');text.textContent=local('রেফারেন্স নম্বর ', 'Reference ')+result.id;const note=document.createElement('p');note.textContent=local('আমরা আপনার দেওয়া নম্বরে যোগাযোগ করব। কোনো টাকা কাটা হয়নি।','We will contact you by phone. You have not been charged.');orderForm.append(title,text,note)}catch(error){status.textContent=error.message||'আবার চেষ্টা করুন';button.disabled=false;select.disabled=false}})}

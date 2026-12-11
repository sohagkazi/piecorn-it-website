const inquiryForm=document.querySelector('#inquiry');
if(inquiryForm){
 const status=document.querySelector('#form-status'),packageChoice=inquiryForm.elements.package,serviceChoice=inquiryForm.elements.service;
 const optionalButton=document.querySelector('.optional-toggle'),optionalFields=document.querySelector('#optional-fields');
 optionalButton.addEventListener('click',()=>{const expanded=optionalButton.getAttribute('aria-expanded')!=='true';optionalButton.setAttribute('aria-expanded',String(expanded));optionalFields.hidden=!expanded;optionalButton.textContent=expanded?t('বাড়তি তথ্য বন্ধ করুন','Hide extra details'):t('বাড়তি তথ্য যোগ করুন (ঐচ্ছিক)','Add more detail (optional)')});
 const syncPackage=()=>{const option=packageChoice.selectedOptions[0],selected=!!packageChoice.value,parts=option.textContent.split(' — ');document.querySelector('#package-summary').classList.toggle('selection-empty',!selected);document.querySelector('#selected-package-name').textContent=selected?parts[0]:t('সার্ভিস নিয়ে পরামর্শ','Service consultation');document.querySelector('#selected-package-price').textContent=selected?parts.slice(1).join(' — '):t('প্রয়োজন অনুযায়ী পরামর্শ ও প্রস্তাবনা','Advice and a proposal based on your needs');if(selected)serviceChoice.value=option.dataset.service||packageChoice.value;document.querySelectorAll('.contact-actions .whatsapp').forEach(a=>{const text=lang?'Hello Piecorn IT. I would like to discuss '+(selected?parts[0]:'my business project')+'.':'হ্যালো Piecorn IT। '+(selected?parts[0]+' প্যাকেজ':'আমার ব্যবসার প্রজেক্ট')+' নিয়ে কথা বলতে চাই।';const target=new URL(a.href);target.searchParams.set('text',text);a.href=target.href});const current=new URL(location.href);if(selected)current.searchParams.set('package',packageChoice.value);else current.searchParams.delete('package');if(serviceChoice.value)current.searchParams.set('service',serviceChoice.value);history.replaceState(null,'',current);const language=document.querySelector('.lang');const alternate=new URL(language.href);alternate.search=current.search;language.href=alternate.href;};
 packageChoice.addEventListener('change',syncPackage);serviceChoice.addEventListener('change',()=>{if(packageChoice.value&&packageChoice.selectedOptions[0].dataset.service!==serviceChoice.value)packageChoice.value='';syncPackage()});
 const updatePreference=()=>{inquiryForm.elements.email.required=inquiryForm.elements.contactPreference.value==='email';};
 inquiryForm.elements.contactPreference.addEventListener('change',updatePreference);
 for(const field of inquiryForm.querySelectorAll('input,select,textarea')){
  field.addEventListener('input',()=>field.setCustomValidity(''));
  field.addEventListener('change',()=>field.setCustomValidity(''));
  field.addEventListener('invalid',()=>{if(field.validity.valueMissing)field.setCustomValidity(field.type==='checkbox'?t('অনুরোধ পাঠাতে সম্মতি দিন।','Please agree before submitting.'):t('এই তথ্যটি দিন।','Please fill out this field.'));else if(field.validity.typeMismatch)field.setCustomValidity(t('সঠিক ইমেইল ঠিকানা দিন।','Please enter a valid email address.'));else if(field.validity.tooShort)field.setCustomValidity(t('অন্তত ১০ অক্ষরে প্রয়োজনটি লিখুন।','Describe your needs in at least 10 characters.'));});
 }
 let sending=false;
 inquiryForm.onsubmit=async event=>{event.preventDefault();if(sending)return;sending=true;const button=inquiryForm.querySelector('button[type=submit]');button.disabled=true;button.setAttribute('aria-busy','true');status.textContent=t('পাঠানো হচ্ছে…','Sending…');
  try{const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json','Accept-Language':lang?'en':'bn'},body:JSON.stringify({...Object.fromEntries(new FormData(inquiryForm)),language:lang?'en':'bn'})});const result=await response.json();if(!response.ok)throw Error(result.error||t('পাঠানো যায়নি।','Could not send.'));
   status.textContent=t('আপনার অনুরোধ সংরক্ষিত হয়েছে। রেফারেন্স: ','Your request has been saved. Reference: ')+result.id+t('। আমরা এই অনুরোধ নিয়ে যোগাযোগ করব।',' We will contact you about this request.');
   window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'inquiry_success',language:lang?'en':'bn',package:packageChoice.value||'custom'});
   const selected=packageChoice.value,service=serviceChoice.value;inquiryForm.reset();packageChoice.value=selected;serviceChoice.value=service;inquiryForm.elements.started.value=Date.now();inquiryForm.elements.submissionKey.value=crypto.randomUUID();updatePreference();syncPackage();
  }catch(error){status.textContent=error.message||t('জমা হয়নি। আবার চেষ্টা করুন অথবা ফোন করুন।','Could not submit. Please try again or call us.');}
  finally{sending=false;button.disabled=false;button.removeAttribute('aria-busy');status.focus();}
 };
}

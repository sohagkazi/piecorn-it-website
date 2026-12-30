import {assetVersion} from './loading.js';

export const mentoringSlug = 'entrepreneur-support';
const mentoringBenefits = [
  ['উদ্যোক্তা মেম্বারশিপ কার্ড','Piecorn IT-এর উদ্যোক্তা সদস্যপদ ও আপনার নিজস্ব মেম্বারশিপ কার্ড।','Entrepreneur Membership Card','Join Piecorn IT’s entrepreneur network and receive your personal membership card.'],
  ['আবেদনপত্র পূরণ ও জমা','ফরমের প্রতিটি অংশ বুঝে পূরণ করা থেকে শুরু করে আবেদন জমা দেওয়া পর্যন্ত সহযোগিতা।','Application Support','Get help completing each part of the application and submitting it.'],
  ['উদ্যোক্তা ও ব্যবসার প্রোফাইল','আপনার অভিজ্ঞতা, উদ্যোগ, পণ্য ও সেবার পরিচয় নিয়ে পেশাদার প্রোফাইল তৈরি।','Entrepreneur & Business Profile','Present your experience, business, products and services in a professional profile.'],
  ['ব্যবসার পরিকল্পনা ও প্রজেক্ট প্রপোজাল','ব্যবসার লক্ষ্য, কাজের ধাপ ও প্রয়োজনীয় সম্পদ গুছিয়ে পরিকল্পনা ও প্রকল্প প্রস্তাব তৈরি।','Business Plan & Project Proposal','Turn your goals, milestones and resource needs into a business plan and project proposal.'],
  ['আয়-ব্যয় ও বিনিয়োগের হিসাব','আপনার দেওয়া তথ্য ধরে সম্ভাব্য আয়, ব্যয়, লাভ ও প্রয়োজনীয় বিনিয়োগের হিসাব তৈরি।','Financial Projection','Estimate revenue, costs, profit and investment needs using your business figures.'],
  ['কাগজপত্র প্রস্তুত ও যাচাই','প্রয়োজনীয় কাগজপত্র গুছিয়ে যাচাই করা এবং জমা দেওয়ার জন্য PDF তৈরি।','Documentation Support','Organise and review supporting documents and prepare submission-ready PDFs.'],
  ['ব্যাংক ইন্টারভিউয়ের প্রস্তুতি','অনুশীলনমূলক সাক্ষাৎকারে ব্যবসার পরিকল্পনা ও হিসাব নিয়ে প্রশ্নের উত্তর দেওয়ার চর্চা।','Bank Interview Preparation','Practise explaining your plan and business figures in a mock bank interview.'],
  ['ডিজিটাল মার্কেটিং পরামর্শ','কোন মাধ্যমে সম্ভাব্য ক্রেতাদের কাছে পৌঁছাবেন এবং কীভাবে ব্যবসা বাড়াবেন, তা নিয়ে পরামর্শ।','Digital Marketing Consultancy','Discuss where to reach prospective customers and how to grow your business online.'],
  ['৩০ দিনের মেন্টরিং ও সাপোর্ট','কাজ এগিয়ে নিতে ৩০ দিন সরাসরি অনলাইনে প্রশ্ন করার ও পরামর্শ পাওয়ার সুযোগ।','30 Days of Mentoring & Support','Ask questions and get direct online support as you put your plan into practice for 30 days.'],
  ['ব্যবসার বর্তমান অবস্থার মূল্যায়ন','ব্যবসার শক্তি, দুর্বলতা, সম্ভাবনা ও উন্নতির সুযোগ নিয়ে বিশ্লেষণমূলক রিপোর্ট।','Business Health Checkup','Receive a report on strengths, weaknesses, opportunities and areas for improvement.'],
  ['ডিজিটাল বিজনেস কার্ড','QR কোড স্ক্যান করলেই যোগাযোগের তথ্য দেখা যায়, এমন একটি ডিজিটাল কার্ড।','Digital Business Card','Share your contact details through a digital business card with a QR code.'],
  ['উদ্যোক্তা কমিউনিটি','অন্য উদ্যোক্তাদের সঙ্গে পরিচিত হওয়া, অভিজ্ঞতা বিনিময় ও ব্যবসায়িক যোগাযোগের সুযোগ।','Entrepreneur Community','Meet fellow entrepreneurs, exchange experiences and build business connections.'],
  ['মাসিক বিজনেস ক্লিনিক','ব্যবসার বাস্তব সমস্যা নিয়ে প্রতি মাসে বিশেষজ্ঞদের সঙ্গে গ্রুপ সেশনে অংশ নেওয়ার সুযোগ।','Monthly Business Clinic','Join monthly group sessions to discuss business challenges with experts.']
];

export function mentoringData(){
  return {
    titleBn:'উদ্যোক্তা সাপোর্ট ও মেন্টরিং', titleEn:'Entrepreneur Support & Mentoring Program',
    tagBn:'উদ্যোক্তা আপনি, সহযোগিতায় আমরা!', tagEn:'Your venture, our support.',
    summaryBn:'আবেদনপত্র কীভাবে পূরণ করবেন? ব্যাংকের সাক্ষাৎকারে ব্যবসার হিসাব কীভাবে বোঝাবেন? কাগজপত্র গুছিয়ে নেওয়া থেকে সাক্ষাৎকারের অনুশীলন পর্যন্ত আমরা আপনার সঙ্গে থাকব।',
    summaryEn:'Need help with an application or a bank interview? We’ll organise your paperwork with you, prepare your business plan and help you practise explaining the numbers.',
    audienceBn:'নতুন উদ্যোক্তা এবং যাঁরা চলমান ব্যবসাকে আরও এগিয়ে নিতে চান।',
    audienceEn:'For first-time founders and owners growing an existing business.',
    requirementsBn:'আপনার উদ্যোগের পরিচয় ও কোন কাজে সহায়তা চান, তা সংক্ষেপে লিখুন।',
    requirementsEn:'Briefly describe your business and the help you need.',
    fee:2000,
    featuresBn:mentoringBenefits.map(x=>x[0]+' | '+x[1]).join('\n'),
    featuresEn:mentoringBenefits.map(x=>x[2]+' | '+x[3]).join('\n'),
    highlightsBn:'উদ্যোক্তা মেম্বারশিপ কার্ড\n৩০ দিনের মেন্টরিং\nবিনামূল্যে দুইবার ডকুমেন্ট সংশোধন\nঅনলাইন ও সরাসরি সেবা',
    highlightsEn:'Entrepreneur membership card\n30 days of mentoring\nTwo free document revisions\nOnline and in-person support',
    termsBn:'Piecorn IT একটি স্বাধীন বেসরকারি সেবাদাতা প্রতিষ্ঠান। মেম্বারশিপ কার্ডটি Piecorn IT-এর নিজস্ব সদস্যপদ কার্ড। এই ফি শুধু ডকুমেন্টেশন, পরামর্শ ও মেন্টরিং সেবার জন্য। এটি কোনো সরকারি আবেদন ফি নয়। ঋণ, অনুদান বা নির্বাচনের নিশ্চয়তা দেওয়া হয় না।',
    termsEn:'Piecorn IT is an independent private service provider. The membership card is issued by Piecorn IT for its own members. The fee covers documentation, consultancy and mentoring only. It is not a government application fee. Loans, grants and selection are not guaranteed.'
  };
}

const feeLabel=(fee,en)=>'৳'+Number(fee).toLocaleString(en?'en-US':'bn-BD');
const isFixedService=s=>Number.isSafeInteger(s?.fee)&&s.fee>0;
const showLines=value=>String(value||'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
export function serviceOffer(s,en,detail=false){
  const t=(bn,eng)=>en?eng:bn, b=t('/bn','/en'), l=Number(en), e=esc;
  const special=s.id===mentoringSlug, data=s.data;
  const list=en?s.itemsEn:s.itemsBn, highlights=showLines(data[t('highlightsBn','highlightsEn')]);
  const count=list.length.toLocaleString(t('bn-BD','en-US'));
  const amount=feeLabel(s.fee,en);
  const title=e(s.name[l]), tagline=e(s.tag[l]), summary=e(s.desc[l]);
  const features=en?count+' benefits':count+'টি সুবিধা';
  const action=special?t('রেজিস্ট্রেশন করুন','Register now'):t('অর্ডার করুন','Order now');
  const order=b+'/order?kind=service&amp;item='+s.id;
  const more=b+'/services/'+s.id;
  const points='<ul class="program-points">'+highlights.map(item=>'<li>'+e(item)+'</li>').join('')+'</ul>';
  const fee='<div class="program-fee"><b>'+amount+'</b><span>'+t('এককালীন সার্ভিস ফি','One-time service fee')+'</span></div>';
  const register='<a class="btn program-cta" href="'+order+'">'+action+' <span aria-hidden="true">↗</span></a>';
  if(!detail)return `<article class="program-promo" id="service-${s.id}">
    <div><span class="program-label">${title}</span><h2>${tagline}</h2>
    ${highlights.length?points:'<p>'+summary+'</p>'}</div>
    <div class="program-promo-side">${fee}<a class="btn program-cta" href="${more}">${list.length?t(features+' দেখুন','View '+features):t('বিস্তারিত দেখুন','View details')} <span aria-hidden="true">→</span></a></div></article>`;
  const art=special?`<div class="member-art" aria-hidden="true"><div class="member-face">
    <div class="member-brand"><span class="brand-symbol"><img width="44" height="44" alt="" src="/assets/piecorn-logo-transparent.png?v=${assetVersion}"></span>Piecorn</div>
    <span class="member-sample">${t('নমুনা','Sample')}</span>
    <div class="member-type">${t('উদ্যোক্তা','Entrepreneur')}<small>${t('মেম্বারশিপ কার্ড','Membership card')}</small></div>
    <svg viewBox="0 0 440 280" fill="none" stroke="currentColor" stroke-width="1">${Array.from({length:28},(_,i)=>'<ellipse cx="390" cy="220" rx="'+(85+i*4)+'" ry="'+(148-i*2)+'" transform="rotate('+(i*3-55)+' 390 220)"/>').join('')}</svg></div></div>`:fee;
  return `<section class="program-intro"><div class="wrap">
    <div><a class="program-back" href="${b}/services">← ${t('সকল সার্ভিস','All services')}</a>
    <p class="program-label">${title}</p><h1>${tagline}</h1><p class="program-summary">${summary}</p>
    <div class="program-actions">${register}${special?fee:''}</div></div>${art}</div></section>
    <section class="wrap program-content"><div class="program-list"><h2>${list.length?t('এক প্যাকেজে '+features,features+' in one package'):title}</h2>
    <p>${e(s.who[l])}</p><ol>${list.map((line,i)=>{
      const [label,...rest]=line.split(' | ');
      return '<li><span aria-hidden="true">'+(i+1).toLocaleString(t('bn-BD','en-US'),{minimumIntegerDigits:2})+'</span><div><h3>'+e(label)+'</h3>'+(rest.length?'<p>'+e(rest.join(' | '))+'</p>':'')+'</div></li>';
    }).join('')}</ol></div>
    <aside class="program-aside"><div class="program-ticket">${fee}${points}<p>${e(s.need[l])}</p>${register}
    ${special?`<a href="https://www.facebook.com/piecornit.bd" class="program-social" target="_blank" rel="noopener">${t('ফেসবুকে Piecorn IT','Piecorn IT on Facebook')} ↗</a>`:''}</div>
    ${data[t('termsBn','termsEn')]?`<div class="program-terms"><strong>${t('বিশেষ দ্রষ্টব্য','Please note')}</strong><p>${e(data[t('termsBn','termsEn')])}</p></div>`:''}</aside></section>
    ${special?`<section class="wrap program-end"><h2>${t('আপনার স্বপ্ন, আপনার উদ্যোগ, আমাদের সহযোগিতা।','Your dream. Your venture. Our support.')}</h2>${register}</section>`:''}`;
}
export function serviceSpotlight(site,en){
  const featured=site.services.find(s=>s.id===mentoringSlug&&isFixedService(s));
  return featured?'<section class="wrap program-strip">'+serviceOffer(featured,en)+'</section>':'';
}

import {readFile,writeFile} from 'node:fs/promises';
let src=await readFile('worker/index.js','utf8');
const start=src.indexOf('<div class="studio"><div class="brand-showcase">');const end=src.indexOf('</div></div></section><div class="strip">',start);
if(start<0||end<0)throw new Error('Hero region missing');
src=src.slice(0,start)+`<aside class="brand-editorial"><div class="brand-editorial-top"><span>PIECORN IT SOLUTIONS</span><span>বাংলাদেশ / BANGLADESH</span></div><div class="brand-art"><img src="/assets/piecorn-logo.jpg" alt="Piecorn IT Solutions" width="1657" height="1536" fetchpriority="high"></div><div class="brand-editorial-caption"><p>\${t('একটি ব্যবসা। একসঙ্গে কাজ করা ডিজিটাল সমাধান।','One business. A digital presence that works together.')}</p><span>\${t('ব্র্যান্ডিং · ওয়েব · মার্কেটিং · অটোমেশন','BRAND · WEB · MARKETING · AUTOMATION')}</span></div></aside>`+src.slice(end).replace('</div></div></section><div class="strip">','</div></section><div class="strip">');
src=src.replace("YOUR AMBITION. OUR EXPERTISE.","${t('ওয়েব, ডিজাইন ও ডিজিটাল মার্কেটিং','WEB, DESIGN & DIGITAL MARKETING')}");
src=src.replace("ব্যবসা শুরু থেকে<br>বিক্রি বৃদ্ধি পর্যন্ত,<br><em>আপনার ডিজিটাল পার্টনার</em>","আপনার ব্যবসার জন্য<br><em>সঠিক ডিজিটাল ভিত্তি।</em>");
src=src.replace("From your first idea<br>to your next chapter.<br><em>Your digital partner.</em>","Good businesses deserve<br><em>a better digital presence.</em>");
src=src.replace("ওয়েবসাইট, ডিজিটাল মার্কেটিং ও AI অটোমেশন দিয়ে ব্যবসা চালু করুন, গ্রাহকের কাছে পৌঁছান এবং দৈনন্দিন কাজ সহজ করুন।","প্রথম ওয়েবসাইট তৈরি করছেন, নাকি চলমান ব্যবসায় আরও গ্রাহক চান? আপনার প্রয়োজন বুঝে ওয়েবসাইট, ব্র্যান্ডিং, মার্কেটিং ও অটোমেশনের কাজ একসঙ্গে গুছিয়ে দিই।");
src=src.replace("Launch your business, reach the right customers and simplify everyday work with websites, digital marketing and AI automation.","Your first website or your next stage of growth. We bring websites, branding, marketing and automation together around what your business actually needs.");
src=src.replace("আপনার লক্ষ্য অনুযায়ী পরিকল্পনা। পরিষ্কার কাজের পরিধি।","প্রথমে প্রয়োজন নিয়ে কথা। তারপর কাজের পরিধি ও লিখিত প্রস্তাবনা।").replace("Built around your goals. Clear scope from the start.","A conversation first. A clear scope and written proposal next.");
src=src.replace('<span class="icon" aria-hidden="true">${[\'⌘\',\'◎\',\'✳\',\'⚙\'][i]}</span>','<span class="service-discipline">${[\'WEB & TECHNOLOGY\',\'MARKETING & REACH\',\'IDENTITY & DESIGN\',\'SYSTEMS & AUTOMATION\'][i]}</span>');
src=src.replace('<span class="icon">${i?\'✳\':\'✧\'}</span>','<span class="journey-label">${i?t(\'বৃদ্ধির পরিকল্পনা\',\'FOR GROWING BUSINESSES\'):t(\'শুরুর পরিকল্পনা\',\'FOR NEW BUSINESSES\')}</span>');
src=src.replace('<div class="grid4">${cards()}</div>','<div class="service-index">${cards()}</div>');
src=src.replace('<div class="wrap grid2">${cards()}</div>','<div class="wrap"><div class="service-index service-index-full">${cards()}</div></div>');
const phrases={
'START WHERE YOU ARE':"${t('আপনার শুরুটা এখানেই','FIND YOUR STARTING POINT')}",
'WHAT WE DO':"${t('আমাদের কাজ','OUR SERVICES')}",
'LESS BUSYWORK. MORE BUSINESS.':"${t('কাজের একটি বাস্তব উদাহরণ','A PRACTICAL EXAMPLE')}",
'EXAMPLE WORKFLOW':"${t('যেভাবে কাজটি হতে পারে','HOW IT CAN WORK')}",
'HOW WE WORK':"${t('কাজের পদ্ধতি','OUR PROCESS')}",
'GOOD QUESTIONS':"${t('সাধারণ প্রশ্ন','COMMON QUESTIONS')}",
'Strategy + Design + Technology':"${t('লিখিত প্রস্তাবনা ও নির্দিষ্ট কাজের পরিধি','Written proposals. Defined scope.')}",
'এক পার্টনার, সংযুক্ত সমাধান':'পরিকল্পনা থেকে হস্তান্তর পর্যন্ত',
'One partner. Connected solutions.':'From planning to handover.',
'লক্ষ্য আপনার। সমাধান একসঙ্গে।':'কোন কাজে আমাদের পাশে পাবেন',
'Your goals. A connected approach.':'The work we can help you with.',
'আপনার পরের পদক্ষেপ কী হবে?':'আপনার ব্যবসার প্রয়োজনটা বলুন',
'What’s your next move?':'Tell us what your business needs.',
'আপনার লক্ষ্য বলুন। উপযুক্ত সমাধান একসঙ্গে ঠিক করি।':'কী করতে চান, এখন কোথায় আটকে আছেন—সেখান থেকেই আলোচনা শুরু হোক।',
'Tell us your goal. Let’s find the right solution together.':'What are you working towards, and what is getting in the way? Let’s start there.',
'Built for your next chapter.':'Web. Design. Marketing. Automation.'
};for(const [from,to]of Object.entries(phrases))src=src.replaceAll(from,to);
src=src.replace("head('OUR EXPERTISE',title,description)","head(t('সার্ভিস', 'OUR SERVICES'),title,t('যে কাজটি দরকার, সেই কাজের জন্য পরিষ্কার পরিকল্পনা। নিচে দেখুন প্রতিটি সার্ভিসে কী থাকে এবং কোথা থেকে শুরু করা যায়।','A clear plan for the work you need. Explore what each service includes and where to start.'))");
const labels={'BUILT AROUND YOUR BUSINESS':['সমাধান ও প্যাকেজ','SOLUTIONS & PACKAGES'],'DEMO PORTFOLIO':['কাজের নমুনা','CONCEPT PORTFOLIO'],'YOUR DIGITAL PARTNER':['আমাদের পরিচয়','ABOUT PIEÇORN'],'THE RESOURCE ROOM':['ব্যবসার জন্য গাইড','PRACTICAL GUIDES'],'LET’S BUILD WHAT’S NEXT':['প্রজেক্টের আলোচনা','PROJECT INQUIRIES'],'YOUR INFORMATION':['আপনার তথ্য','YOUR INFORMATION']};for(const [key,pair]of Object.entries(labels))src=src.replaceAll("head('"+key+"',","head(t('"+pair[0]+"','"+pair[1]+"'),");
src=src.replaceAll('<p class="eyebrow">LET’S PLAN IT</p>','<p class="eyebrow">${t(\'প্রজেক্টের প্রস্তুতি\',\'PROJECT PLANNING\')}</p>');
await writeFile('worker/index.js',src);

import {readFile,writeFile} from 'node:fs/promises';
let source=await readFile('worker/index.js','utf8');
const start=source.indexOf('<aside class="brand-editorial">');
const end=source.indexOf('</aside>',start)+8;
const visualStart=source.indexOf('<div class="mock-visual">',start);
const visualEnd=source.indexOf('</svg>',visualStart)+6;
const visual=source.slice(visualStart,visualEnd)+'<span class="mock-visual-label">A clearer perspective.</span></div>';
if(start<0||end<8||visualStart<0)throw Error('Missing hero structure');
const html=[
'<aside class="brand-editorial">',
'<span class="brand-tag brand-tag-web">Web &amp; Design</span><span class="brand-tag brand-tag-ai">AI Automation</span>',
'<div class="brand-editorial-top"><span>PIECORN IT SOLUTIONS</span></div>',
'<div class="brand-art laptop-stage" role="img" aria-label="${t(\'একটি ল্যাপটপে ব্যবসার ওয়েবসাইটের ধারণামূলক ডিজাইন\',\'A business website concept displayed on a laptop\')}">',
'<div class="device-glow" aria-hidden="true"></div><div class="laptop-device" aria-hidden="true"><div class="laptop-lid"><span class="device-camera"></span>',
'<div class="laptop-display"><div class="mock-browser"><span></span><span></span><span></span><div>northline.example</div></div>',
'<div class="mock-site"><div class="mock-nav"><b>NORTHLINE<span>®</span></b><div>Expertise &nbsp; About &nbsp; Insights</div><span class="mock-nav-contact">Let’s talk</span></div>',
'<div class="screen-content"><div class="mock-hero"><div class="mock-copy"><span class="mock-eyebrow">STRATEGY. PEOPLE. PROGRESS.</span><strong>Move your<br>business<br><em>forward.</em></strong><p>Clear direction. Practical solutions.<br>Built around your next step.</p><span class="mock-cta">Explore our approach</span></div>',
visual,
'</div><div class="mock-services"><span><i>PLAN</i>Business strategy</span><span><i>CONNECT</i>Digital operations</span><span><i>GROW</i>Sustainable growth</span></div>',
'<div class="mock-case"><div><span>BUILT AROUND YOUR BUSINESS</span><strong>Good strategy.<br>Better execution.</strong><p>From the first conversation to the next milestone.</p></div><div class="mock-case-graphic"><span></span><span></span><span></span><span></span></div></div>',
'</div></div>',
'<div class="screen-reflection"></div><div class="preview-cursor"><svg width="17" height="20" viewBox="0 0 17 20" xmlns="http://www.w3.org/2000/svg"><path d="M2 1 2 16 6 12 9 19 12 17 9 11 15 11Z" fill="#142f29" stroke="white" stroke-width="1.5"/></svg></div>',
'</div><div class="laptop-chin">PIECORN · CONCEPT STUDIO</div></div>',
'<div class="laptop-deck"><div class="keyboard-grid">'+Array.from({length:48},()=>'<i></i>').join('')+'</div><div class="trackpad"></div></div>',
'<div class="laptop-base"><span></span></div><div class="laptop-foot"></div></div></div>',
'<div class="brand-editorial-caption"><p>${t(\'আপনার ব্যবসার জন্য এমন একটি ওয়েবসাইট।\',\'A website built around your business.\')}</p><span>${t(\'ধারণামূলক প্রিভিউ · বাস্তব ক্লায়েন্টের কাজ নয়\',\'CONCEPT PREVIEW · NOT A CLIENT PROJECT\')}</span></div>',
'<button class="preview-motion-toggle" type="button" aria-pressed="false">${t(\'প্রিভিউ থামান\',\'Pause preview\')}</button></aside>'
].join('');
source=source.slice(0,start)+html+source.slice(end);
await writeFile('worker/index.js',source);

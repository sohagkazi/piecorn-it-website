const $=s=>document.querySelector(s);const lang=document.documentElement.lang==='bn'?0:1;const t=(a,b)=>lang?b:a;const base=lang?'/en':'/bn';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const previewToggle=document.querySelector('.preview-motion-toggle');if(previewToggle){previewToggle.addEventListener('click',()=>{const paused=previewToggle.getAttribute('aria-pressed')!=='true';previewToggle.setAttribute('aria-pressed',String(paused));previewToggle.closest('.brand-editorial').classList.toggle('preview-paused',paused);previewToggle.textContent=paused?t('প্রিভিউ চালু করুন','Resume preview'):t('প্রিভিউ থামান','Pause preview')})}
if('IntersectionObserver' in window&&!reduced.matches){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.04});document.querySelectorAll('.journey,.card:not(form),.step,.section .section-head,.grid2>article,.prose>h2,.prose>p').forEach(el=>{if(el.parentElement.closest('.reveal'))return;el.classList.add('reveal');const siblings=[...el.parentElement.children];el.style.setProperty('--reveal-delay',(siblings.indexOf(el)%3)*60+'ms');observer.observe(el)});document.documentElement.classList.add('motion-ready');reduced.addEventListener('change',e=>{if(e.matches){document.documentElement.classList.remove('motion-ready');observer.disconnect()}})}
const header=$('header');const updateHeader=()=>header.classList.toggle('header-scrolled',window.scrollY>15);window.addEventListener('scroll',updateHeader,{passive:true});updateHeader();
let scrollFrame=0;const progress=()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{const total=document.documentElement.scrollHeight-window.innerHeight;document.documentElement.style.setProperty('--page-progress',total>0?Math.min(1,window.scrollY/total):0);scrollFrame=0})};window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress,{passive:true});progress();
document.querySelectorAll('header nav a').forEach(a=>{const target=new URL(a.href).pathname.replace(/\/$/,'')||'/',current=location.pathname.replace(/\/$/,'')||'/';if(target===current)a.setAttribute('aria-current','page');else if(target!==base&&current.startsWith(target+'/'))a.setAttribute('aria-current','location')});
const finePointer=window.matchMedia('(hover: hover) and (pointer: fine)');
for(const el of document.querySelectorAll('.service-card,.brand-editorial')){
 let frame=0,point=null;
 const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;point=null;for(const [name,value]of [['--tilt-x','0deg'],['--tilt-y','0deg'],['--parallax-x','0px'],['--parallax-y','0px']])el.style.setProperty(name,value);el.classList.remove('pointer-active')};
 el.addEventListener('pointermove',event=>{if(!finePointer.matches||reduced.matches||el.classList.contains('preview-paused')){reset();return}point={x:event.clientX,y:event.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!point)return;const rect=el.getBoundingClientRect(),x=Math.max(0,Math.min(rect.width,point.x-rect.left)),y=Math.max(0,Math.min(rect.height,point.y-rect.top)),nx=x/rect.width-.5,ny=y/rect.height-.5;el.style.setProperty('--pointer-x',x+'px');el.style.setProperty('--pointer-y',y+'px');if(el.classList.contains('brand-editorial')){el.classList.add('pointer-active');el.style.setProperty('--tilt-x',(nx*8)+'deg');el.style.setProperty('--tilt-y',(-ny*6)+'deg');el.style.setProperty('--parallax-x',(nx*12)+'px');el.style.setProperty('--parallax-y',(ny*10)+'px')}})}, {passive:true});
 el.addEventListener('pointerleave',reset);el.addEventListener('pointercancel',reset);reduced.addEventListener('change',reset);finePointer.addEventListener('change',reset);el.querySelector('.preview-motion-toggle')?.addEventListener('click',reset)
}

const primaryNav = $('#primary-nav');
const menuButton = $('[data-menu]');
function setMenu(open) {
 primaryNav.classList.toggle('open', open);
 menuButton.setAttribute('aria-expanded', String(open));
 menuButton.setAttribute('aria-label', open ? t('মেনু বন্ধ করুন', 'Close menu') : t('মেনু খুলুন', 'Open menu'));
}
menuButton.addEventListener('click', () => setMenu(!primaryNav.classList.contains('open')));
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && primaryNav.classList.contains('open')) {
  setMenu(false);
  menuButton.focus();
 }
});
primaryNav.addEventListener('click', event => {
 if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('pointerdown', event => {
 if (!header.contains(event.target) && primaryNav.classList.contains('open')) setMenu(false);
}, {passive: true});
document.querySelectorAll('[data-event]').forEach(a=>a.onclick=()=>{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:a.dataset.event,language:lang?'en':'bn',destination:a.href})});
// Tap feedback never captures the pointer or prevents page scrolling.
const touchPreview=document.querySelector('.brand-editorial');
if(touchPreview){
 let tapStart=null,tapTimer=0;
 const clearTap=()=>{clearTimeout(tapTimer);touchPreview.classList.remove('touch-active');tapStart=null};
 function animateTap(x,y){if(reduced.matches||touchPreview.classList.contains('preview-paused'))return;clearTap();const rect=touchPreview.getBoundingClientRect();touchPreview.style.setProperty('--tap-x',(x??rect.left+rect.width/2)-rect.left+'px');touchPreview.style.setProperty('--tap-y',(y??rect.top+rect.height/2)-rect.top+'px');requestAnimationFrame(()=>{if(reduced.matches||touchPreview.classList.contains('preview-paused'))return;touchPreview.classList.add('touch-active');tapTimer=setTimeout(clearTap,850)})}
 touchPreview.addEventListener('pointerdown',event=>{if(event.target.closest('button,a,input,select,textarea')||!(event.pointerType==='touch'||event.pointerType==='pen'||window.matchMedia('(max-width:760px)').matches))return;tapStart={x:event.clientX,y:event.clientY,time:Date.now(),id:event.pointerId}}, {passive:true});
 touchPreview.addEventListener('pointermove',event=>{if(tapStart&&event.pointerId===tapStart.id&&Math.hypot(event.clientX-tapStart.x,event.clientY-tapStart.y)>12)tapStart=null},{passive:true});
 touchPreview.addEventListener('pointerup',event=>{const start=tapStart;tapStart=null;if(start&&start.id===event.pointerId&&Date.now()-start.time<650&&Math.hypot(event.clientX-start.x,event.clientY-start.y)<12)animateTap(event.clientX,event.clientY)},{passive:true});
 touchPreview.addEventListener('pointercancel',()=>{tapStart=null},{passive:true});window.addEventListener('scroll',()=>{tapStart=null},{passive:true});reduced.addEventListener('change',clearTap);touchPreview.querySelector('.preview-motion-toggle')?.addEventListener('click',clearTap);
 const tapButton=document.createElement('button');tapButton.type='button';tapButton.className='preview-touch-action';tapButton.textContent=t('টাচ করে প্রিভিউ নড়ান','Tap to animate preview');tapButton.addEventListener('click',()=>animateTap());touchPreview.querySelector('.preview-motion-toggle')?.before(tapButton)
}
// The encrypted chat code loads only when a visitor opens the widget.
const chatLaunch=document.createElement('button');chatLaunch.type='button';chatLaunch.className='pc-chat-launcher';chatLaunch.dataset.chatLaunch='';chatLaunch.textContent=t('চ্যাট','Chat');chatLaunch.setAttribute('aria-expanded','false');chatLaunch.setAttribute('aria-controls','piecorn-chat-panel');chatLaunch.addEventListener('click',async()=>{chatLaunch.disabled=true;try{if(!window.PiecornVisitorChat){const source=document.querySelector('script[src*="/assets/site.js"]');const version=new URL(source.src).searchParams.get('v');await import('/assets/chat.js?v='+encodeURIComponent(version||''))}await window.PiecornVisitorChat.open()}catch(error){chatLaunch.textContent=t('চ্যাট আবার খুলুন','Retry chat');chatLaunch.title=error.message}finally{chatLaunch.disabled=false}});document.body.append(chatLaunch);

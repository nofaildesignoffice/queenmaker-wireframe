/* 퀸메이커 아임웹 전역 스크립트 : 코드 위젯(.qmw) 진입 애니메이션 · 공통 동작 */
(function(){
'use strict';
if(window.__qmSite)return;window.__qmSite=1;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var SKIP='header,footer,nav,.buybar,[class*="gnb"],[class*="quick"],[data-aos],.reveal-up,.animate-scroll-group,'
 +'.swiper,.slick-slider,.qm-pore,[class*="hero"],[class*="intro-"],#qm-intro,.marquee,.modal,dialog,'
 +'a,button,label,select,input,textarea,table,form,.qm-wrv-track,.qm-clone,.qm-faq .a,[data-qa-skip]';
var TEXT='h1,h2,h3,h4,h5,h6,p,.eyebrow,.desc,.chip,.qm-pt,.tx > b,li > b,blockquote,figcaption,dt,dd,'
 +'li:not(:has(img,div,ul,ol,p,h1,h2,h3,h4,h5,b))';
var io=('IntersectionObserver' in window)&&!RM?new IntersectionObserver(function(es){
  var groups=new Map();
  es.forEach(function(en){if(!en.isIntersecting)return;var e=en.target;io.unobserve(e);
    if(e.classList.contains('qa-f')){var p=e.parentNode;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(e);}else show(e,0);});
  groups.forEach(function(list){list.sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1;});list.forEach(function(e,i){show(e,Math.min(i,8)*0.12);});});
},{rootMargin:'0px 0px -8% 0px',threshold:0.05}):null;
function show(e,d){e.style.transitionDelay=d?d+'s':'';requestAnimationFrame(function(){e.classList.add('qa-in');});
  setTimeout(function(){e.classList.remove('qa-t','qa-f','qa-u','qa-in');e.style.transitionDelay='';},1400+d*1000);}
function ok(e,root){
  if(e.closest(SKIP)||e.closest('[data-qa]'))return false;
  var cs=getComputedStyle(e);
  if(cs.animationName&&cs.animationName!=='none')return false;
  if(cs.position==='fixed'||cs.position==='sticky'||cs.position==='absolute')return false;
  if(cs.transform&&cs.transform!=='none')return false;
  if(e.offsetParent===null)return false;
  for(var a=e.parentElement;a&&a!==root;a=a.parentElement){if(a.clientHeight===0&&getComputedStyle(a).overflow!=='visible')return false;}
  return true;}
function mark(e,c){e.setAttribute('data-qa','');e.classList.add(c);io.observe(e);}
function anim(root){
  if(!io)return;
  root.querySelectorAll('ul.qm-alt > li > .im').forEach(function(e){if(ok(e,root))mark(e,'qa-u');});
  root.querySelectorAll('*').forEach(function(g){
    if(g.closest('[data-qa]')||g.closest('ul.qm-alt'))return;
    var d=getComputedStyle(g).display;if(d!=='grid'&&d!=='inline-grid')return;
    var kids=Array.prototype.filter.call(g.children,function(c){return c.offsetParent!==null||getComputedStyle(c).display!=='none';});
    if(kids.length<2||g.closest(SKIP))return;
    kids.forEach(function(c){if(!c.closest('[data-qa]')&&ok(c,root))mark(c,'qa-f');});});
  var t;try{t=root.querySelectorAll(TEXT);}catch(err){t=root.querySelectorAll(TEXT.split(',li:not')[0]);}
  t.forEach(function(e){if(e.textContent.trim()&&ok(e,root))mark(e,'qa-t');});}
function reveal(root){
  var els=root.querySelectorAll('.reveal-up');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('active');});return;}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('active');o.unobserve(e.target);}});},{threshold:0.2});
  els.forEach(function(e){o.observe(e);});}
function common(root){
  root.querySelectorAll('.acc-q').forEach(function(q){q.addEventListener('click',function(){q.parentElement.classList.toggle('open');});});
  root.querySelectorAll('[data-tabs]').forEach(function(g){
    var btns=[].slice.call(g.querySelectorAll('.tabs button')),ps=[].slice.call(g.querySelectorAll('.panel'));
    btns.forEach(function(b,k){b.addEventListener('click',function(){btns.forEach(function(x){x.classList.remove('on');});b.classList.add('on');
      if(ps.length>1){ps.forEach(function(x){x.classList.remove('on');});(ps[k]||ps[0]).classList.add('on');}});});});
  root.querySelectorAll('.car-wrap').forEach(function(w){var c=w.querySelector('.car');if(!c)return;
    var p=w.querySelector('[data-prev]'),n=w.querySelector('[data-next]');
    p&&p.addEventListener('click',function(){c.scrollBy({left:-364,behavior:'smooth'});});
    n&&n.addEventListener('click',function(){c.scrollBy({left:364,behavior:'smooth'});});});
  root.querySelectorAll('.tabs').forEach(function(t){t.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||t.scrollWidth<=t.clientWidth)return;
    t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2,behavior:'smooth'});});});}
function init(){
  document.querySelectorAll('.qmw').forEach(function(w){
    if(w.dataset.qmSite==='1')return;w.dataset.qmSite='1';
    if(w.closest('.doz_admin, #doz_admin_header'))return;
    reveal(w);common(w);
    if(!w.hasAttribute('data-qa-off'))anim(w);});}
window.qmSiteInit=init;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.addEventListener('load',init);
})();

(function(){
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SKIP = 'header,footer,nav,#hd,#ft,.buybar,[class*="gnb"],[class*="quick"],[data-aos],.reveal-up,.animate-scroll-group,'
           + '.swiper,.slick-slider,.qm-pore,[class*="hero"],[class*="intro-"],#qm-intro,.marquee,.modal,dialog,'
           + 'a,button,label,select,input,textarea,table,form,.qm-wrv-track,.qm-clone,.qm-faq .a';
  var TEXT = 'h1,h2,h3,h4,h5,h6,p,.eyebrow,.desc,.chip,.qm-pt,.tx > b,li > b,blockquote,figcaption,dt,dd,'
           + 'li:not(:has(img,div,ul,ol,p,h1,h2,h3,h4,h5,b))';
  var root = document.querySelector('main') || document.body;
  function ok(e){
    if(e.closest(SKIP) || e.closest('[data-qa]')) return false;
    var cs = getComputedStyle(e);
    if(cs.animationName && cs.animationName !== 'none') return false;
    if(cs.position === 'fixed' || cs.position === 'sticky' || cs.position === 'absolute') return false;
    if(cs.transform && cs.transform !== 'none') return false;
    if(e.offsetParent === null) return false;  // 숨겨진 탭·패널
    for(var a = e.parentElement; a && a !== root; a = a.parentElement){  // 접힌 아코디언 안쪽
      if(a.clientHeight === 0 && getComputedStyle(a).overflow !== 'visible') return false;
    }
    return true;
  }
  function mark(e, cls){ e.setAttribute('data-qa', ''); e.classList.add(cls); io.observe(e); }
  var io = new IntersectionObserver(function(es){
    var groups = new Map();
    es.forEach(function(en){
      if(!en.isIntersecting) return;
      var e = en.target; io.unobserve(e);
      if(e.classList.contains('qa-f')){ var p = e.parentNode; if(!groups.has(p)) groups.set(p, []); groups.get(p).push(e); }
      else show(e, 0);
    });
    groups.forEach(function(list){
      list.sort(function(a, b){ return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      list.forEach(function(e, i){ show(e, Math.min(i, 8) * 0.12); });
    });
  }, {rootMargin: '0px 0px -8% 0px', threshold: 0.05});
  function show(e, d){
    e.style.transitionDelay = d ? d + 's' : '';
    requestAnimationFrame(function(){ e.classList.add('qa-in'); });
    setTimeout(function(){ e.classList.remove('qa-t', 'qa-f', 'qa-u', 'qa-in'); e.style.transitionDelay = ''; }, 1400 + d * 1000);
  }
  function init(){
    // 1) 지그재그 이미지 박스 : 아래→위 슬라이드인
    root.querySelectorAll('ul.qm-alt > li > .im').forEach(function(e){ if(ok(e)) mark(e, 'qa-u'); });
    // 2) 카드 그리드 : 자식 카드 순서대로 페이드인
    root.querySelectorAll('*').forEach(function(g){
      if(g.closest('[data-qa]') || g.closest('ul.qm-alt')) return;
      var d = getComputedStyle(g).display;
      if(d !== 'grid' && d !== 'inline-grid') return;
      var kids = Array.prototype.filter.call(g.children, function(c){ return c.offsetParent !== null || getComputedStyle(c).display !== 'none'; });
      if(kids.length < 2 || g.closest(SKIP)) return;
      kids.forEach(function(c){ if(!c.closest('[data-qa]') && ok(c)) mark(c, 'qa-f'); });
    });
    // 3) 텍스트 : 아래→위 슬라이드 + 블러인
    var t; try { t = root.querySelectorAll(TEXT); } catch(err){ t = root.querySelectorAll(TEXT.split(',li:not')[0]); }
    t.forEach(function(e){ if(e.textContent.trim() && ok(e)) mark(e, 'qa-t'); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

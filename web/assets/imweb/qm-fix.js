/* 퀸메이커 아임웹 디자인 보정 JS
   과정 FAQ(.qm-faq) 답변은 게시판 글 본문을 불러와 'A.' 뒤에 붙이는데,
   본문이 <div><p>…</p></div> 구조라서 'A.'만 한 단락으로 떨어지고 빈 단락이 여백을 만들던 문제를 고친다.
   와이어프레임처럼 <p><b>A.</b> 답변</p> 한 덩어리로 합친다. */
(function(){
  if(window.__qmFixFaq) return; window.__qmFixFaq=1;
  function txt(el){ return (el.textContent||'').replace(/\u00a0/g,' ').trim(); }
  function norm(a){
    if(!a || a.__qmNorm===a.innerHTML) return;
    var first=a.firstElementChild;
    if(!first || first.tagName!=='P') return;
    var b=first.querySelector('b');
    var isFaq=b && /^A\.$/.test(txt(b));
    // 1) 래퍼 div 풀기 · 첨부영역 제거 · 빈 단락 제거
    [].slice.call(a.querySelectorAll('.file_area')).forEach(function(e){ e.remove(); });
    [].slice.call(a.querySelectorAll('div')).forEach(function(d){
      while(d.firstChild) d.parentNode.insertBefore(d.firstChild,d);
      d.remove();
    });
    [].slice.call(a.childNodes).forEach(function(n){
      if(n.nodeType===3 && !n.textContent.trim()) n.remove();
    });
    [].slice.call(a.querySelectorAll('p')).forEach(function(p){
      if(p===first) return;
      if(!txt(p) && !p.querySelector('img,iframe,video')) p.remove();
    });
    // 2) 'A.'만 있는 첫 단락에 다음 단락 내용을 합침
    if(isFaq && txt(first)==='A.'){
      var next=first.nextElementSibling;
      if(next && next.tagName==='P'){
        first.insertAdjacentHTML('beforeend',' '+next.innerHTML);
        next.remove();
      }
    }
    a.__qmNorm=a.innerHTML;
    // 위젯이 이미 펼쳐 둔(max-height가 잡힌) 답변만 새 높이로 맞춘다
    var mh=a.style.maxHeight;
    if(mh && mh!=='0px' && mh!=='0') a.style.setProperty('max-height',a.scrollHeight+'px','important');
  }
  /* 후기 슬라이더 게이지(.qm-wrv-bar i): 위젯 CSS의 width:0 !important가 JS가 넣는 inline width를 이겨 막대가 안 보이던 것 */
  function bar(i){
    var w=i.style.getPropertyValue('width');
    if(w && i.style.getPropertyPriority('width')!=='important') i.style.setProperty('width',w,'important');
  }
  /* 홈 후기(.rection05): 원본은 Swiper 슬라이더 + 진행 게이지. 아임웹에는 Swiper가 없어 멈춰 있던 것을
     가로 스크롤 스냅 + 자동 넘김 + 게이지로 되살린다 (위젯이 이미 처리했으면 건너뜀) */
  function rv(sec){
    var c=sec.querySelector('.re05_container'), wr=c&&c.querySelector('.swiper-wrapper'), g=sec.querySelector('.main_space_pagination05');
    if(!wr) return;
    if(g){
      g.classList.add('qm-pbar');
      var f=g.querySelector('.swiper-pagination-progressbar-fill');
      if(!f){ f=document.createElement('span'); f.className='swiper-pagination-progressbar-fill'; g.appendChild(f); }
      var pl=parseFloat(getComputedStyle(c).paddingLeft)||0, cr=c.getBoundingClientRect();
      g.classList.add('qm-full');
      g.style.setProperty('left','0','important');
      g.style.setProperty('margin-left','0','important');
      var gl=g.getBoundingClientRect().left;
      g.style.setProperty('margin-left',(cr.left+pl-gl)+'px','important');
      g.style.setProperty('width',(cr.width-pl*2)+'px','important');
    }
    if(wr.dataset.qmS || sec.__qmRv) return;
    sec.__qmRv=1; c.classList.add('qm-scroll');
    function upd(){ if(!g) return; var m=c.scrollWidth-c.clientWidth, f=g.querySelector('.swiper-pagination-progressbar-fill'); if(f) f.style.transform='scaleX('+(m>0?Math.max(.08,c.scrollLeft/m):1)+')'; }
    c.addEventListener('scroll',upd,{passive:true}); upd();
    var hold=false;
    c.addEventListener('mouseenter',function(){hold=true;}); c.addEventListener('mouseleave',function(){hold=false;});
    c.addEventListener('touchstart',function(){hold=true;},{passive:true}); c.addEventListener('touchend',function(){setTimeout(function(){hold=false;},3000);},{passive:true});
    setInterval(function(){ if(hold||document.hidden) return; var f=wr.children[0]; if(!f) return; var st=f.getBoundingClientRect().width;
      if(c.scrollLeft+c.clientWidth>=c.scrollWidth-4) c.scrollTo({left:0,behavior:'smooth'}); else c.scrollBy({left:st,behavior:'smooth'}); },3500);
  }
  /* 홈 히어로(#startContent): 원본은 Swiper fade(speed 3500, delay 6500)가 활성 슬라이드에 swiper-slide-active를 붙여
     카피(opacity 0 → qm_hero_up)를 띄운다. 아임웹엔 Swiper가 없어 카피가 안 보이던 것을 같은 동작의 페이드 슬라이더로 되살린다 */
  function hero(root){
    if(root.__qmHero) return;
    var sl=root.querySelector('#main_top_slider');
    if(!sl || sl.swiper || /swiper(-container)?-initialized/.test(sl.className)) return;
    var ss=[].slice.call(sl.querySelectorAll('.swiper-wrapper > .swiper-slide')), n=ss.length;
    if(!n) return;
    root.__qmHero=1; sl.classList.add('swiper-container-fade');
    var D=6500, S=3500, CLICK=1200, i=0, timer=null, busy=false,
        cur=root.querySelector('.qm-hero-cur'), fill=root.querySelector('.qm-hero-bar i'), tot=root.querySelector('.qm-hero-total');
    if(tot) tot.textContent=('0'+n).slice(-2);
    ss.forEach(function(s,k){ s.style.transform='translate3d('+(-k*100)+'%,0,0)'; s.style.transitionProperty='opacity'; s.style.transitionDuration=S+'ms'; s.style.opacity=k?'0':'1'; });
    function run(ms){ if(!fill) return; fill.style.transition='none'; fill.style.width='0%'; void fill.offsetWidth; fill.style.transition='width '+ms+'ms linear'; fill.style.width='100%'; }
    function sched(ms){ clearTimeout(timer); timer=setTimeout(function(){ go(1,S); },ms); }
    function go(dir,sp){
      if(busy || n<2) return; busy=true; setTimeout(function(){ busy=false; },sp);
      ss.forEach(function(s){ s.style.transitionDuration=sp+'ms'; });
      ss[i].classList.remove('swiper-slide-active'); ss[i].style.opacity='0';
      i=(i+dir+n)%n;
      ss[i].style.opacity='1'; ss[i].classList.add('swiper-slide-active');
      if(cur) cur.textContent=('0'+(i+1)).slice(-2);
      run(sp+D); sched(sp+D);
    }
    var pv=root.querySelector('.qm-hero-prev'), nx=root.querySelector('.qm-hero-next');
    if(pv) pv.addEventListener('click',function(){ go(-1,CLICK); });
    if(nx) nx.addEventListener('click',function(){ go(1,CLICK); });
    ss[0].classList.add('swiper-slide-active'); if(cur) cur.textContent='01';
    run(D); sched(D);
  }
  function scan(){
    [].forEach.call(document.querySelectorAll('[class*="qm-w-"] #startContent'),hero);
    [].forEach.call(document.querySelectorAll('.qm-faq .a'),norm);
    [].forEach.call(document.querySelectorAll('.qm-wrv-bar i'),bar);
    [].forEach.call(document.querySelectorAll('[class*="qm-w-"] .rection05'),function(s){ if(!s.__qmRv) rv(s); });
  }
  window.addEventListener('resize',function(){ [].forEach.call(document.querySelectorAll('[class*="qm-w-"] .rection05'),rv); });
  window.addEventListener('load',function(){ setTimeout(function(){ scan(); [].forEach.call(document.querySelectorAll('[class*="qm-w-"] .rection05'),rv); },800); });
  function start(){
    scan();
    if(!('MutationObserver' in window)) return;
    var t=null;
    new MutationObserver(function(){ if(t) return; t=setTimeout(function(){ t=null; scan(); },30); })
      .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();

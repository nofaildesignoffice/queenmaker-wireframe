/* 퀸메이커 아임웹 전역 헤더(GNB) 동작 : 와이어프레임 qm-gnb.js 이식
   - 아임웹 로그인 위젯(로그인·장바구니·마이페이지 / 로그아웃·장바구니·마이페이지)을 .qm-util 로 옮겨 씀
   - 사이드 메뉴 하단에 같은 링크 복제
   - 현재 페이지 메뉴 강조, 히어로(어두운 배경) 위 흰 글자 처리 */
(function(){
  'use strict';
  if(window.__qmGnb)return;window.__qmGnb=1;
  var hd=document.getElementById('qm_hd'),btn=document.getElementById('qm_burger'),menu=document.getElementById('qm_gnb_menu');
  if(!hd||!btn||!menu)return;
  document.documentElement.classList.add('qm-gnb-on');

  /* 0. 아임웹 메뉴관리 → 상단 메뉴·사이드 메뉴 자동 생성
     디자인 모드 메뉴관리의 상위/하위 메뉴(메뉴 숨김 제외)를 아임웹 기본 GNB에서 읽어 우리 디자인 마크업으로 그림.
     기본 GNB를 못 찾으면 바디 코드의 고정 메뉴를 그대로 둠. */
  (function buildMenu(){
    var nav=document.querySelector('#doz_header_wrap .viewport-nav.desktop._main_menu')||document.querySelector('.viewport-nav.desktop._main_menu');
    if(!nav)return;
    function item(li){
      var a=li.querySelector(':scope > a');if(!a)return null;
      var nm=a.querySelector('.plain_name');
      var o={name:((nm?nm.textContent:a.textContent)||'').trim(),href:a.getAttribute('href')||'#',blank:a.getAttribute('target')==='_blank',
        active:a.classList.contains('active'),kids:[]};
      if(!o.name)return null;
      Array.prototype.forEach.call(li.querySelectorAll(':scope > ul.dropdown-menu > li[data-code]'),function(k){var x=item(k);if(x)o.kids.push(x);});
      return o;
    }
    var seen={},M=[];
    Array.prototype.forEach.call(nav.querySelectorAll('li[data-code]'),function(li){
      var p=li.parentElement;if(!(p===nav||(p&&p.classList.contains('_more_list'))))return;
      var c=li.getAttribute('data-code');if(seen[c])return;seen[c]=1;
      var it=item(li);if(it)M.push(it);
    });
    if(!M.length)return;
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
    function lnk(o,cls){return '<a href="'+esc(o.href)+'"'+(o.blank?' target="_blank" rel="noopener"':'')+(cls?' class="'+cls+'"':'')+'>'+esc(o.name)+'</a>';}
    var ul=hd.querySelector('.qm-gnb > ul');
    if(ul)ul.innerHTML=M.map(function(o){
      var top=lnk(o,o.active?'is-active':'');
      if(!o.kids.length)return '<li>'+top+'</li>';
      return '<li class="has-sub">'+top+'<div class="qm-gnb-sub"><ul>'+o.kids.map(function(k){return '<li>'+lnk(k,k.active?'is-active':'')+'</li>';}).join('')+'</ul></div></li>';
    }).join('');
    var body=menu.querySelector('.gnb-menu-body');
    var anyOn=M.some(function(o){return o.active;});
    if(body)body.innerHTML=M.map(function(o,i){
      var ks=o.kids.length?o.kids:[o];
      return '<section class="gnb-menu-col'+((o.active||(!anyOn&&i===0))?' on':'')+'"><h2 class="gnb-col-title">'+esc(o.name)+'</h2><ul class="gnb-col-links">'+ks.map(function(k){return '<li>'+lnk(k)+'</li>';}).join('')+'</ul></section>';
    }).join('');
  })();

  /* 1. 아임웹 로그인 위젯 옮기기 */
  var util=hd.querySelector('.qm-util'),mutil=menu.querySelector('.gnb-menu-util');
  var src=document.querySelector('#inline_header_normal [data-widget-type="inline_login_btn"]')||document.querySelector('[data-widget-type="inline_login_btn"]');
  var w=src&&src.closest('.inline-widget');
  if(util&&w){util.appendChild(w);}
  function syncBadges(){
    var n=null;
    Array.prototype.forEach.call(document.querySelectorAll('.qm-util sup.badge, .gnb-menu-util sup.badge'),function(b){
      var t=(b.textContent||'').trim();b.classList.toggle('is-zero',!t||t==='0');
      if(b.closest('.qm-util'))n=t;
    });
    if(n!==null)Array.prototype.forEach.call(document.querySelectorAll('.gnb-menu-util sup.badge'),function(b){if(b.textContent.trim()!==n){b.textContent=n;b.classList.toggle('is-zero',!n||n==='0');}});
  }
  function cloneUtil(){
    if(!mutil||!w)return;
    var wrap=w.querySelector('.btn-wrap');if(!wrap)return;
    mutil.innerHTML='';
    Array.prototype.forEach.call(wrap.querySelectorAll('.login_btn_item'),function(it){mutil.appendChild(it.cloneNode(true));});
    syncBadges();
  }
  cloneUtil();
  if(w&&'MutationObserver' in window){
    new MutationObserver(function(){syncBadges();}).observe(w,{subtree:true,childList:true,characterData:true});
  }

  /* 2. 현재 페이지 메뉴 강조 */
  var path=(location.pathname.replace(/\/+$/,'')||'/');
  var hash=location.hash;
  Array.prototype.forEach.call(hd.querySelectorAll('.qm-gnb a[href]'),function(a){
    var h=a.getAttribute('href');if(!h||/^https?:/.test(h))return;
    var hp=h.split('#')[0].replace(/\/+$/,'')||'/',hh=h.indexOf('#')>-1?'#'+h.split('#')[1]:'';
    if(hp===path&&(!hh||hh===hash)){
      var top=a.closest('.qm-gnb > ul > li');
      var ta=top&&top.querySelector(':scope > a');
      if(ta)ta.classList.add('is-active');
    }
  });

  /* 3. 스크롤 · 히어로 테마 */
  var hero=document.querySelector('.main_cont01, .qm-chero');
  var dark=!!hero;
  function sync(){
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    var lim=hero?hero.getBoundingClientRect().bottom+y-hd.offsetHeight:0;
    var past=y>=lim;
    hd.classList.toggle('is-theme-light',dark&&!past);
    hd.classList.toggle('is-fade',dark?past:y>10);
  }

  /* 4. 햄버거 · 사이드 메뉴 */
  var dim=document.createElement('div');dim.id='qm_gnb_dim';dim.setAttribute('aria-hidden','true');document.body.appendChild(dim);
  dim.addEventListener('click',function(){setMenu(false);});
  function setMenu(o){
    dim.classList.toggle('is-open',o);
    hd.classList.toggle('is-menu-open',o);
    menu.classList.toggle('is-open',o);
    btn.classList.toggle('is-open',o);
    btn.setAttribute('aria-expanded',String(o));
    btn.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');
    menu.setAttribute('aria-hidden',String(!o));
    document.documentElement.style.overflow=o?'hidden':'';
  }
  btn.addEventListener('click',function(){setMenu(!menu.classList.contains('is-open'));});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('is-open'))setMenu(false);});
  /* 사이드 메뉴의 로그인 등 링크를 누르면(모달이 뜨는 경우) 메뉴를 닫음 */
  if(mutil)mutil.addEventListener('click',function(){setTimeout(function(){setMenu(false);},0);});
  var cols=menu.querySelectorAll('.gnb-menu-col');
  Array.prototype.forEach.call(cols,function(c){c.addEventListener('click',function(){
    Array.prototype.forEach.call(cols,function(x){x.classList.remove('on');});c.classList.add('on');});});
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',sync);
  window.addEventListener('load',sync);
  sync();
})();

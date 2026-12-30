/* 퀸메이커 아임웹 전역 헤더(GNB) 동작 : 와이어프레임 qm-gnb.js 이식
   - 헤더 코드(<head>)에서 불러 옴. 페이지를 읽는 도중에 필요한 요소가 나오는 대로 바로 처리해서
     첫 화면부터 완성된 우리 헤더가 보이게 함(아임웹 기본 GNB가 잠깐 보였다가 바뀌는 깜빡임 방지)
   - 아임웹 메뉴관리(상위/하위 메뉴)를 기본 GNB에서 읽어 상단 메뉴·사이드 메뉴를 그림
   - 아임웹 로그인 위젯(로그인·장바구니·마이페이지 / 로그아웃·장바구니·마이페이지)을 .qm-util 로 옮겨 씀
   - 사이드 메뉴 하단에 같은 링크 복제
   - 현재 페이지 메뉴 강조, 히어로(어두운 배경) 위 흰 글자 처리 */
(function(){
  'use strict';
  if(window.__qmGnb)return;window.__qmGnb=1;
  var d=document,root=d.documentElement;
  var HERO='.main_cont01, .qm-chero';
  var hd=null,btn=null,menu=null,mutil=null,dim=null,hero=null,utilW=null,sig='',mo=null;
  var st={base:0,nav:0,hero:0};
  function each(list,fn){Array.prototype.forEach.call(list,fn);}

  /* 요소를 끝까지 읽었는지 : 문서를 다 읽었거나, 그 요소(또는 조상) 뒤에 다음 노드가 이미 있음 */
  function closed(el){
    if(d.readyState!=='loading')return true;
    for(var n=el;n&&n!==root;n=n.parentNode){if(n.nextSibling)return true;}
    return false;
  }

  /* 0. 아임웹 메뉴관리 → 상단 메뉴·사이드 메뉴 자동 생성
     디자인 모드 메뉴관리의 상위/하위 메뉴(메뉴 숨김 제외)를 아임웹 기본 GNB에서 읽어 우리 디자인 마크업으로 그림.
     기본 GNB를 못 찾으면 바디 코드의 고정 메뉴를 그대로 둠. 내용이 같으면 다시 그리지 않음. */
  function buildMenu(){
    var nav=d.querySelector('#doz_header_wrap .viewport-nav.desktop._main_menu')||d.querySelector('.viewport-nav.desktop._main_menu');
    if(!nav)return;
    function item(li){
      var a=li.querySelector(':scope > a');if(!a)return null;
      var nm=a.querySelector('.plain_name');
      var o={name:((nm?nm.textContent:a.textContent)||'').trim(),href:a.getAttribute('href')||'#',blank:a.getAttribute('target')==='_blank',
        active:a.classList.contains('active'),kids:[]};
      if(!o.name)return null;
      each(li.querySelectorAll(':scope > ul.dropdown-menu > li[data-code]'),function(k){var x=item(k);if(x)o.kids.push(x);});
      return o;
    }
    var seen={},M=[];
    each(nav.querySelectorAll('li[data-code]'),function(li){
      var p=li.parentElement;if(!(p===nav||(p&&p.classList.contains('_more_list'))))return;
      var c=li.getAttribute('data-code');if(seen[c])return;seen[c]=1;
      var it=item(li);if(it)M.push(it);
    });
    if(!M.length)return;
    var s=JSON.stringify(M);if(s===sig)return;sig=s;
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
  }

  /* 1. 아임웹 로그인 위젯 옮기기 */
  function syncBadges(){
    var n=null;
    each(d.querySelectorAll('.qm-util sup.badge, .gnb-menu-util sup.badge'),function(b){
      var t=(b.textContent||'').trim();b.classList.toggle('is-zero',!t||t==='0');
      if(b.closest('.qm-util'))n=t;
    });
    if(n!==null)each(d.querySelectorAll('.gnb-menu-util sup.badge'),function(b){if(b.textContent.trim()!==n){b.textContent=n;b.classList.toggle('is-zero',!n||n==='0');}});
  }
  function moveUtil(){
    if(utilW)return;
    var src=d.querySelector('#inline_header_normal [data-widget-type="inline_login_btn"]')||d.querySelector('[data-widget-type="inline_login_btn"]');
    var w=src&&src.closest('.inline-widget');
    if(!w)return;
    utilW=w;
    var util=hd.querySelector('.qm-util');
    if(util)util.appendChild(w);
    var wrap=w.querySelector('.btn-wrap');
    if(mutil&&wrap){
      mutil.innerHTML='';
      each(wrap.querySelectorAll('.login_btn_item'),function(it){mutil.appendChild(it.cloneNode(true));});
    }
    syncBadges();
    if('MutationObserver' in window)new MutationObserver(function(){syncBadges();}).observe(w,{subtree:true,childList:true,characterData:true});
  }

  /* 2. 현재 페이지 메뉴 강조 */
  function markCurrent(){
    var path=(location.pathname.replace(/\/+$/,'')||'/'),hash=location.hash;
    each(hd.querySelectorAll('.qm-gnb a[href]'),function(a){
      var h=a.getAttribute('href');if(!h||/^https?:/.test(h))return;
      var hp=h.split('#')[0].replace(/\/+$/,'')||'/',hh=h.indexOf('#')>-1?'#'+h.split('#')[1]:'';
      if(hp===path&&(!hh||hh===hash)){
        var top=a.closest('.qm-gnb > ul > li');
        var ta=top&&top.querySelector(':scope > a');
        if(ta)ta.classList.add('is-active');
      }
    });
  }

  /* 3. 스크롤 · 히어로 테마 */
  function sync(){
    if(!hd)return;
    var y=window.pageYOffset||root.scrollTop||0,past=true;
    if(hero){
      past=y>=hero.getBoundingClientRect().bottom+y-hd.offsetHeight;
      /* 읽는 중에는 히어로 높이가 아직 다 안 잡혀 있음 → 맨 위에서는 히어로 위에 있는 것으로 봄 */
      if(past&&y<=0&&d.readyState!=='complete')past=false;
    }
    hd.classList.toggle('is-theme-light',!!hero&&!past);
    hd.classList.toggle('is-fade',hero?past:y>10);
  }

  /* 4. 햄버거 · 사이드 메뉴 */
  /* 하위 메뉴(세로 한 줄)가 펼쳐질 높이 : 항목 수만큼 정확히 열리게 실제 높이를 잼 */
  function fit(){
    if(!menu)return;
    each(menu.querySelectorAll('.gnb-col-links'),function(u){u.style.setProperty('--qm-links-h',(u.scrollHeight+8)+'px');});
  }
  function setMenu(o){
    if(o)fit();
    dim.classList.toggle('is-open',o);
    hd.classList.toggle('is-menu-open',o);
    menu.classList.toggle('is-open',o);
    btn.classList.toggle('is-open',o);
    btn.setAttribute('aria-expanded',String(o));
    btn.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');
    menu.setAttribute('aria-hidden',String(!o));
    root.style.overflow=o?'hidden':'';
  }

  /* 우리 헤더 마크업(바디 코드)을 다 읽은 직후 : 기본 상단 숨김 표시 + 버튼·스크롤 연결 */
  function base(){
    hd=d.getElementById('qm_hd');btn=d.getElementById('qm_burger');menu=d.getElementById('qm_gnb_menu');
    if(!hd||!btn||!menu||!closed(menu))return false;
    root.classList.add('qm-gnb-on');
    mutil=menu.querySelector('.gnb-menu-util');
    dim=d.createElement('div');dim.id='qm_gnb_dim';dim.setAttribute('aria-hidden','true');
    menu.parentNode.insertBefore(dim,menu.nextSibling);
    dim.addEventListener('click',function(){setMenu(false);});
    btn.addEventListener('click',function(){setMenu(!menu.classList.contains('is-open'));});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('is-open'))setMenu(false);});
    /* 사이드 메뉴의 로그인 등 링크를 누르면(모달이 뜨는 경우) 메뉴를 닫음 */
    if(mutil)mutil.addEventListener('click',function(){setTimeout(function(){setMenu(false);},0);});
    /* 상위 메뉴를 누르면 그 하위 메뉴만 펼침(메뉴를 다시 그려도 동작하도록 사이드 메뉴 전체에 연결) */
    menu.addEventListener('click',function(e){
      var c=e.target&&e.target.closest?e.target.closest('.gnb-menu-col'):null;
      if(!c||!menu.contains(c)||c.classList.contains('on'))return;
      fit();
      each(menu.querySelectorAll('.gnb-menu-col'),function(x){x.classList.remove('on');});c.classList.add('on');
    });
    window.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',function(){sync();if(menu.classList.contains('is-open'))fit();});
    window.addEventListener('load',sync);
    return true;
  }
  function navStep(){buildMenu();moveUtil();markCurrent();fit();}

  /* 페이지를 읽는 동안 : 요소가 나오는 대로 처리 */
  function tick(){
    if(!st.base){if(!base())return;st.base=1;sync();}
    if(!st.hero){hero=d.querySelector(HERO);if(hero){st.hero=1;sync();}}
    if(!st.nav){var wrap=d.getElementById('doz_header_wrap');if(wrap&&closed(wrap)){st.nav=1;navStep();}}
    if(st.hero&&st.nav&&mo){mo.disconnect();mo=null;}
  }
  /* 페이지를 다 읽은 뒤 : 남은 것 마무리(늦게 불러 온 경우에도 여기서 한 번에 처리) */
  function finish(){
    if(mo){mo.disconnect();mo=null;}
    if(!st.base){if(!base())return;st.base=1;}
    if(!hero)hero=d.querySelector(HERO);
    st.hero=1;st.nav=1;
    /* 어둡게 덮는 막은 읽는 동안 메뉴 바로 뒤에 두었다가, 다 읽은 뒤 문서 맨 끝으로 옮김 */
    if(dim&&d.body&&d.body.lastChild!==dim)d.body.appendChild(dim);
    navStep();sync();
  }
  if(d.readyState==='loading'){
    if('MutationObserver' in window){mo=new MutationObserver(tick);mo.observe(root,{childList:true,subtree:true});}
    d.addEventListener('DOMContentLoaded',finish);
    tick();
  }else finish();
})();

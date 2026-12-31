/* 퀸메이커 아임웹 전역 스크립트 (헤더 코드에서 불러옴 · 늦게 불러와도 동작)
   A. 등장 애니메이션
      - 글자: 아래→위 슬라이드 + 블러인 / 버튼·이미지·표·카드: 페이드인
      - 화면에 보이는 위쪽 요소부터 차례로. 기본 0.25초 간격, 한꺼번에 8개 넘게 들어오면 간격을 줄여 약 2초 안에 다 보여 줌
      - 카드 그리드는 카드 단위로 왼쪽→오른쪽. 이미지가 늦게 받아져도 순서는 그대로 지킴
      - 위젯이 읽히는 즉시 숨김 상태를 걸어, 보였다가 사라지는 깜빡임이 없게 함(그래서 헤더 코드에서 실행)
      - 검색·AI 수집 로봇, '동작 줄이기' 설정, 관리자·미리보기 프레임에서는 끔(내용이 처음부터 그대로 보임)
      - 끄고 싶은 위젯은 .qmw 에 data-qa-off, 끄고 싶은 요소는 data-qa-skip
   B. 코드 위젯 공통 동작(아코디언 · 탭 · 캐러셀) */
(function(){
'use strict';
if(window.__qmSite)return;window.__qmSite=1;
var W=window,d=document,root=d.documentElement;

/* ---------- A. 등장 애니메이션 ---------- */
var BASE=250,      /* 요소 사이 간격(ms) */
    BUDGET=2000,   /* 한꺼번에 쌓인 요소를 다 보여 주는 데 쓰는 최대 시간(ms). 8개까지는 0.25초 간격, 더 많으면 간격 = BUDGET / 개수 */
    MINGAP=60,     /* 간격 하한 */
    WINDOW=60,     /* 같은 순간 화면에 들어온 요소를 한 묶음으로 모으는 시간 */
    DUR=750,       /* 전환 시간(ms) : 아래 CSS와 맞춤 */
    IMGWAIT=2500,  /* 이미지가 덜 받아졌을 때 기다리는 최대 시간 */
    CSSWAIT=4000,  /* 스타일시트를 기다리는 최대 시간 */
    HOLD=1200;     /* 페이지를 다 읽기 전에는 등장을 시작하지 않고 기다리는 최대 시간(늦게 끼어드는 타이틀이 순서를 흐트러뜨리지 않게) */
var ua=navigator.userAgent||'';
var OFF=!('IntersectionObserver' in W)||!('MutationObserver' in W)||!root.classList
  ||(W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)
  ||/bot|crawl|spider|slurp|yeti|daum\/|bingpreview|facebookexternalhit|kakaotalk-scrap|whatsapp\/|inspectiontool|googleother|mediapartners|headless|prerender/i.test(ua)
  ||/^\/admin/.test(location.pathname)||W.self!==W.top;
var LATE=!!d.body;   /* 본문이 이미 그려진 뒤에 불려 온 경우 : 아직 안 보인(화면 아래) 요소만 애니메이션 */
/* 숨김 규칙은 같은 클래스를 겹쳐 써서 우선순위를 높임(위젯 자체 규칙이나 아래 reveal-up 무력화 규칙에 밀려 미리 보이지 않게) */
var HID='.qv-wait.qv-wait.qv-wait.qv-wait.qv-wait,.qv-p.qv-p.qv-p.qv-p.qv-p';
var CSS=HID+'{opacity:0!important}'
  +'.qv-t0{translate:0 28px!important;filter:blur(8px)!important}'
  +'.qv-tin{transition:opacity .7s cubic-bezier(.22,1,.36,1),translate .7s cubic-bezier(.22,1,.36,1),filter .7s cubic-bezier(.22,1,.36,1)!important}'
  +'.qv-fin{transition:opacity .7s ease!important}'
  +'.qv-na{animation:none!important}'
  /* 위젯 자체의 묶음 등장(reveal-up)은 끄고 이 스크립트가 요소별로 대신함 */
  +'html.qv-on .qmw .reveal-up:not(.qm-pore){opacity:1!important;animation:none!important}'
  +'html.qv-on .qmw .reveal-up:not(.qm-pore):not(.active){transform:none!important}'
  +'@media print{'+HID+'{opacity:1!important}.qv-t0{translate:none!important;filter:none!important}}';
var WSEL='[doz_type="widget"]';
/* 건드리지 않는 곳 : 홈 히어로(자체 연출) · 하단 신청 바 · 확대 보기 · 가로로 흐르는 고정 구간 · 접힌 답변 */
var SKIP='#startContent,.buybar,.qm-wb-lb,.qm-pore,.modal,dialog,.qm-clone,.marquee,.qm-faq .a,[class*="quick"],[data-qa-skip]';
var SLIDER='.swiper-container,.swiper,.slick-slider,.qm-wrv-track,.car';
var TUNIT='[data-qa-text]';     /* 한 덩어리 글자로 다룰 요소 */
var FUNIT='[data-qa-fade],.qm-pg,[class*="paging"],[class*="pagination"],.qm-faq li.on,.acc-item.open';     /* 한 덩어리 페이드로 다룰 요소 : 페이지 넘김 · 펼쳐진 질문 */
var OWNIN={qmKitIn:1};          /* 위젯 자체 등장 효과 중 이 스크립트가 대신하는 것(카드가 한꺼번에 뜨는 효과) */
var INL='span,b,strong,em,i,u,s,small,del,ins,mark,sup,sub,br,wbr,a,abbr,cite,code,q,time,kbd,var,font,svg,svg *';
var NONINL='*:not('+INL+')';
var BTNS='button,input,select,textarea,[role="button"],a[class*="btn"],a[class*="Btn"],.btn';
var RICH='img,picture,video,iframe,canvas,table,'+BTNS;
var BLOCK='div,p,ul,ol,dl,dt,dd,h1,h2,h3,h4,h5,h6,table,section,article,header,footer,aside,address,blockquote,figure,figcaption,pre,form,fieldset,nav,details,summary,label';
var CTRL='button,input,select,textarea,[role="button"]';
var MEDIA={IMG:1,PICTURE:1,VIDEO:1,IFRAME:1,CANVAS:1,svg:1,SVG:1};
var FIELD={INPUT:1,SELECT:1,TEXTAREA:1};
var NOTAG={SCRIPT:1,STYLE:1,TEMPLATE:1,NOSCRIPT:1,LINK:1,META:1,BR:1,WBR:1,HR:1,OPTION:1};
var BAND={SECTION:1,MAIN:1,ARTICLE:1,HEADER:1,FOOTER:1,FORM:1};
var FADE=1,TEXT=2,DESC=3;
var io=null,mo=null,wait=[],pend=[],Q=[],P=[],timer=0,drainT=0,nextGo=0,step=BASE,busyUntil=0,dead=false,shadows=[],marks=0,parsed=false,cssT=0,cssFrom=0,hold=true,holdT=0,batch=0;
var stat=W.__qvStat={ms:0,n:0};

function addCss(t){try{var s=d.createElement('style');s.setAttribute('data-qv','');s.textContent=CSS;t.appendChild(s);}catch(e){}}
function alpha(c){if(!c||c==='transparent')return 0;var m=c.match(/rgba?\(([^)]+)\)/);if(!m)return 1;var p=m[1].split(/[,\/\s]+/).filter(Boolean);return p.length>3?parseFloat(p[3]):1;}
function hasText(e){return /\S/.test(e.textContent||'');}
function cls(e){return typeof e.className==='string'?e.className:(e.getAttribute('class')||'');}
function vh(){return W.innerHeight||800;}
function pure(e){try{return !e.querySelector(NONINL)&&!e.querySelector(BTNS);}catch(x){return !e.firstElementChild;}}
function bw(cs,s){return parseFloat(cs['border'+s+'Width'])>0&&cs['border'+s+'Style']!=='none';}
/* 카드 칸 판별용(느슨) : 배경 · 그림자 · 위아래 선 */
function boxed(cs){return alpha(cs.backgroundColor)>0.02||(cs.boxShadow&&cs.boxShadow!=='none')||bw(cs,'Top')||bw(cs,'Bottom');}
/* 상자 한 덩어리 판별용(엄격) : 배경 · 그림자 · 네 변 테두리 */
function isBox(cs){return alpha(cs.backgroundColor)>0.02||(cs.boxShadow&&cs.boxShadow!=='none')
  ||(cs.backgroundImage&&cs.backgroundImage!=='none')||(bw(cs,'Top')&&bw(cs,'Bottom')&&bw(cs,'Left')&&bw(cs,'Right'));}
/* 화면 폭을 다 쓰는 띠 · 섹션 · 화면보다 긴 덩어리 : 한 덩어리로 다루지 않고 안으로 들어감 */
function band(e){return !!BAND[e.tagName]||e.offsetWidth>=root.clientWidth-2||e.offsetHeight>vh()*1.15;}
function isBtn(e,cs){
  var t=e.tagName;
  if(t==='BUTTON'||e.getAttribute('role')==='button')return true;
  if(t!=='A')return /(^|[\s_-])(btn|button)([\s_-]|$)/i.test(cls(e))&&!e.querySelector('div,p,ul,h1,h2,h3,h4');
  if(/btn|button/i.test(cls(e)))return true;
  if(cs.display==='inline'||e.querySelector('div,p,ul,li,h1,h2,h3,h4,h5,img,picture'))return false;
  return (e.textContent||'').trim().length<=40&&(alpha(cs.backgroundColor)>0.02||(bw(cs,'Top')&&bw(cs,'Bottom')));
}
function btnOf(c){return c.tagName==='LI'&&c.children.length===1?c.firstElementChild:c;}
/* 아이콘이 아닌 큰 그림 · 영상 · 표가 들어 있는지 */
function bigMedia(e){
  var l=e.querySelectorAll('img,video,iframe,canvas,table'),i,m,w,h;
  for(i=0;i<l.length&&i<12;i++){m=l[i];w=m.offsetWidth;h=m.offsetHeight;
    if((w>=48&&h>=48)||(!w&&!h&&m.tagName==='IMG'&&!m.complete&&m.getClientRects().length))return true;}
  return false;
}
/* 버튼처럼 생긴 링크만 들어 있는 줄인지(글자와 섞여 있으면 아님) */
function onlyBtn(e){
  var l=e.querySelectorAll('a'),i,n=0;
  for(i=0;i<l.length&&i<12;i++)if(isBtn(l[i],getComputedStyle(l[i])))n+=(l[i].textContent||'').replace(/\s+/g,'').length;
  return n>0&&n>=(e.textContent||'').replace(/\s+/g,'').length;
}
/* 버튼만 모여 있는 줄(탭 · 분류 버튼) : 개수 반환, 아니면 0 */
function btnRow(e){
  var k=e.children,n=0,i,c;
  if(k.length<2)return 0;
  for(i=0;i<k.length;i++){c=k[i];if(NOTAG[c.tagName])continue;
    var b=btnOf(c);if(!isBtn(b,getComputedStyle(b)))return 0;n++;}
  for(c=e.firstChild;c;c=c.nextSibling)if(c.nodeType===3&&/\S/.test(c.nodeValue))return 0;
  return n;
}
/* 버튼이지만 카드처럼 생긴 것(체크 문장 · 영상 목록) : 한 줄 전체가 아니라 하나씩 */
function cardBtns(e){
  var k=e.children,i,b,n=0;
  if(e.closest('form'))return false;
  for(i=0;i<k.length;i++){if(NOTAG[k[i].tagName])continue;b=btnOf(k[i]);n++;
    if(!isBox(getComputedStyle(b))||!(b.offsetHeight>=56||b.querySelector('img,picture,p,div')))return false;}
  return n>0;
}
/* 글머리 목록 : 통째로 글자 한 덩어리 */
function plainList(e){
  var k=e.children,i;if(k.length<2||e.offsetHeight>vh())return false;
  for(i=0;i<k.length;i++)if(k[i].tagName!=='LI'||!pure(k[i])||isBox(getComputedStyle(k[i])))return false;
  return true;
}
/* 아이콘 + 글상자 한 줄(말풍선) */
function mediaObj(e,cs){
  var k=e.children,n=k.length,i,box=null;
  if(n<2||n>3||!/flex|grid/.test(cs.display)||e.offsetHeight>320)return 0;
  for(i=0;i<n;i++){var c=k[i];
    if(hasText(c)){if(box||c.tagName==='BUTTON'||c.tagName==='A'||!isBox(getComputedStyle(c)))return 0;box=c;}
    else if(!c.offsetWidth||!c.offsetHeight)return 0;}
  return box?(box.querySelector(RICH)?FADE:TEXT):0;
}
/* 상자 안에 카드 그리드가 또 있으면 상자를 한 덩어리로 묶지 않음 */
function innerGrid(e){
  var l=e.querySelectorAll('ul,ol,div'),i,x,k;
  for(i=0;i<l.length&&i<80;i++){x=l[i];k=x.children;
    if(k.length<3||!/grid|flex/.test(getComputedStyle(x).display))continue;
    if(sig(k[0])!==sig(k[1])||sig(k[1])!==sig(k[2])||!k[0].firstElementChild)continue;
    if(boxed(getComputedStyle(k[0])))return true;}
  return false;
}
/* 요소 하나를 어떻게 다룰지 : 0 건드리지 않음 / FADE / TEXT / DESC 안으로 들어감 */
function kind(e){
  var t=e.tagName;
  if(NOTAG[t]||e.__qv>1)return 0;
  if(e.matches(SKIP))return 0;
  var cs=getComputedStyle(e),dsp=cs.display;
  if(dsp==='none'||cs.visibility==='hidden')return 0;
  var pos=cs.position;
  if(pos==='fixed'||pos==='absolute')return 0;                       /* 고정 바 · 배경 · 장식 레이어 */
  var an=cs.animationName;
  if(an&&an!=='none'){if(!OWNIN[an])return 0;e.__qvA=1;}             /* 자체 애니메이션이 있는 요소는 그대로 둠 */
  if(pos==='sticky')return DESC;                                     /* 따라오는 칸 : 칸은 두고 안쪽만 */
  if(MEDIA[t]||t==='TABLE'||FIELD[t])return FADE;
  if(e.matches(SLIDER)||e.matches(FUNIT))return FADE;
  if(e.matches(TUNIT))return TEXT;
  if(isBtn(e,cs))return FADE;
  if(e.children.length===1&&e.firstElementChild.tagName==='TABLE'&&!hasDirectText(e))return FADE;
  if(!hasText(e)){
    var n=e.querySelectorAll('img,video,iframe,canvas').length;
    if(n===1)return FADE;
    if(n>1)return DESC;
    if((cs.backgroundImage&&cs.backgroundImage.indexOf('url(')>-1)||e.querySelector('svg'))return FADE;
    return e.querySelector('input,select,textarea')?DESC:0;
  }
  if(dsp!=='contents'&&!e.offsetWidth&&!e.offsetHeight)return 0;
  if(e.clientHeight===0&&dsp!=='inline'&&dsp!=='contents'&&cs.overflowY!=='visible')return 0;   /* 접힌 아코디언 · 숨은 패널 */
  var big=band(e);
  if(t==='A'&&!big&&e.querySelector(BLOCK+',img,picture'))return FADE;   /* 통째로 눌리는 카드 · 목록 한 줄 */
  var br=btnRow(e);
  if(br)return br>=4&&!cardBtns(e)?FADE:DESC;
  if(pure(e))return onlyBtn(e)?FADE:TEXT;
  if(t!=='UL'&&t!=='OL'&&!e.querySelector(BLOCK)){                   /* 안에 덩어리가 없는 한 줄(목록은 아래에서 따로) */
    if(!e.querySelector(CTRL))return onlyBtn(e)||bigMedia(e)?FADE:TEXT;   /* 글자 + 링크 · 작은 아이콘은 글자로, 버튼 링크만 든 줄 · 큰 그림이 든 칸은 페이드로 */
    if(!big)return FADE;                                             /* 버튼 · 입력칸이 섞인 줄(넘김 버튼 · 검색 · 입력 칸) */
  }
  if((t==='UL'||t==='OL')&&plainList(e))return TEXT;
  if(!big){
    if(e.offsetHeight<=420&&e.querySelector(CTRL)&&e.closest('form'))return FADE;      /* 입력 폼의 한 칸(이름표 + 입력) */
    if(isBox(cs)&&!innerGrid(e))return e.querySelector(RICH)?FADE:TEXT;                /* 상자 : 통째로 */
    var m=mediaObj(e,cs);if(m)return m;
    if(hasDirectText(e))return e.querySelector(RICH)?FADE:TEXT;                        /* 글자가 덩어리와 섞여 있는 칸 */
  }
  return DESC;
}
function hasDirectText(e){for(var c=e.firstChild;c;c=c.nextSibling)if(c.nodeType===3&&/\S/.test(c.nodeValue))return true;return false;}
function sig(c){return c.tagName+'.'+cls(c).replace(/(^|\s)(on|active|open|current|is-[\w-]+|qv-[\w-]+)(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();}
function sig1(c){return c.tagName+'.'+(cls(c).trim().split(/\s+/)[0]||'');}
/* 카드 그리드인지 : 같은 모양의 칸이 반복되는 묶음 */
function cards(p,kids){
  var n=kids.length,i,c;if(n<2)return false;
  var pcs=getComputedStyle(p),dsp=pcs.display,lay=/grid|flex/.test(dsp);
  var map={},best=0,s;
  for(i=0;i<n;i++){s=sig(kids[i]);map[s]=(map[s]||0)+1;if(map[s]>best)best=map[s];
    s='~'+sig1(kids[i]);map[s]=(map[s]||0)+1;if(map[s]>best)best=map[s];}
  if(best<n-1&&!(n>=5&&best>=n-2))return false;
  var st=0,bx=0,multi=false,a;
  for(i=0;i<n;i++){c=kids[i];
    if(BAND[c.tagName]||c.offsetHeight>vh()*1.5)return false;
    if(c.firstElementChild&&!pure(c))st++;
    if(boxed(getComputedStyle(c)))bx++;
    if(i){a=kids[i-1];if(c.offsetLeft>=a.offsetLeft+a.offsetWidth-2&&c.offsetTop<a.offsetTop+a.offsetHeight-2)multi=true;}}
  if(n===2)return lay&&best===2&&bx===2;
  if(lay&&bx>=n-1)return true;
  if(lay&&multi)return st>=n-1;
  return bx>=n-1&&st>=n-1;
}
function walk(p,depth){
  if(depth>40)return;
  var all=p.children,kids=[],ks=[],i,c,k,m;
  for(i=0;i<all.length;i++){c=all[i];k=kind(c);if(k){kids.push(c);ks.push(k);}}
  if(!kids.length)return;
  /* 줄이 그어진 칸 안에 요소가 하나뿐이면(질문 한 줄 · 공지 한 줄) 선까지 함께 등장하도록 칸을 통째로 */
  if(depth&&kids.length===1&&ks[0]!==DESC&&!p.__qvRoot&&!band(p)&&boxed(getComputedStyle(p))){mark(p,ks[0]===TEXT?'T':'F');return;}
  if(cards(p,kids)){p.__qvGrid=1;for(i=0;i<kids.length;i++)mark(kids[i],'F');return;}
  for(i=0;i<kids.length;i++){c=kids[i];k=ks[i];
    if(k===FADE)mark(c,'F');else if(k===TEXT)mark(c,'T');
    else{m=marks;walk(c,depth+1);
      /* 안에서 아무것도 잡히지 않은 그림 상자(그림 위에 글자를 겹쳐 놓은 칸) : 통째로 페이드 */
      if(m===marks&&!band(c)&&c.querySelector('img,video,picture,canvas,iframe')&&!seen(c,2))mark(c,'F');}}
}
/* 안에 이미 다뤄진 요소가 있는지(lv 2: 대기 포함, 4: 이미 보여 준 것만) */
function seen(x,lv){
  if(x.__qv>=lv)return true;
  var l=x.getElementsByTagName('*'),i,n=Math.min(l.length,600);
  for(i=0;i<n;i++)if(l[i].__qv>=lv)return true;
  return false;
}
function mark(e,t){
  if(e.__qv>1)return;
  marks++;
  if(LATE){var r=e.getBoundingClientRect();if(r.top<vh()){e.__qv=4;return;}}
  e.__qv=2;e.__qt=t;e.classList.add('qv-p');if(e.__qvA)e.classList.add('qv-na');pend.push(e);io.observe(e);
}
/* 쇼핑(상품 목록) 위젯 : 그림자 DOM 안의 카드 */
function shop(host){
  var sr=host.shadowRoot,list=sr&&sr.querySelector('.iw-shop-list');
  if(!list||sr.__qv)return;sr.__qv=1;
  addCss(sr);shadows.push(sr);
  var g=sr.querySelector('.iw-shop-grid'),i,e;
  var hd=sr.querySelector('.iw-shop-product-count');if(hd)mark(hd,'T');
  e=sr.querySelector('.iw-sort-box');if(e)mark(e,'F');
  if(g){g.__qvGrid=1;for(i=0;i<g.children.length;i++)if(g.children[i].nodeType===1)mark(g.children[i],'F');
    /* 더보기로 늘어난 카드는 차례로 등장, 정렬 · 페이지 넘김으로 통째 바뀐 카드는 다시 숨기지 않음 */
    try{new MutationObserver(function(rs){guard(function(){
      var redo=false;
      rs.forEach(function(r){[].forEach.call(r.removedNodes,function(n){if(n.nodeType===1&&n.__qv>=4)redo=true;});});
      rs.forEach(function(r){[].forEach.call(r.addedNodes,function(n){
        if(n.nodeType!==1)return;strip(n);if(n.parentNode!==g||n.__qv)return;
        if(redo)n.__qv=4;else mark(n,'F');});});});}).observe(g,{childList:true});}catch(x){}}
  e=sr.querySelector('.iw-shop-paging');if(e)mark(e,'F');
}
function classify(w){
  var i,l=w.querySelectorAll('.qmw,.qm-snav');
  for(i=0;i<l.length;i++){if(l[i].hasAttribute('data-qa-off')||l[i].__qvRoot)continue;l[i].__qvRoot=1;walk(l[i],0);}
  l=w.querySelectorAll('.js-custom-widget-container');
  for(i=0;i<l.length;i++)shop(l[i]);
  var m=w.querySelector('[data-widget-type="sub_menu"] .nav > ul');
  if(m)mark(m,'F');
}
function closed(el){
  if(parsed)return true;
  for(var n=el;n&&n!==root;n=n.parentNode){if(n.nextSibling)return true;}
  return false;
}
/* 스타일시트가 다 받아졌는지(덜 받아진 채로 모양을 읽으면 분류가 틀어짐) */
function cssReady(){
  if(cssFrom&&Date.now()-cssFrom>CSSWAIT)return true;
  var l=d.querySelectorAll('link[rel~="stylesheet"]'),i,k;
  for(i=0;i<l.length;i++){k=l[i];
    if(k.sheet||k.disabled||k.__qvE||!k.getAttribute('href'))continue;
    if(k.media&&k.media!=='all'&&W.matchMedia&&!matchMedia(k.media).matches)continue;
    if(!k.__qvL){k.__qvL=1;k.addEventListener('load',again);k.addEventListener('error',function(){this.__qvE=1;again();});}
    if(!cssFrom)cssFrom=Date.now();
    return false;}
  return true;
}
function again(){guard(flush);}
function track(w){
  if(w.__qv)return;w.__qv=1;
  if(w.closest('#doz_header_wrap,#doz_footer_wrap,#qm_hd,#qm_gnb_menu'))return;
  if(!LATE)w.classList.add('qv-wait');
  wait.push(w);
}
function flush(){
  if(!wait.length)return;
  if(!cssReady()){clearTimeout(cssT);cssT=setTimeout(again,80);return;}
  var t0=W.performance&&performance.now?performance.now():0;
  for(var i=0;i<wait.length;i++){var w=wait[i];
    if(closed(w)){wait.splice(i--,1);
      /* 스토어 메뉴 리스트 : 꾸밈 클래스를 일찍 붙여 기본 모양이 잠깐 보이지 않게(04 위젯 스크립트와 같은 동작) */
      if(w.querySelector('[data-widget-type="sub_menu"]'))w.classList.add('qm-snav-menu');
      try{classify(w);}catch(e){}
      w.__qvDone=1;w.classList.remove('qv-wait');stat.n++;}}
  if(t0)stat.ms+=performance.now()-t0;
}
/* 복제된 요소에 숨김 클래스만 따라온 경우(슬라이더 복제 등) 풀어 줌 */
function strip(n){
  if(!n.querySelectorAll)return;
  var l=n.querySelectorAll('.qv-p,.qv-t0,.qv-wait'),i;
  for(i=0;i<l.length;i++)if(!l[i].__qv)l[i].classList.remove('qv-p','qv-t0','qv-wait');
  if(!n.__qv&&n.classList)n.classList.remove('qv-p','qv-t0','qv-wait');
}
/* 처음 읽을 때 : 위젯이 들어오는 대로 가려 두고, 다 읽힌 위젯부터 분류 */
function onParse(recs){
  dyn(recs);       /* 이미 분류가 끝난 위젯 안에 스크립트가 끼워 넣은 것부터 */
  for(var i=0;i<recs.length;i++){var a=recs[i].addedNodes;
    for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType!==1)continue;
      if(n.matches(WSEL))track(n);
      else if(n.firstElementChild){var l=n.querySelectorAll(WSEL);for(var k=0;k<l.length;k++)track(l[k]);}}}
  flush();
}
/* 스크립트가 나중에 넣은 내용(하위 분류 버튼 · 타이틀 · 게시판에서 옮겨 그린 목록) */
function dyn(recs){
  var i,j,a,n,x,w,cs;
  batch++;
  /* 이미 보여 준 내용을 다시 그린 자리(탭 · 페이지 넘김) : 새 내용을 다시 숨기지 않음 */
  for(i=0;i<recs.length;i++){a=recs[i].removedNodes;
    for(j=0;j<a.length;j++)if(a[j].nodeType===1&&seen(a[j],4)){recs[i].target.__qvR=batch;break;}}
  for(i=0;i<recs.length;i++){a=recs[i].addedNodes;
    for(j=0;j<a.length;j++){n=a[j];if(n.nodeType!==1||!n.isConnected)continue;
      strip(n);
      if(n.__qv)continue;
      w=n.closest(WSEL);
      if(w&&!w.__qvDone)continue;                             /* 아직 분류 전인 위젯 : 분류할 때 함께 다뤄짐 */
      var sc=n.closest('.qmw,.qm-snav,.qm-snav-head');
      if(!sc||sc.hasAttribute('data-qa-off')||n.closest(SKIP))continue;
      sc.__qvN=(sc.__qvN||0)+1;if(sc.__qvN>400)continue;      /* 계속 다시 그리는 위젯은 더 건드리지 않음 */
      /* 이미 다뤄진 묶음 · 고정된 칸 · 자체 애니메이션 안쪽 · 다시 그린 자리면 그대로 둠 */
      var top=n,stop=false,redo=false;
      for(x=n.parentNode;x&&x.nodeType===1;x=x.parentNode){
        if(x.__qvR===batch){redo=true;break;}
        if(x.__qv>1){stop=true;break;}
        cs=getComputedStyle(x);
        if(cs.position==='fixed'||cs.position==='absolute'||cs.display==='none'||(cs.animationName&&cs.animationName!=='none'&&!OWNIN[cs.animationName])){stop=true;break;}
        if(x===sc)break;}
      if(redo){n.__qv=4;continue;}
      if(stop)continue;
      if(seen(n,2))continue;                                  /* 옮겨 붙인 요소(이미 다뤄진 내용을 품고 있음) */
      if(n.parentNode.__qvGrid){if(kind(n))mark(n,'F');continue;}
      /* 새로 들어온 요소를 품은 덩어리(상자 · 글자 묶음 · 버튼 줄)가 있으면 그 덩어리를 통째로 */
      for(x=n.parentNode;x&&x!==sc.parentNode&&x.nodeType===1;x=x.parentNode){if(x.__qvRoot||seen(x,2))break;var kx=kind(x);if(kx===FADE||kx===TEXT)top=x;if(x===sc)break;}
      var k=kind(top);
      if(k===FADE)mark(top,'F');else if(k===TEXT)mark(top,'T');else if(k===DESC)walk(top,0);}}
}
function guard(fn){if(dead)return;try{fn();}catch(e){panic();}}
/* 문제가 생기면 숨겨 둔 것을 전부 보이게 하고 멈춤 */
function panic(){
  dead=true;
  try{if(io)io.disconnect();if(mo)mo.disconnect();}catch(e){}
  clearTimeout(timer);clearTimeout(cssT);clearTimeout(holdT);clearTimeout(drainT);
  [d].concat(shadows).forEach(function(r){try{[].forEach.call(r.querySelectorAll('.qv-wait,.qv-p,.qv-t0'),function(e){e.classList.remove('qv-wait','qv-p','qv-t0');});}catch(e){}});
  root.classList.remove('qv-on');
}
function rm(a,e){var i=a.indexOf(e);if(i>-1)a.splice(i,1);}
/* 순서 : 위에서 아래로, 같은 줄(세로로 절반 이상 겹침)에서는 왼쪽에서 오른쪽으로.
   자리는 매번 다시 잼(늦게 끼어든 타이틀 · 이미지 로딩으로 밀린 뒤에도 순서가 맞도록) */
function order(){
  var sy=W.pageYOffset||0,i,e,r,row=0,ry=0,rh=0;
  for(i=0;i<Q.length;i++){e=Q[i];r=e.getBoundingClientRect();e.__qy=r.top+sy;e.__qx=r.left;e.__qh=r.height;e.__qw=r.width;e.__qb=r.bottom;}
  Q.sort(function(a,b){return (a.__qy-b.__qy)||(a.__qx-b.__qx);});
  for(i=0;i<Q.length;i++){e=Q[i];
    if(!i||e.__qy-ry>Math.min(rh,e.__qh)*0.5){row++;ry=e.__qy;rh=e.__qh;}
    e.__qr=row;}
  Q.sort(function(a,b){return (a.__qr-b.__qr)||(a.__qx-b.__qx)||(a.__qy-b.__qy);});
}
function push(list){for(var i=0;i<list.length;i++){list[i].__qv=3;Q.push(list[i]);}}
/* 화면 안에 들어와 있는데 아직 줄에 서지 못한 요소(관찰 알림이 늦게 오는 경우)를 함께 세움 */
function gather(){
  var h=vh()*0.92,w=root.clientWidth,add=[],i,e,r;
  for(i=0;i<pend.length;i++){e=pend[i];if(e.__qv!==2)continue;
    r=e.getBoundingClientRect();
    if(r.top<h&&r.bottom>0&&r.left<w&&r.right>0&&(r.width||r.height)){io.unobserve(e);add.push(e);}}
  return add;
}
function pace(){step=Math.min(step,Math.max(MINGAP,Math.min(BASE,BUDGET/(Q.length||1))));}
function enqueue(list){
  push(list);pace();
  if(hold){if(!holdT)holdT=setTimeout(release,HOLD);return;}
  if(!timer)timer=setTimeout(tick,Math.max(WINDOW,busyUntil-Date.now()));
}
/* 페이지를 다 읽었거나 충분히 기다렸으면 등장 시작 */
function release(){
  if(!hold)return;hold=false;clearTimeout(holdT);
  if(!timer)timer=setTimeout(tick,WINDOW);
}
function tick(){guard(function(){
  timer=0;
  push(gather());
  if(!Q.length)return;
  order();pace();
  var h=vh(),sy=W.pageYOffset||0;
  while(Q.length){
    var e=Q.shift();
    if(!e.isConnected){rm(pend,e);continue;}
    if(e.__qb<0||(!e.__qh&&!e.__qw)){show(e,1);continue;}   /* 이미 위로 지나갔거나 숨겨진 요소 : 기다리지 않고 바로 */
    if(e.__qy-sy>h){e.__qv=2;io.observe(e);continue;}       /* 다시 화면 아래로 내려간 요소 : 다음에 들어올 때 */
    show(e);break;
  }
  if(Q.length)timer=setTimeout(tick,step);
  else{busyUntil=Date.now()+step;step=BASE;}
});}
/* 화면에 걸친, 아직 덜 받아진 이미지(화면 밖 슬라이드 · 숨겨 둔 이미지는 기다리지 않음) */
function slow(e){
  var l=e.tagName==='IMG'?[e]:e.querySelectorAll('img'),o=[],h=vh(),w=root.clientWidth,i,im,r;
  for(i=0;i<l.length&&i<40;i++){im=l[i];
    if(im.complete||!(im.currentSrc||im.src)||!im.getClientRects().length)continue;
    r=im.getBoundingClientRect();
    if(r.bottom<0||r.top>h||r.right<0||r.left>w)continue;
    o.push(im);}
  return o;
}
function go(e){
  if(e.__qt==='T'){e.classList.add('qv-t0');void e.offsetWidth;e.classList.add('qv-tin');e.classList.remove('qv-p','qv-t0');}
  else{e.classList.add('qv-fin');e.classList.remove('qv-p');}
  setTimeout(function(){e.classList.remove('qv-tin','qv-fin');},DUR+80);
}
/* 차례가 된 요소를 순서대로 내보냄 : 앞 요소가 이미지를 기다리는 동안 뒤 요소가 먼저 나타나지 않게 */
function drain(){guard(function(){
  clearTimeout(drainT);drainT=0;
  while(P.length&&P[0].__qg){
    var w=nextGo-Date.now();
    if(w>4){drainT=setTimeout(drain,w);return;}
    go(P.shift());nextGo=Date.now()+Math.max(MINGAP,Math.round(step*0.6));
  }
});}
function show(e,now){
  rm(pend,e);e.__qv=5;
  if(now){go(e);return;}
  /* 이미지가 덜 받아졌으면 받아진 뒤에 페이드(빈 칸만 먼저 나타나지 않게). 오래 걸리면 그냥 진행 */
  var l=e.__qt==='T'?[]:slow(e),left=l.length;
  function ok(){if(e.__qg)return;e.__qg=1;drain();}
  function one(){if(--left<=0)ok();}
  if(left){l.forEach(function(im){im.addEventListener('load',one,{once:true});im.addEventListener('error',one,{once:true});});setTimeout(ok,IMGWAIT);}
  else e.__qg=1;
  P.push(e);drain();
}
function onIO(es){guard(function(){
  var add=[];
  for(var i=0;i<es.length;i++){var en=es[i],e=en.target;if(!en.isIntersecting||e.__qv!==2)continue;io.unobserve(e);add.push(e);}
  if(add.length)enqueue(add);
});}
/* 페이지 맨 아래에 닿았는데 아직 남은 요소(화면 아래 8% 안쪽에 걸려 못 들어온 것)를 마저 보여 줌 */
function bottom(){guard(function(){
  if(!pend.length)return;
  var h=vh();
  if((W.pageYOffset||0)+h<(root.scrollHeight||0)-4)return;
  var add=[];
  pend.forEach(function(e){if(e.__qv!==2)return;var r=e.getBoundingClientRect();if(r.top<h&&(r.width||r.height)){io.unobserve(e);add.push(e);}});
  if(add.length)enqueue(add);
});}
function finish(){guard(function(){
  parsed=true;
  if(mo){mo.disconnect();mo=null;}
  var l=d.querySelectorAll(WSEL),i;for(i=0;i<l.length;i++)track(l[i]);
  flush();
  mo=new MutationObserver(function(r){guard(function(){dyn(r);});});
  mo.observe(d.body,{childList:true,subtree:true});
  release();
  bottom();
});}
function start(){
  addCss(d.head||root);
  root.classList.add('qv-on');
  io=new IntersectionObserver(onIO,{rootMargin:'0px 0px -8% 0px',threshold:0.05});
  if(d.readyState==='loading'){
    mo=new MutationObserver(function(r){guard(function(){onParse(r);});});
    mo.observe(root,{childList:true,subtree:true});
    if(LATE){var l=d.querySelectorAll(WSEL);for(var i=0;i<l.length;i++)track(l[i]);flush();}
    d.addEventListener('DOMContentLoaded',finish);
  }else finish();
  W.addEventListener('scroll',bottom,{passive:true});
  W.addEventListener('load',function(){LATE=false;bottom();});
}
/* 시작 단계에서 문제가 생겨도 아래 공통 동작(아코디언 · 탭)은 그대로 실행되도록 감쌈 */
if(!OFF)guard(start);

/* ---------- B. 코드 위젯 공통 동작 ---------- */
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
    reveal(w);common(w);});}
window.qmSiteInit=init;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.addEventListener('load',init);
})();

/* 퀸메이커 SEO·AEO·GEO 구조화 데이터 (JSON-LD)
   - 전역(Organization·WebSite)은 아임웹 Header Code에 정적으로 들어 있다.
   - 이 파일은 페이지마다 다른 것만 만든다: WebPage + BreadcrumbList, 과정(Course), 서비스, 원데이 목록(ItemList), FAQPage.
   - 스토어 상품은 아임웹이 상품 상세에 Product·BreadcrumbList를 이미 넣으므로 건드리지 않는다.
   - 화면을 바꾸지 않는다. 값은 화면에 보이는 문구·가격과 같게 유지한다. */
(function(){
  if(window.__qmSeo) return; window.__qmSeo=1;
  var SITE='https://queenmaker.kr', ORG=SITE+'/#organization', WEB=SITE+'/#website', UPDATED='2026-12-30';
  var path=location.pathname.replace(/\/+$/,'')||'/';
  if(path==='/index') path='/';

  var PAGES={
    '/':               {name:'홈', type:'WebPage'},
    '/about':          {name:'브랜드 소개', group:'브랜드', type:'AboutPage'},
    '/class':          {name:'원데이 클래스', group:'클래스', type:'CollectionPage'},
    '/class-oneday':   {name:'원데이 · 무료 클래스', group:'클래스', type:'WebPage'},
    '/class-basic':    {name:'창작 기본과정', group:'클래스', type:'WebPage'},
    '/class-rivet':    {name:'리벳 티아라 창작과정', group:'클래스', type:'WebPage'},
    '/maison':         {name:'메종아르벨 입점 프로그램', group:'메종아르벨', type:'WebPage'},
    '/store-kit':      {name:'강의 재료 키트', group:'Store', type:'CollectionPage'},
    '/store-basic':    {name:'기본 재료', group:'Store', type:'CollectionPage'},
    '/store-materials':{name:'전문가 재료', group:'Store', type:'CollectionPage'},
    '/contact':        {name:'1:1 상담', group:'고객센터', type:'ContactPage'},
    '/faq':            {name:'자주 묻는 질문', group:'고객센터', type:'FAQPage'},
    '/notice':         {name:'공지사항', group:'고객센터', type:'CollectionPage'}
  };
  var pg=PAGES[path];
  if(!pg) return;                       // 상품 상세·게시글 등은 아임웹 기본 스키마 사용
  var url=SITE+(path==='/'?'/':path);

  function meta(n){ var m=document.querySelector('meta[name="'+n+'"]'); return m?m.getAttribute('content')||'':''; }
  function put(id,obj){
    var s=document.getElementById(id);
    if(!s){ s=document.createElement('script'); s.type='application/ld+json'; s.id=id; (document.head||document.documentElement).appendChild(s); }
    s.textContent=JSON.stringify(obj);
  }
  function clean(t){ return (t||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim(); }

  /* 1) 페이지 + 이동 경로 */
  var crumbs=[{'@type':'ListItem',position:1,name:'홈',item:SITE+'/'}];
  if(path!=='/') crumbs.push({'@type':'ListItem',position:2,name:pg.name,item:url});
  var graph=[
    {'@type':pg.type==='FAQPage'?'WebPage':pg.type,'@id':url+'#webpage',url:url,name:clean(document.title)||pg.name,
     description:meta('description')||undefined,inLanguage:'ko-KR',isPartOf:{'@id':WEB},about:{'@id':ORG},publisher:{'@id':ORG},
     dateModified:UPDATED,breadcrumb:{'@id':url+'#breadcrumb'}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:crumbs}
  ];

  /* 2) 과정 · 서비스 (화면에 보이는 가격·구성과 같은 값) */
  function course(o){
    var c={'@type':'Course','@id':url+'#course',name:o.name,description:o.desc,url:url,inLanguage:'ko',
      provider:{'@id':ORG},
      offers:{'@type':'Offer',price:o.price,priceCurrency:'KRW',category:o.price>0?'Paid':'Free',availability:'https://schema.org/InStock',url:url},
      hasCourseInstance:{'@type':'CourseInstance',courseMode:'Online',courseWorkload:o.work}};
    if(o.teaches) c.teaches=o.teaches;
    return c;
  }
  if(path==='/class-basic') graph.push(course({name:'창작 기본과정',price:820000,work:'PT44H56M',
    desc:'와이어 기본부터 시작하는 웨딩 액세서리 온라인 과정. VOD 68강(44시간 56분), 수강 기간 365일, 헤어핀부터 티아라·브로치·한복 장신구까지 12개 모듈. 수강 기간 동안 분기별 오프라인 피드백데이 무료, 기준을 통과한 작품은 메종아르벨 입점.',
    teaches:'와이어 웨딩 액세서리(티아라·헤어콤·헤어피스·브로치) 디자인과 제작'}));
  if(path==='/class-rivet') graph.push(course({name:'리벳 티아라 창작과정',price:568000,work:'PT7H',
    desc:'4mm 리벳으로 프레임을 단단하게 연결하는 온라인 과정. VOD 17개(약 7시간)와 보너스 5가지. 와이어 제작 경험이 있는 분을 위한 응용 과정.',
    teaches:'리벳을 이용한 티아라 프레임 제작'}));
  if(path==='/class-oneday') graph.push(course({name:'무료 체험 클래스) 별꽃 헤어피스',price:0,work:'PT1H33M',
    desc:'별꽃 헤어피스를 만들며 와이어 공예를 체험하는 무료 온라인 클래스. 동영상 9개(총 1시간 33분), 상시 신청·수강 기간 무제한. 재료는 따로 구매.'}));
  if(path==='/class'){
    graph.push({'@type':'ItemList','@id':url+'#list',name:'원데이 클래스',itemListElement:[
      {n:'본식 티아라',p:50000,d:'내 본식에 쓰거나, 친구 결혼 선물로 만들어요'},
      {n:'미니티아라',p:10000,d:'와이어 공예가 처음이라면 가볍게 이것부터'},
      {n:'혼주 헤어콤',p:10000,d:'상견례나 본식 날, 양가 어머님께 드리는 선물'}
    ].map(function(x,i){ return {'@type':'ListItem',position:i+1,item:{'@type':'Course',name:x.n+' 원데이 클래스',description:x.d,provider:{'@id':ORG},
      offers:{'@type':'Offer',price:x.p,priceCurrency:'KRW',category:'Paid'}}}; })});
  }
  if(path==='/maison') graph.push({'@type':'Service','@id':url+'#service',name:'메종아르벨 입점 프로그램',serviceType:'웨딩 액세서리 편집숍 입점',
    provider:{'@id':ORG},areaServed:'KR',url:url,
    description:'퀸메이커가 직접 운영하는 웨딩 액세서리 편집숍 메종아르벨. 창작 기본과정 수료 후 기준을 통과한 수강생 작품이 각자 브랜드 이름으로 입점합니다.'});
  put('qm-ld-page',{'@context':'https://schema.org','@graph':graph});

  /* 3) FAQ: 화면의 질문 목록(게시판 연동)과 같은 글을 읽어 FAQPage를 만든다 */
  function faq(){
    var nodes=[].slice.call(document.querySelectorAll('.acc-item[data-href], .qm-faq:not(.qm-cur) li[data-href]'));
    if(!nodes.length) return inline();
    var list=nodes.map(function(li){
      var q=li.querySelector('.acc-q, .q > span, .q');
      return {q:clean(q?q.textContent:'').replace(/^Q\.?\s*/,''),href:li.getAttribute('data-href')};
    }).filter(function(x){ return x.q&&x.href; }).slice(0,30);
    if(!list.length) return false;
    Promise.all(list.map(function(x){
      return fetch(x.href,{credentials:'same-origin'}).then(function(r){return r.text();}).then(function(h){
        var d=new DOMParser().parseFromString(h,'text/html'), b=d.querySelector('.board_txt_area');
        b=b&&(b.querySelector('[class*="_comment_body"]')||b);
        return b?clean(b.textContent):'';
      }).catch(function(){return '';});
    })).then(function(ans){
      var main=[];
      list.forEach(function(x,i){ if(ans[i]) main.push({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:ans[i]}}); });
      if(main.length) put('qm-ld-faq',{'@context':'https://schema.org','@type':'FAQPage','@id':url+'#faq',url:url,inLanguage:'ko-KR',mainEntity:main});
    });
    return true;
  }

  /* 게시판 연결이 없을 때: 화면에 보이는 질문·답변(.q/.a)을 그대로 쓴다. 게시판 렌더 대기를 위해 6초 뒤부터 */
  function inline(){
    if(tries<6) return false;
    var main=[].slice.call(document.querySelectorAll('.qm-faq:not(.qm-cur) li')).map(function(li){
      var q=li.querySelector('.q > span, .q'), a=li.querySelector('.a');
      if(!q||!a) return null;
      var raw=clean(q.textContent); if(!/^Q[.\s]|[?？]$/.test(raw)) return null;   // 질문 형식만(정보 아코디언 제외)
      var tmp=document.createElement('div'); tmp.innerHTML=a.innerHTML.replace(/<br\s*\/?>/gi,' ');
      var qt=raw.replace(/^Q\.?\s*/,''), at=clean(tmp.textContent).replace(/^A\.?\s*/,'');
      return qt&&at?{'@type':'Question',name:qt,acceptedAnswer:{'@type':'Answer',text:at}}:null;
    }).filter(Boolean).slice(0,30);
    if(!main.length) return false;
    put('qm-ld-faq',{'@context':'https://schema.org','@type':'FAQPage','@id':url+'#faq',url:url,inLanguage:'ko-KR',mainEntity:main});
    return true;
  }

  var tries=0;
  function later(){
    var done=faq();
    if(!done && ++tries<12) setTimeout(later,1000);
  }
  if(document.readyState==='complete') setTimeout(later,600);
  else window.addEventListener('load',function(){ setTimeout(later,600); });
})();

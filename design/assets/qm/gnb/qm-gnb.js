
(function(){
  var hd=document.getElementById('qm_hd'),btn=document.getElementById('qm_burger'),menu=document.getElementById('qm_gnb_menu');
  if(!hd||!btn||!menu)return;
  var dark=hd.getAttribute('data-hero')==='dark';
  var hero=document.querySelector('.main_cont01, .sub_top_view_bg, .qm-chero');
  function sync(){
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    var lim=hero?hero.getBoundingClientRect().bottom+y-hd.offsetHeight:0;
    var past=y>=lim;
    hd.classList.toggle('is-theme-light',dark&&!past);
    hd.classList.toggle('is-fade',dark?past:y>10);
  }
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
    try{o?lenis.stop():lenis.start();}catch(e){}
    document.documentElement.style.overflow=o?'hidden':'';
  }
  btn.addEventListener('click',function(){setMenu(!menu.classList.contains('is-open'));});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('is-open'))setMenu(false);});
  var cols=menu.querySelectorAll('.gnb-menu-col');
  Array.prototype.forEach.call(cols,function(c){c.addEventListener('click',function(){
    Array.prototype.forEach.call(cols,function(x){x.classList.remove('on');});c.classList.add('on');});});
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',sync);
  sync();
})();

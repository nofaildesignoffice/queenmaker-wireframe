(function(){
  function vis(v){ return !!(v.offsetWidth || v.offsetHeight || v.getClientRects().length) && getComputedStyle(v).display !== 'none'; }
  function start(v){
    if(!v.dataset.qmReady){ v.preload = 'auto'; v.dataset.qmReady = '1'; try{ v.load(); }catch(e){} }
    var p = v.play(); if(p && p.catch) p.catch(function(){});
  }
  function init(){
    var vs = [].slice.call(document.querySelectorAll('video[data-qm-lazy]'));
    if(!('IntersectionObserver' in window)){ vs.forEach(start); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if(e.isIntersecting && vis(v)) start(v); else if(!v.paused) v.pause();
      });
    }, {rootMargin: '300px 0px'});
    vs.forEach(function(v){ io.observe(v); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

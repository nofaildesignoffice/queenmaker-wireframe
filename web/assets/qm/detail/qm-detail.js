(function(){
  function init(){
    var els = document.querySelectorAll('.qm-detail .reveal-up');
    if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('active'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('active'); io.unobserve(e.target); } });
    }, {threshold: 0.3});
    els.forEach(function(e){ io.observe(e); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

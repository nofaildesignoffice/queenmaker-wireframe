(function(){
  /* Forward scroll.js 가 #main_cont04_video.play()/pause() 를 부르므로 영상 없이 빈 동작만 둔다 */
  var dv = document.getElementById('main_cont04_video');
  if(dv && dv.tagName !== 'VIDEO'){ dv.play = function(){ return Promise.resolve(); }; dv.pause = function(){}; }
  function init(){
    var els = document.querySelectorAll('.qm-persp .reveal-up');
    if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('active'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('active'); io.unobserve(e.target); } });
    }, {threshold: 0.3});
    els.forEach(function(e){ io.observe(e); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

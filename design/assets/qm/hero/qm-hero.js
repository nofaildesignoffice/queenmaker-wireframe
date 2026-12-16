(function(){
  function init(){
    var sw = (typeof main_top_slider !== 'undefined') ? main_top_slider : null;
    var root = document.getElementById('startContent');
    if(!sw || !sw.params || !root) return;
    var cur = root.querySelector('.qm-hero-cur'), fill = root.querySelector('.qm-hero-bar i');
    var D = sw.params.autoplay.delay, S = sw.params.speed, CLICK = 1200, last = S;
    sw.params.allowTouchMove = true; sw.allowTouchMove = true;
    function run(ms){
      fill.style.transition = 'none'; fill.style.width = '0%'; void fill.offsetWidth;
      fill.style.transition = 'width ' + ms + 'ms linear'; fill.style.width = '100%';
    }
    function upd(){ cur.textContent = ('0' + (sw.realIndex + 1)).slice(-2); }
    sw.on('slideChange', function(){ upd(); run(last + D); last = S; });
    function go(dir){
      if(sw.animating) return;
      last = CLICK;
      if(sw.autoplay) sw.autoplay.stop();
      dir < 0 ? sw.slidePrev(CLICK) : sw.slideNext(CLICK);
      if(sw.autoplay) sw.autoplay.start();
    }
    root.querySelector('.qm-hero-prev').addEventListener('click', function(){ go(-1); });
    root.querySelector('.qm-hero-next').addEventListener('click', function(){ go(1); });
    upd(); run(D);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

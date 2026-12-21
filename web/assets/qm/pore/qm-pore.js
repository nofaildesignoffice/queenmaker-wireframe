(function(){
  function init(){
    var $ = window.jQuery;
    if($ && $.fn.slick && $('.qm-pore:not(.qm-pin) .step-slider').length){
      $('.qm-pore:not(.qm-pin) .step-slider').slick({
        slidesToShow: 1, slidesToScroll: 1, infinite: false, arrows: false, dots: false, variableWidth: true,
        responsive: [{ breakpoint: 1024, settings: { slidesToShow: 1, slidesToScroll: 1, centerMode: true, variableWidth: false, dots: true } }]
      });
      var $sl = $('.qm-pore:not(.qm-pin) .step-slider');
      $sl.on('mousemove', '.item', function(){
        var on = window.innerWidth > 1024 && this.getBoundingClientRect().right > window.innerWidth - 1;
        this.classList.toggle('qm-nx', on);
      }).on('mouseleave', '.item', function(){ this.classList.remove('qm-nx'); })
        .on('click', '.item.qm-nx', function(){ $sl.slick('slickNext'); });
      /* 다음 카드 위 커서 : 핑크 원 + DRAG + 오른쪽→왼쪽으로 차례로 반짝이는 점 3개 */
      if(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches){
        var cur = document.createElement('div'); cur.className = 'qm-drag-cur'; cur.setAttribute('aria-hidden', 'true');
        cur.innerHTML = '<span class="lbl">DRAG</span><span class="dots"><i></i><i></i><i></i></span>';
        document.body.appendChild(cur);
        document.addEventListener('mousemove', function(e){
          cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px';
          cur.classList.toggle('on', !!(e.target.closest && e.target.closest('.qm-pore .step-slider .item.qm-nx')));
        }, {passive: true});
        document.addEventListener('mouseleave', function(){ cur.classList.remove('on'); });
        $sl.on('afterChange', function(){ cur.classList.remove('on'); });
      }
      $sl.on('afterChange', function(){ $sl.find('.item.qm-nx').removeClass('qm-nx'); });
    }
    /* 고정 + 스크롤에 따라 카드가 왼쪽으로 넘어감 (.qm-pin) */
    document.querySelectorAll('.qm-pin-wrap').forEach(function(wrap){
      var sec = wrap.querySelector('.qm-pore'), box = sec.querySelector('.inner-btm'), tr = sec.querySelector('.step-slider'), dist = 0;
      function size(){ tr.style.transform = ''; dist = Math.max(0, tr.scrollWidth - box.clientWidth); wrap.style.height = (sec.offsetHeight + dist) + 'px'; move(); }
      function move(){ var p = dist ? Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / dist)) : 0; tr.style.transform = 'translate3d(' + (-p * dist) + 'px,0,0)'; }
      window.addEventListener('scroll', move, {passive: true}); window.addEventListener('resize', size);
      window.addEventListener('load', size); size();
    });
    var els = document.querySelectorAll('.qm-pore.reveal-up');
    if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('active'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('active'); io.unobserve(e.target); } });
    }, {threshold: 0.3});
    els.forEach(function(e){ io.observe(e); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

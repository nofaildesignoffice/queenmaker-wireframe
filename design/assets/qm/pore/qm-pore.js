(function(){
  function init(){
    var $ = window.jQuery;
    if($ && $.fn.slick && $('.qm-pore .step-slider').length){
      $('.qm-pore .step-slider').slick({
        slidesToShow: 2.3, slidesToScroll: 1, infinite: false, arrows: false, dots: false, variableWidth: true,
        responsive: [{ breakpoint: 1024, settings: { slidesToShow: 1, slidesToScroll: 1, centerMode: true, variableWidth: false, dots: true } }]
      });
      var $sl = $('.qm-pore .step-slider');
      $sl.on('mousemove', '.item', function(){
        var on = window.innerWidth > 1024 && this.getBoundingClientRect().right > window.innerWidth - 1;
        this.classList.toggle('qm-nx', on);
      }).on('mouseleave', '.item', function(){ this.classList.remove('qm-nx'); })
        .on('click', '.item.qm-nx', function(){ $sl.slick('slickNext'); });
      $sl.on('afterChange', function(){ $sl.find('.item.qm-nx').removeClass('qm-nx'); });
    }
    var els = document.querySelectorAll('.qm-pore.reveal-up');
    if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('active'); }); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('active'); io.unobserve(e.target); } });
    }, {threshold: 0.3});
    els.forEach(function(e){ io.observe(e); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

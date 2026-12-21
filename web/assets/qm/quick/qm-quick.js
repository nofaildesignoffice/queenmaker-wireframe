(function(){
  var q=document.getElementById('quick');if(!q)return;
  var b=document.getElementById('q_btn'),t=q.querySelector('.top_btn');
  b&&b.addEventListener('click',function(){q.classList.toggle('open');});
  t&&t.addEventListener('click',function(){window.scrollTo({top:0,left:0,behavior:'smooth'});});
  function f(){var y=window.scrollY||0;q.classList.toggle('top',y>10);q.classList.toggle('scrolled',y>120);}
  window.addEventListener('scroll',f,{passive:true});f();
})();
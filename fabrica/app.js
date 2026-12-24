(function(){
  var d=document,root=d.documentElement,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};

  /* take the spent curtain out, or iOS Safari keeps tinting its bars from it */
  var ld=$('.loader');if(ld){var gone=function(e){if(!e||e.animationName==='curtain')ld.remove()};ld.addEventListener('animationend',gone);setTimeout(gone,2600)}

  /* entrances: observer first, then a plain position check so a fast flick, an anchor jump or a reload never leaves words hidden */
  var wait=$$('.ap,.rv,.words');
  function show(e){e.classList.add('on')}
  function sweep(){
    var h=innerHeight;
    wait=wait.filter(function(e){ if(e.classList.contains('on'))return false; if(e.getBoundingClientRect().top<h*.94){show(e);return false} return true});
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting||x.boundingClientRect.top<0){show(x.target);io.unobserve(x.target)}})},{rootMargin:'0px 0px -7% 0px'});
    wait.forEach(function(e){io.observe(e)});
  }
  var st; addEventListener('scroll',function(){clearTimeout(st);st=setTimeout(sweep,120)},{passive:true});
  addEventListener('load',function(){setTimeout(sweep,300)}); addEventListener('pageshow',sweep);

  /* facts strip under the hero, for browsers without scroll timelines */
  var facts=$('.facts');
  if(!(window.CSS&&CSS.supports('animation-timeline:scroll()'))){
    var q=false,put=function(){q=false;var m=innerWidth<810,p=Math.min(1,Math.max(0,scrollY/(m?420:760)));facts.style.transform=p>=1?'none':'translateY('+(m?-250:-270)*(1-p)+'px) scale('+(.95+.05*p)+')'};
    addEventListener('scroll',function(){if(!q){q=true;requestAnimationFrame(put)}},{passive:true}); put();
  }

  /* one row open at a time; neighbours glide with transforms, the page below never moves */
  function acc(box,rowSel,after){
    var rows=$$(rowSel,box);
    function open(r){
      var was=rows.map(function(x){return x.getBoundingClientRect().top}),on=!r.classList.contains('open');
      rows.forEach(function(x){var y=x===r&&on;x.classList.toggle('open',y);x.classList.toggle('go',y);$('button',x).setAttribute('aria-expanded',y)});
      rows.forEach(function(x,i){var dy=was[i]-x.getBoundingClientRect().top;if(Math.abs(dy)>1&&x.animate)x.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:560,easing:'cubic-bezier(.22,1,.36,1)'})});
      if(on&&after)after(rows.indexOf(r));
    }
    rows.forEach(function(r){$('button',r).addEventListener('click',function(){open(r)})});
    return {open:open,rows:rows};
  }
  var bgs=$$('.sbg img'),sv=$('.acc');
  var svc=acc(sv,'.row',function(i){bgs.forEach(function(b,j){b.classList.toggle('on',i===j)})});
  var fqs=$('.fqs'); acc(fqs,'.fq');
  $$('[data-s]').forEach(function(a){a.addEventListener('click',function(){var r=svc.rows[+a.dataset.s];if(!r.classList.contains('open'))$('button',r).click()})});

  /* reserve the tallest state so opening a row causes no jump further down */
  function reserve(){
    sv.style.setProperty('--dh','0px'); sv.style.minHeight=''; fqs.style.setProperty('--fh','0px');
    var keep=svc.rows.map(function(r){return r.classList.contains('open')}),h=0;
    svc.rows.forEach(function(r){r.classList.add('open');h=Math.max(h,$('.detail',r).offsetHeight);r.classList.remove('open')});
    svc.rows.forEach(function(r,i){r.classList.toggle('open',keep[i])});
    sv.style.setProperty('--dh',Math.ceil(h)+'px');
    if(keep.indexOf(true)>-1)sv.style.minHeight=sv.offsetHeight+'px';
    var fr=$$('.fq',fqs),fk=fr.map(function(r){return r.classList.contains('open')}),m=0;
    fr.forEach(function(r){r.classList.remove('open')});
    fr.forEach(function(r){r.classList.add('open');m=Math.max(m,fqs.offsetHeight);r.classList.remove('open')});
    fr.forEach(function(r,i){r.classList.toggle('open',fk[i])}); fqs.style.setProperty('--fh',m+'px');
  }
  reserve(); if(d.fonts&&d.fonts.ready)d.fonts.ready.then(reserve);
  var w=innerWidth,rt; addEventListener('resize',function(){if(innerWidth===w)return;w=innerWidth;clearTimeout(rt);rt=setTimeout(reserve,150)});
  /* have the other rows' photos ready before anyone taps */
  if('IntersectionObserver' in window){var po=new IntersectionObserver(function(es){if(es.some(function(x){return x.isIntersecting})){po.disconnect();$$('.acc img,.sbg img').forEach(function(i){i.loading='eager';if(i.decode)i.decode().catch(function(){})})}},{rootMargin:'1400px 0px'});po.observe(sv)}

  if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(x){$('.pblur').classList.toggle('off',x.isIntersecting)})}).observe($('.fwm'));

  /* the visitor's own message, in their own messages app */
  var send=$('#send'),msg=$('.msg b');
  $$('input[name=need]').forEach(function(r){
    function set(){if(!r.checked)return;var t=r.value;if(!/^I /.test(t))t=t.charAt(0).toLowerCase()+t.slice(1);
      msg.textContent=t;send.href='sms:+18605085788?&body='+encodeURIComponent('Hi Jason, '+t+'. My town is ')}
    r.addEventListener('change',function(){set();if(msg.animate)msg.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})}); set();
  });
  addEventListener('pageshow',function(){var c=$('input[name=need]:checked');if(c)c.dispatchEvent(new Event('change'))});

  /* menu */
  var b=$('.burger'),sheet=$('#sheet');
  function menu(o){root.classList.toggle('menu',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Menu')}
  b.addEventListener('click',function(){menu(!root.classList.contains('menu'))});
  $$('a',sheet).forEach(function(a){a.addEventListener('click',function(){menu(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
  d.addEventListener('click',function(e){if(root.classList.contains('menu')&&!sheet.contains(e.target)&&!$('.nav').contains(e.target))menu(false)});
})();

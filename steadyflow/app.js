(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var vh=function(){return window.innerHeight},phone=matchMedia('(max-width:767px)');

/* entrances: the element is made visible first, the movement is laid on top, so nothing can stay hidden */
var EASE='cubic-bezier(.25,.46,.45,.94)',SPRING='cubic-bezier(.22,1,.36,1)';
var pend=$$('[data-r]');
var FROM={'':{opacity:0,transform:'translateY(20px)'},row:{opacity:0,transform:'translateX(-20px)'},fade:{opacity:0},rise:{opacity:0,transform:'translateY(150px)'},wipe:{clipPath:'inset(100% 0 0 0)'}};
var DUR={'':600,row:400,fade:900,rise:1100,wipe:1000};
function show(el,move){
  el.classList.add('in');
  if(!move||!el.animate)return;
  var k=el.dataset.r||'',to=k==='wipe'?{clipPath:'inset(0 0 0 0)'}:k==='fade'?{opacity:1}:{opacity:1,transform:'none'};
  el.animate([FROM[k],to],{duration:DUR[k],delay:(parseFloat(el.dataset.t)||0)*1000,easing:k==='rise'?SPRING:EASE,fill:'backwards'});
}
function sweep(){
  if(!pend.length)return;
  var h=vh();
  pend=pend.filter(function(el){
    var hero=el.closest('#top'),r=(el.dataset.r==='rise'?el.parentNode:el).getBoundingClientRect();
    if(!r.width&&!r.height)return true;
    if(hero){show(el,true);return false}
    if(r.bottom<0){show(el,false);return false}
    if(r.top<h*.9){show(el,true);return false}
    return true;
  });
}

/* nav gathers after 50px */
var nav=$('#nav'),pl=$('.pl'),mid=$('.links'),pr=$('.pr');
function measure(){
  if(!mid||!mid.offsetWidth)return;
  var g=12,w=nav.clientWidth,tot=pl.offsetWidth+mid.offsetWidth+pr.offsetWidth+2*g,x=(w-tot)/2;
  nav.style.setProperty('--l',(x-pl.offsetLeft)+'px');
  nav.style.setProperty('--rr',(x+tot-pr.offsetWidth-pr.offsetLeft)+'px');
  mid.dataset.g=(x+pl.offsetWidth+g-mid.offsetLeft)+'px';
}
var tint=null;
function gather(){var up=scrollY<700;if(up!==tint){tint=up;document.body.classList.toggle('up',up)}var on=scrollY>50;if(nav.classList.contains('g')!==on){nav.classList.toggle('g',on)}if(mid)mid.style.transform='translateX('+(on&&mid.dataset.g?mid.dataset.g:'0px')+')'}

/* menu */
var bg=$('#burger'),menu=$('#menu');
function setMenu(o){menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':''}
if(bg){bg.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
menu.addEventListener('click',function(e){if(e.target===menu||e.target.closest('a'))setMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)})}

/* skies drift only while on screen */
var skies=$$('.sky'),railOn=false,rail=$('#rail');
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===rail){railOn=e.isIntersecting;if(railOn)kick()}else e.target.classList.toggle('run',e.isIntersecting)})});
  skies.forEach(function(s){io.observe(s)});if(rail)io.observe(rail);
}

/* tell Jason */
var send=$('#send');
$$('#tell input').forEach(function(i){i.addEventListener('change',function(){send.href='sms:+18605085788?&body='+encodeURIComponent('Hi Jason, '+i.value+'. My town is ')})});

/* photo rail: drifts, can be dragged, and a tapped service brings its photo to the middle */
var kick=function(){};
if(rail)(function(){
  var track=$('#track'),set=$$('.card',track),n=set.length,svc=$$('#svc>div'),W=0,mids=[],x=0,v=0,raf=0,last=0,cur=0,go=null,hold=0,drag=null,hover=false;
  for(var c=0;c<2;c++)set.forEach(function(k){track.appendChild(k.cloneNode(true))});
  function size(){
    var a=$$('.card',track);W=a[n].offsetLeft-a[0].offsetLeft;
    mids=set.map(function(k){return k.offsetLeft+k.firstElementChild.offsetWidth/2});
  }
  function home(i){return rail.clientWidth/2-mids[i]}
  function wrap(p){p=p%W;if(p>0)p-=W;return p}
  function paint(){track.style.transform='translate('+(Math.round(wrap(x)*100)/100)+'px,0)'}
  function mark(i){if(i===cur)return;svc[cur].classList.remove('on');cur=i;svc[i].classList.add('on')}
  function near(){var best=0,bd=1e9;for(var i=0;i<n;i++){var d=(x-home(i))%W;if(d<0)d+=W;d=Math.min(d,W-d);if(d<bd){bd=d;best=i}}return best}
  function tick(t){
    raf=0;var dt=Math.min(50,t-(last||t));last=t;
    if(go){var p=Math.min(1,(t-go.t)/go.d),e=1-Math.pow(1-p,4);x=go.a+(go.b-go.a)*e;if(p>=1){go=null;hold=t+7000}}
    else if(!drag){
      if(Math.abs(v)>.02){x+=v*dt;v*=Math.pow(.995,dt);hold=t+1500}
      else if(t>hold&&!hover)x-=(phone.matches?.03:.04)*dt;
      mark(near());
    }else mark(near());
    paint();
    if(railOn&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  kick=function(){if(!raf&&W){last=0;raf=requestAnimationFrame(tick)}};
  function to(i){var b=home(i),d=(b-x)%W;if(d>W/2)d-=W;if(d<-W/2)d+=W;go={a:x,b:x+d,t:performance.now(),d:900};v=0;mark(i);kick()}
  svc.forEach(function(s,i){s.firstElementChild.addEventListener('click',function(){to(i)})});
  rail.addEventListener('pointerdown',function(e){if(e.button)return;drag={x:e.clientX,o:x,l:e.clientX,t:e.timeStamp};go=null;v=0});
  addEventListener('pointermove',function(e){if(!drag)return;var d=e.clientX-drag.x;x=drag.o+d;var dt=e.timeStamp-drag.t;if(dt>0){v=v*.6+.4*(e.clientX-drag.l)/dt;drag.l=e.clientX;drag.t=e.timeStamp}},{passive:true});
  function up(e){if(!drag)return;if(e.type==='pointercancel'||e.timeStamp-drag.t>90)v=0;v=Math.max(-2,Math.min(2,v));drag=null}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  if(matchMedia('(hover:hover)').matches){rail.addEventListener('mouseenter',function(){hover=true});rail.addEventListener('mouseleave',function(){hover=false})}
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&railOn)kick()});
  size();x=home(0);paint();
  addEventListener('resize',function(){var i=cur;size();if(!raf){x=home(i);paint()}});
  addEventListener('load',size);
})();

/* basement: phones pin the scene and each stage wipes over the last, one at a time */
var base=$('#basement'),bs=$$('.b'),caps=$$('#caps li'),at=0,busy=0,tm=0;
function stageTo(){
  if(!base)return;
  if(!phone.matches)return;
  var r=base.getBoundingClientRect(),p=-r.top/(r.height-vh()),want=p<.24?0:p<.6?1:2,now=performance.now();
  if(want===at)return;
  if(now<busy){clearTimeout(tm);tm=setTimeout(stageTo,busy-now+10);return}
  var far=r.bottom<0||r.top>vh();
  at=far?want:at+(want>at?1:-1);busy=far?0:now+750;
  bs.forEach(function(b,i){b.classList.toggle('up',i<=at)});caps.forEach(function(c,i){c.classList.toggle('on',i===at)});
  if(at!==want){clearTimeout(tm);tm=setTimeout(stageTo,760)}
}
/* wider screens show the three side by side; they open left to right when reached */
var trip=false;
function triptych(){
  if(trip||!base||phone.matches)return;
  var r=base.getBoundingClientRect();
  if(r.top>vh()*.55)return;
  trip=true;if(r.bottom<0)return;
  bs.forEach(function(b,i){if(i&&b.animate)b.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:1000,delay:i*450-300,easing:'cubic-bezier(.5,0,.15,1)',fill:'backwards'})});
  caps.forEach(function(c,i){if(i&&c.animate)c.animate([{opacity:0},{opacity:1}],{duration:600,delay:i*450-100,fill:'backwards'})});
}

/* reviews */
var qs=$$('#quotes figure'),ns=$$('#names button'),q=0;
function pick(i){i=(i+qs.length)%qs.length;if(i===q)return;qs[q].classList.remove('on');ns[q].setAttribute('aria-pressed','false');q=i;qs[q].classList.add('on');ns[q].setAttribute('aria-pressed','true')}
ns.forEach(function(b,i){b.addEventListener('click',function(){pick(i)})});
var qb=$('#quotes');
if(qb){var sx=null,sy=0;qb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
qb.addEventListener('touchend',function(e){if(sx===null)return;var t=e.changedTouches[0],d=t.clientX-sx;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(t.clientY-sy)*1.4)pick(q+(d<0?1:-1));sx=null},{passive:true})}

/* questions: answer fades in, no height animation */
$$('.faq details').forEach(function(d){d.addEventListener('toggle',function(){var p=$('p',d);if(d.open&&p.animate&&d.dataset.t)p.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:350,easing:EASE});d.dataset.t=1})});

/* photos fetched well before they are needed */
$$('img[loading=lazy]').forEach(function(i){if(!('IntersectionObserver' in window)){i.loading='eager'}});
function warm(){var y=vh()*2.5;$$('img[loading=lazy]').forEach(function(i){if(i.closest('section').getBoundingClientRect().top<y)i.loading='eager'})}

var q2=false;
function onScroll(){if(q2)return;q2=true;requestAnimationFrame(function(){q2=false;gather();sweep();stageTo();triptych();warm()})}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',function(){measure();onScroll()});
addEventListener('load',function(){measure();onScroll()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();gather()});
setInterval(function(){sweep();stageTo();triptych()},700);
measure();gather();sweep();stageTo();triptych();warm();
})();

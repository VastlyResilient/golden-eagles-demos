(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var phone=matchMedia('(max-width:767px)'),lerp=function(a,b,t){return a+(b-a)*t},cl=function(x){return x<0?0:x>1?1:x};
var seg=function(t,a,b){return cl((t-a)/(b-a))},io=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},out=function(x){return 1-Math.pow(1-x,3)},sm=function(x){return x*x*(3-2*x)};
var r2=function(x){return Math.round(x*100)/100};
var last=new WeakMap();
function set(el,k,v){var m=last.get(el);if(!m){m={};last.set(el,m)}if(m[k]===v)return;m[k]=v;el.style[k]=v}
function cls(el,c,on){if(el.classList.contains(c)!==on)el.classList.toggle(c,on)}

/* scenes follow a paced copy of the scroll: free native scrolling, but a flick never throws a scene past the eye */
var V=1.25,A=4,D=4.5,T=.8,TS=.028;
function jump(m,p){m.pp=m.s1=m.s2=p;m.pv=0;return p}
function pace(m,p,dt){
  if(m.pp===undefined)return jump(m,p);
  var d=p-m.pp,ad=Math.abs(d),dir=d<0?-1:1;
  if(ad<.0004){m.pp=p;m.pv=0}else{
    var v=(m.pv||0)*dir,top=Math.max(V,ad/T),vt=Math.min(top,Math.sqrt(2*D*ad));
    v=v<0?v+2*D*dt:v+A*dt*(top/V);if(v>vt)v=vt;var st=v*dt;
    if(st>=ad){m.pp=p;m.pv=0}else{m.pv=v*dir;m.pp+=dir*st}
  }
  var k=1-Math.exp(-dt/TS);m.s1+=(m.pp-m.s1)*k;m.s2+=(m.s1-m.s2)*k;
  if(m.pp===p&&Math.abs(m.s2-p)<.0005){m.s1=m.s2=p;return p}
  return m.s2;
}

/* the opening: cold sky, his basement opens behind him, the phone comes up, then the room becomes the first service */
var s1=$('#s1'),room=$('.room'),rp=$('.room picture'),dim=$('.dim'),paper=$('.paper'),edge=$('.edge'),vps=$$('.vp'),word=$('.word'),jas=$('.jason',s1),copy=$('.copy',s1),proof=$('.proof'),tel=$('#tell'),lis=$$('#svl li'),ds=$$('#svd p'),cur=0,svc=$('.svc'),headY=150;
var W=0,H=0,N=9;
var S0=2.4,SG=.58;
var timed=[];
function clock(sec,draw){var c={v:0,g:0,d:sec,f:draw};timed.push(c);return c}
function run(dt){var b=false;timed.forEach(function(c){if(c.v===c.g)return;c.v=c.v<c.g?Math.min(c.g,c.v+dt/c.d):Math.max(c.g,c.v-dt/c.d);c.f(c.v);if(c.v!==c.g)b=true});return b}
var slats=vps.map(function(v,n){return clock(.78,function(p){
  set(v,'visibility',p<=0?'hidden':'visible');set(v,'clipPath',louver(p));set(v.firstChild,'transform','scale('+(Math.round(lerp(1.12,1,sm(p))*1000)/1000)+')')})});
function louver(p){
  if(p>=1)return 'none';var a=[],h=100/N;
  for(var k=0;k<N;k++){var f=sm(cl(p*1.55-(k/N)*.55)),y=k*h;a.push('0 '+r2(y)+'%','100% '+r2(y)+'%','100% '+r2(y+h*f+(f>=1?.2:0))+'%','0 '+r2(y+h*f+(f>=1?.2:0))+'%')}
  return 'polygon('+a.join(',')+')';
}
var veils=$$('.veil');
function veil(i,o){set(veils[i],'visibility',o>0?'visible':'hidden');set(veils[i],'opacity',r2(o*.22))}
function scene1(t){veil(0,seg(t,5.55,6.45));
  var ph=phone.matches,c=sm(seg(t,.04,.42)),o=io(seg(t,.08,.78)),x=io(seg(t,1.4,1.94)),k=io(seg(t,1.52,2.2)),dv=out(seg(t,.62,1.16));
  set(copy,'opacity',r2(1-seg(t,.1,.4)));set(copy,'transform','translateY('+r2(-c*H*.16)+'px)');set(copy,'visibility',t>.41?'hidden':'visible');
  /* room: a rounded window that rises and opens to the whole screen, then narrows to the photo side */
  var top=lerp(100,0,o),sd=lerp(10,0,o),rd=lerp(46,0,seg(o,.7,1));
  set(room,'visibility',t<.08||(slats[0].v>=1&&slats[0].g>=1)?'hidden':'visible');
  set(room,'clipPath','inset('+r2(top)+'% '+r2(sd)+'% 0% '+r2(sd)+'% round '+r2(rd)+'px)');
  var z=lerp(1.14,1,o),tx=-(z-1)*W/2,ty=-(z-1)*H/2;
  if(k>0){if(ph){var vh=vps[0].parentNode.offsetHeight;ty=k*(vh*.56-H*.68)}else{z=lerp(1,1.3,k);tx=k*.418*W;ty=k*-.256*H}}
  set(rp,'transform','translate('+r2(tx)+'px,'+r2(ty)+'px) scale('+(Math.round(z*10000)/10000)+')');
  set(dim,'opacity',r2(1-k));var mv=k>=1?'none':ph?'translateY('+r2((1-k)*(H-150))+'px)':'translateX('+r2(-(1-k)*W*.68)+'px)';set(edge,'transform',mv);set(svc,'transform',mv);set(edge,'visibility',k>0?'visible':'hidden');set(svc,'visibility',k>0?'visible':'hidden');set(paper,'visibility',t>1.2?'visible':'hidden');
  /* Jason stays with you from the sky into the room */
  var jx=0,jy=0;
  if(ph){jx=-o*(W-jas.offsetWidth)/2+o*2;jy=-o*(jas.offsetTop-headY)}else jy=(1-o)*.2*H;
  jx+=x*W*(ph?1.02:.44);
  set(jas,'transform','translate('+r2(jx)+'px,'+r2(jy)+'px)');set(jas,'visibility',x>=1?'hidden':'visible');
  cls(s1,'w1',t>.47);
  set(word,'opacity',t<.2?0:r2(1-seg(x,.3,.9)));set(word,'transform','translateY('+r2((1-o)*H*.1-x*H*.3)+'px)');
  set(tel,'visibility',t<.62||x>=1?'hidden':'visible');set(tel,'transform','translateY('+r2((1-dv)*H*.8-x*H*1.06)+'px)');cls(s1,'w2',t>.68);
  set(proof,'visibility',t<.9||x>=.8?'hidden':'visible');set(proof,'opacity',r2(seg(t,.95,1.2)*(1-seg(x,0,.6))));set(proof,'transform','translateY('+r2((1-seg(t,.95,1.25))*30)+'px)');
  var i=0;
  slats.forEach(function(c,n){var g=t>S0+n*SG?1:0;c.g=g;if(g)i=n+1});
  if(i!==cur){cls(lis[cur],'on',false);cls(ds[cur],'on',false);cur=i;cls(lis[i],'on',true);cls(ds[i],'on',true)}
}

/* the boiler: old one out, and heat spreads from the new one */
var s2=$('#s2'),b2=$('.b2'),b3=$('.b3'),cold=$('.cold'),warm=$('.warm'),caps=$$('#caps li'),said=$('.said');
var outB=clock(1,function(p){p=io(p);set(b2,'clipPath',p>=1?'none':'inset(0 0 '+r2(100-p*100)+'% 0)');set(b2,'visibility',p<=0?'hidden':'visible');set(cold,'opacity',r2(1-p))});
var heat=clock(1.5,function(q){var p=io(q)*.5+sm(q)*.5,n=innerWidth<1024;set(b3,'clipPath',p>=1?'none':'circle('+r2(p*132)+'% at '+(n?'30% 45%':'40% 60%')+')');set(b3,'visibility',p<=0?'hidden':'visible');set(warm,'opacity',r2(seg(p,.05,.5)*(1-.5*seg(p,.7,1))))});
function scene2(t){veil(1,seg(t,1.95,2.85));
  outB.g=t>.42?1:0;heat.g=t>1.05?1:0;
  var i=t<.42?0:t<1.05?1:2;caps.forEach(function(c,n){cls(c,'on',n===i)});cls(said,'in',t>1.32);
}

/* the call: day goes to night, one big line at a time */
var tones=$$('.tone'),beats=$$('.beat'),vn=$('.van');
var beat=0;
function scene3(t){
  set(vn,'transform','scale('+(Math.round(lerp(1.16,1,sm(seg(t,-.9,3.2)))*1000)/1000)+')');
  var i=t<-.4?-1:t<.72?0:t<1.48?1:t<2.24?2:3;
  beats.forEach(function(b,n){cls(b,'on',n===i);cls(b,'up',n<i)});beat=i<0?0:i;tones.forEach(function(e,n){cls(e,'on',n<=beat)});
}

var scenes=[{el:$('#top'),run:5.5,f:scene1},{el:$('#basement'),run:1.9,f:scene2},{el:$('#how'),run:3.25,f:scene3}];
function geo(){W=innerWidth;H=(function(){var d=document.createElement('div');d.style.cssText='position:fixed;height:100svh;width:0;visibility:hidden';document.body.appendChild(d);var h=d.offsetHeight||innerHeight;d.remove();return h})();
  scenes.forEach(function(s){s.top=s.el.getBoundingClientRect().top+scrollY});fit()}
/* the giant name fills the width it is given */
function fit(){var one=phone.matches&&H<800;cls(s1,'one',one);[word,$('.foot')].forEach(function(w){if(!w)return;var ph=phone.matches,box=w!==word?w.parentNode.clientWidth-(ph?40:60):ph?W-36:Math.min(W-80,1500);w.style.fontSize='100px';var mx=0;if(ph)$$('.wl',w).forEach(function(l){l.style.display='inline-block';mx=w===word&&one?mx+l.offsetWidth+(mx?22:0):Math.max(mx,l.offsetWidth);l.style.display=''});else{w.style.display='inline-block';w.style.width='auto';w.style.right='auto';mx=w.offsetWidth;w.style.display=w.style.width=w.style.right=''}
  var f=box/mx*100;if(w===word)f=Math.min(f,H*(ph?.128:.235));w.style.fontSize=r2(f)+'px'});headY=word.offsetTop+word.offsetHeight*(one?.98:.985)}

var raf=0,lt=0,ly=-1;
function frame(ts){
  raf=0;var dt=lt?Math.min(.05,(ts-lt)/1000):1/60,busy=false,y=scrollY;
  scenes.forEach(function(s){
    var q=(y-s.top)/H,lo=-1.05,hi=s.run+1.05,tg=Math.max(lo,Math.min(hi,q)),v;
    var on=q>lo&&q<hi;
    if(!on||Math.abs(tg-(s.pp===undefined?tg:s.pp))>2.6)v=jump(s,tg);else{v=pace(s,tg,dt);if(v!==tg)busy=true}
    if(v!==s.v){s.v=v;s.f(v)}
  });
  if(y!==ly){ly=y;gather();sweep();manual();tint(y)}
  if(run(dt))busy=true;
  lt=busy?ts:0;if(busy)raf=requestAnimationFrame(frame);
}
function go(){if(!raf)raf=requestAnimationFrame(frame)}

/* later sections: tied to the browser's own scroll timeline where it exists (no script per frame), same moves by hand elsewhere */
var man=[];
function fx(el,sub,kf,from,to,ez){if(!el||!el.animate)return;
  if('ViewTimeline' in window){try{el.animate(kf,{timeline:new ViewTimeline({subject:sub,axis:'block'}),rangeStart:'cover '+from*100+'%',rangeEnd:'cover '+to*100+'%',fill:'both',easing:ez||'linear'});return}catch(e){}}
  var a=el.animate(kf,{duration:1000,fill:'both',easing:ez||'linear'});a.pause();man.push({a:a,s:sub,f:from,t:to})}
function manual(){man.forEach(function(m){var r=m.s.getBoundingClientRect(),p=(innerHeight-r.top)/(innerHeight+r.height);m.a.currentTime=1000*seg(p,m.f,m.t)*.9999})}
function build(){var ph=phone.matches,E='cubic-bezier(.3,.1,.3,1)';
  fx($('#num'),$('#nine'),[{transform:'translateY('+(ph?60:120)+'px)'},{transform:'translateY('+(ph?-14:-30)+'px)'}],.05,.75);
  fx($('#unit'),$('#nine'),[{transform:'translateY('+(ph?190:300)+'px) scale(.62)'},{transform:'none'}],.16,.52,E);
  fx($('#panel'),$('#close'),[{clipPath:'inset(18% 9% 0% 9% round 60px)'},{clipPath:ph?'inset(0% 2px 0% 2px round 25px)':'inset(0% 6px 0% 6px round 25px)'}],.04,.42,E);
  fx($('#cbg'),$('#close'),[{transform:'scale(1.25)'},{transform:'scale(1)'}],.02,.62);
}

/* entrances: shown first, the movement laid on top, so nothing can stay hidden */
$$('.v1 .j,.v1 .slat').forEach(function(e){e.setAttribute('data-l','')});
var pend=$$('[data-r],[data-l]');
/* the bars around the page on an iPhone take the colour of the scene on screen */
var tc=$('meta[name=theme-color]'),tcv='';
function tint(y){var a=scenes[0],b=scenes[1],c=scenes[2],t=(y-a.top)/H,v;
  if(t<.5)v='#1c5aa6';else if(t<1.75)v='#fde9ca';else if(y<c.top-H*.5||(y-c.top)/H>c.run+.4)v=$('#close').getBoundingClientRect().top<H*.4&&$('#close').getBoundingClientRect().bottom>H*.5?'#f3a02a':'#f6f2ea';else v=['#a9c8ff','#ffe0ad','#f6b04a','#f6f2ea'][beat];
  if(v!==tcv){tcv=v;tc.setAttribute('content',v)}}
function sweep(){if(!pend.length)return;pend=pend.filter(function(el){var r=el.getBoundingClientRect();if(!r.width&&!r.height)return true;
  if(r.top>innerHeight*.88)return true;var d=(parseFloat(el.dataset.t)||0)*1000;
  if(el.hasAttribute('data-l')||r.bottom<0){el.classList.add('in');return false}
  el.classList.add('in');if(el.animate)el.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:800,delay:d,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});return false})}

/* nav gathers after 50px */
var nav=$('#nav'),pl=$('.pl'),mid=$('.links'),pr=$('.pr');
function measure(){if(!mid||!mid.offsetWidth)return;var g=12,w=nav.clientWidth,tot=pl.offsetWidth+mid.offsetWidth+pr.offsetWidth+2*g,x=(w-tot)/2;nav.style.setProperty('--l',(x-pl.offsetLeft)+'px');nav.style.setProperty('--rr',(x+tot-pr.offsetWidth-pr.offsetLeft)+'px');mid.dataset.g=(x+pl.offsetWidth+g-mid.offsetLeft)+'px'}
function gather(){var on=scrollY>50;cls(nav,'g',on);if(mid)set(mid,'transform','translateX('+(on&&mid.dataset.g?mid.dataset.g:'0px')+')')}
var bg=$('#burger'),menu=$('#menu');
function setMenu(o){menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':''}
bg.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
menu.addEventListener('click',function(e){if(e.target===menu||e.target.closest('a'))setMenu(false)});
addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

/* tell Jason */
var send=$('#send');$$('#tell input').forEach(function(i){i.addEventListener('change',function(){send.href='sms:+18605085788?&body='+encodeURIComponent('Hi Jason, '+i.value+'. My town is ')})});
$('#tell').addEventListener('submit',function(e){e.preventDefault()});
/* a tapped service goes to its photo */
lis.forEach(function(l,i){l.firstElementChild.addEventListener('click',function(){scrollTo({top:scenes[0].top+H*(i?S0+(i-1)*SG+.2:2.28),behavior:'smooth'})})});

/* reviews */
var qs=$$('#quotes figure'),ns=$$('#names button'),q=0;
function pick(i){i=(i+qs.length)%qs.length;if(i===q)return;qs[q].classList.remove('on');ns[q].setAttribute('aria-pressed','false');q=i;qs[q].classList.add('on');ns[q].setAttribute('aria-pressed','true')}
ns.forEach(function(b,i){b.addEventListener('click',function(){pick(i)})});
var qb=$('#quotes'),sx=null,sy=0;if(qb)qb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
if(qb)qb.addEventListener('touchend',function(e){if(sx===null)return;var t=e.changedTouches[0],d=t.clientX-sx;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(t.clientY-sy)*1.4)pick(q+(d<0?1:-1));sx=null},{passive:true});

/* photos ready about two screens early, and decoded again when coming back */
var im=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=e.target;i.loading='eager';if(i.decode)i.decode().catch(function(){})}})},{rootMargin:'2000px 0px'});
$$('main img').forEach(function(i){im.observe(i)});

addEventListener('scroll',go,{passive:true});
var rw=0;addEventListener('resize',function(){if(innerWidth!==rw||!phone.matches){rw=innerWidth;scenes.forEach(function(s){s.v=null})}geo();measure();ly=-1;go()});
function boot(){geo();measure();scenes.forEach(function(s){s.v=null});ly=-1;go()}
rw=innerWidth;boot();build();addEventListener('load',boot);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(boot);
setInterval(sweep,900);
window.__sc=scenes;
})();

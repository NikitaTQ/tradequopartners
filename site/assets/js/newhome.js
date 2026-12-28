/* the new home's first screen: night; the mark's red dot takes fire, lights the page and is left as a glass ball, which shows the four ways, round and round
   until the visitor picks one */
(function(){
  var root=document.documentElement,q=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))},tabs=all('[data-tab]'),sets=all('[data-w]'),glass=q('[data-glass-img]'),cur=0,auto=true,seen=true,tree=q('.nh-tree');
  /* nothing moves off the screen; the tree's red dot runs only in its own scene */
  function rest(){q('#start').classList.toggle('is-off',!seen);if(tree.pauseAnimations)tree[seen&&cur===1?'unpauseAnimations':'pauseAnimations']()}
  rest();if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;rest()}).observe(q('#start'));
  function pick(n){n=(n+4)%4;if(n===cur)return;var d=n>cur?1:-1;cur=n;rest();tabs.forEach(function(b,i){b.setAttribute('aria-pressed',i===n)});sets.forEach(function(e){e.classList.toggle('is-on',+e.dataset.w===n)});
    glass.animate([{transform:'none'},{transform:'rotate('+9*d+'deg) scale(.972)',offset:.4},{transform:'none'}],{duration:780,easing:'cubic-bezier(.35,.1,.25,1)'})}
  tabs.forEach(function(b,i){b.addEventListener('click',function(){auto=false;pick(i)})});
  var sat=function(v){return Math.max(0,Math.min(1,v))},ease=function(a,b,x){var u=sat((x-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
  /* the opening: night, the silver mark; the camera goes into its red dot, the dot takes fire and its light opens the day over
     the whole screen; out of the light the glass ball is left standing */
  function open(){
    if(!root.classList.contains('nh-night')||root.classList.contains('nh-on'))return;
    var fly=q('[data-fly]'),mark=q('[data-mark]'),light=q('[data-light]'),sec=q('#start').getBoundingClientRect(),b=fly.getBoundingClientRect(),R=b.width/2,st=.46*R/326,r0=st*81,tx=b.left+R,ty=b.top+R,sx=tx+317*st,sy=ty+237.5*st,F=[],K=[],W=500,D=2000,n=48;
    mark.style.width=806*st*2+'px';mark.style.left=sx-sec.left-720*st*2+'px';mark.style.top=sy-sec.top-560*st*2+'px';
    for(var i=0;i<=n;i++){var t=.36+i/n*2.06,r=r0*Math.pow(R/r0,ease(.44,2.39,t)),m=ease(.56,2.2,t),x=sx+(tx-sx)*m,y=sy+(ty-sy)*m;
      F.push({transform:'translate('+(x-tx)+'px,'+(y-ty)+'px) scale('+r/R+')'});K.push({transform:'translate('+(x-sx)+'px,'+(y-sy)+'px) scale('+r/r0/2+')',opacity:1-ease(1.0,1.75,t)})}
    /* the disc reaches the farthest corner with the 60% of it that is plain light */
    var X=tx-sec.left,Y=ty-sec.top,L=Math.hypot(Math.max(X,sec.width-X),Math.max(Y,sec.height-Y))/.6,Z=7,l=L/Z;   /* drawn small and enlarged: it is all soft, and a phone keeps no huge picture */
    light.style.cssText='width:'+2*l+'px;height:'+2*l+'px;left:'+(X-l)+'px;top:'+(Y-l)+'px';
    var S='cubic-bezier(.6,0,.35,1)',go=function(e,f,d,t,s,k){return e.animate(f,{delay:d,duration:t,easing:s||'linear',fill:k||'backwards'})};
    go(fly,F,W,D);go(mark,K,W,D).onfinish=function(){mark.remove()};
    go(q('[data-halo]'),[{opacity:.35},{opacity:1,offset:.62},{opacity:0}],0,W+D-250,'ease-in-out');
    go(q('[data-flare]'),[{opacity:0},{opacity:1,offset:.42},{opacity:1,offset:.55},{opacity:0}],W+950,1150,'ease-in-out');
    go(q('[data-ruby]'),[{opacity:1},{opacity:1,offset:.62},{opacity:0}],W+800,1000);
    var lit=go(light,[{transform:'scale(0)'},{transform:'scale('+Z+')'}],W+1180,1250,'cubic-bezier(.5,.04,.35,1)','both');
    lit.onfinish=function(){go(light,[{opacity:1},{opacity:0}],250,700,'ease','forwards').onfinish=function(){light.remove()}};
    go(q('[data-shadow]'),[{opacity:0},{opacity:1}],W+1750,700);
    go(q('[data-in]'),[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],W+2050,650,'cubic-bezier(.2,1.2,.3,1)');go(q('[data-pick]'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],W+2300,550,'cubic-bezier(.2,.8,.2,1)');
    root.classList.add('nh-on');setTimeout(function(){root.classList.remove('nh-night')},W+1520);
    setTimeout(function(){root.classList.add('nh-live')},W+2700);setTimeout(function f(){if(!auto)return;if(!document.hidden&&q('#start').getBoundingClientRect().bottom>200)pick(cur+1);setTimeout(f,4800)},W+6600)}
  function day(){root.classList.remove('nh-night');root.classList.add('nh-on','nh-live')}
  if(!root.classList.contains('nh-night')){day();auto=false;all('[data-mark],[data-light]').forEach(function(m){m.remove()})}
  else Promise.race([Promise.all([glass.decode(),q('[data-ruby]').decode(),q('.nh-ic').decode()]),new Promise(function(f){setTimeout(f,2500)})]).catch(function(){}).then(open).catch(day);
})();

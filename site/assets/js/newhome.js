/* the new home's first screen: the mark's red dot grows into the glass ball; the ball shows the four ways, round and round
   until the visitor picks one */
(function(){
  var q=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))},tabs=all('[data-tab]'),sets=all('[data-w]'),glass=q('[data-glass-img]'),cur=0,auto=true,seen=true,tree=q('.nh-tree');
  /* nothing moves off the screen; the tree's red dot runs only in its own scene */
  function rest(){q('#start').classList.toggle('is-off',!seen);if(tree.pauseAnimations)tree[seen&&cur===1?'unpauseAnimations':'pauseAnimations']()}
  rest();if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;rest()}).observe(q('#start'));
  function pick(n){n=(n+4)%4;if(n===cur)return;var d=n>cur?1:-1;cur=n;rest();tabs.forEach(function(b,i){b.setAttribute('aria-pressed',i===n)});sets.forEach(function(e){e.classList.toggle('is-on',+e.dataset.w===n)});
    glass.animate([{transform:'none'},{transform:'rotate('+9*d+'deg) scale(.972)',offset:.4},{transform:'none'}],{duration:780,easing:'cubic-bezier(.35,.1,.25,1)'})}
  tabs.forEach(function(b,i){b.addEventListener('click',function(){auto=false;pick(i)})});
  var sat=function(v){return Math.max(0,Math.min(1,v))},ease=function(a,b,x){var u=sat((x-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
  function open(){
    var fly=q('[data-fly]'),mark=q('[data-mark]'),sec=q('#start').getBoundingClientRect(),b=fly.getBoundingClientRect(),R=b.width/2,st=.46*R/326,r0=st*81,tx=b.left+R,ty=b.top+R,sx=tx+317*st,sy=ty+237.5*st,F=[],K=[],D=2100,n=48;
    mark.style.width=806*st*2+'px';mark.style.left=sx-sec.left-720*st*2+'px';mark.style.top=sy-sec.top-560*st*2+'px';
    for(var i=0;i<=n;i++){var t=.3+i/n*2.12,r=r0*Math.pow(R/r0,ease(.44,2.39,t)),m=ease(.56,2.2,t),x=sx+(tx-sx)*m,y=sy+(ty-sy)*m;
      F.push({transform:'translate('+(x-tx)+'px,'+(y-ty)+'px) scale('+r/R+')'});K.push({transform:'translate('+(x-sx)+'px,'+(y-sy)+'px) scale('+r/r0/2+')',opacity:1-ease(.96,1.69,t)})}
    var S='cubic-bezier(.6,0,.35,1)',go=function(e,f,d,t,s){return e.animate(f,{delay:d,duration:t,easing:s||'linear',fill:'backwards'})};
    go(fly,F,0,D);go(mark,K,0,D).onfinish=function(){mark.remove()};go(q('[data-ruby]'),[{opacity:1},{opacity:0}],900,1100,S);go(q('[data-shadow]'),[{opacity:0},{opacity:1}],1300,800);
    go(q('[data-in]'),[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],1900,650,'cubic-bezier(.2,1.2,.3,1)');go(q('[data-pick]'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],2150,550,'cubic-bezier(.2,.8,.2,1)');
    document.documentElement.classList.add('nh-on');setTimeout(function(){document.documentElement.classList.add('nh-live')},2500);setTimeout(function f(){if(!auto)return;if(!document.hidden&&q('#start').getBoundingClientRect().bottom>200)pick(cur+1);setTimeout(f,4800)},6400)}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('nh-on');auto=false;all('[data-mark]').forEach(function(m){m.remove()})}
  else Promise.all([glass.decode(),q('[data-ruby]').decode()].concat(q('.nh-ic').decode())).then(open,open);
})();

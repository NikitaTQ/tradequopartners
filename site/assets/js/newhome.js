/* the new home's first screen: night; the mark's red dot takes fire, lights the page and is left as a glass ball, which shows the four ways, round and round
   until the visitor picks one */
(function(){
  var root=document.documentElement,q=function(s){return document.querySelector(s)},all=function(s){return [].slice.call(document.querySelectorAll(s))},tabs=all('[data-tab]'),sets=all('[data-w]'),glass=q('[data-glass-img]'),cur=0,auto=true,seen=true;
  /* nothing moves off the screen */
  function rest(){q('#start').classList.toggle('is-off',!seen)}
  rest();if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;rest()}).observe(q('#start'));
  /* White Label: each round the brand ends on another product */
  var own=q('[data-brand]'),goods=all('[data-r]'),spot=['-22%,-14%','22%,-14%','0%,-2%'],turn=0;
  own.addEventListener('animationiteration',function(){turn++;goods.forEach(function(g,i){var r=(i+turn)%3;g.dataset.r=r;own.style.setProperty('--'+'abc'[r],spot[i])})});
  var drop=q('.nh-drop'),calm=!matchMedia('(prefers-reduced-motion: reduce)').matches,ball=q('[data-fly]'),viz=q('.nh-hero__viz');
  /* the ruby drop runs from bead to bead: straight along the row, or round the rim where the beads sit on the ball (phones) */
  function mid(e){var r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
  function flow(a,b){var c=mid(ball),R=ball.offsetWidth/2,ang=function(p){return Math.atan2(p[0]-c[0],p[1]-c[1])},rim=Math.abs(Math.hypot(b[0]-c[0],b[1]-c[1])-R)<R*.15,A=ang(a),B=ang(b),far=Math.hypot(a[0]-b[0],a[1]-b[1]),K=[];
    for(var i=0;i<=16;i++){var t=i/16,u=Math.min(1,t/.76),e=u*u*(3-2*u),s=Math.sin(Math.PI*u)*Math.min(.8,far/190),w=t>.76?.09*Math.sin(Math.PI*(t-.76)/.24):0,g=A+(B-A)*e,x=rim?c[0]+R*Math.sin(g):a[0]+(b[0]-a[0])*e,y=rim?c[1]+R*Math.cos(g):a[1]+(b[1]-a[1])*e;
      K.push({transform:'translate('+(x-b[0]).toFixed(1)+'px,'+(y-b[1]).toFixed(1)+'px) rotate('+(rim?-g:0).toFixed(3)+'rad) scale('+(1+s-w).toFixed(3)+','+(1-s*.28+w).toFixed(3)+')'})}
    K[16]={transform:'none'};drop.animate(K,620)}
  function pick(n){n=(n+4)%4;if(n===cur)return;var d=n>cur?1:-1,a=mid(drop);cur=n;tabs[n].firstElementChild.prepend(drop);if(calm)flow(a,mid(drop));tabs.forEach(function(b,i){b.setAttribute('aria-pressed',i===n)});sets.forEach(function(e){e.classList.toggle('is-on',+e.dataset.w===n)});
    glass.animate([{transform:'none'},{transform:'rotate('+9*d+'deg) scale(.972)',offset:.4},{transform:'none'}],{duration:780,easing:'cubic-bezier(.35,.1,.25,1)'})}
  tabs.forEach(function(b,i){b.addEventListener('click',function(){auto=false;pick(i)})});
  /* a round is told: on to the next way, unless the visitor has chosen one or is looking (the pointer on the picture) */
  q('.nh-caps').addEventListener('animationiteration',function(e){if(/^nhBar/.test(e.animationName)&&auto&&!(fine&&viz.matches(':hover')))pick(cur+1)});
  /* a finger turns the ball over */
  var tx,ty;ball.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
  ball.addEventListener('touchend',function(e){var x=e.changedTouches[0].clientX-tx,y=e.changedTouches[0].clientY-ty;if(Math.abs(x)>40&&Math.abs(x)>1.5*Math.abs(y)){auto=false;pick(cur+(x<0?1:-1))}},{passive:true});
  /* the ball answers the pointer: the picture inside leans after it, the light runs round the glass */
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,inn=q('[data-in]'),shine=q('[data-shine]'),mx=0,my=0,px=0,py=0,run=0;
  function lean(){px+=(mx-px)*.09;py+=(my-py)*.09;run=Math.abs(mx-px)+Math.abs(my-py)>.002?requestAnimationFrame(lean):0;
    inn.style.transform='perspective(900px) translate('+px*1.1+'%,'+py*1.1+'%) rotateY('+px*9+'deg) rotateX('+-py*9+'deg)';glass.style.rotate=shine.style.rotate=(px-py*.5)*7+'deg'}
  if(fine&&calm)q('#start').addEventListener('pointermove',function(e){if(!root.classList.contains('nh-live'))return;var b=ball.getBoundingClientRect(),f=function(v){return Math.max(-1,Math.min(1,v))};mx=f((e.clientX-b.left-b.width/2)/b.width);my=f((e.clientY-b.top-b.height/2)/b.height);run=run||requestAnimationFrame(lean)});
  q('#start').addEventListener('pointerleave',function(){mx=my=0;if(fine&&calm)run=run||requestAnimationFrame(lean)});
  /* the two live pictures, 400 units across; their clock is the caption's own animation, so words and picture never part */
  var live=all('[data-live]').map(function(c){return{c:c,n:+c.dataset.live,x:c.getContext('2d'),w:q('.nh-cap[data-w="'+c.dataset.live+'"] b')}}),TAU=Math.PI*2,st=function(a,b,v){v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
  /* tiers: the same ring of light again and again down a bend. It lights up tier by tier, then the light runs from the depth to you */
  var glow=(function(){var c=document.createElement('canvas'),x=c.getContext('2d'),g;c.width=c.height=300;g=x.createRadialGradient(150,150,66,150,150,146);[[0,0],[.2,.05],[.36,.17],[.45,.42],[.488,.8],[.52,.8],[.565,.42],[.66,.16],[.82,.05],[1,0]].forEach(function(v){g.addColorStop(v[0],'rgba(255,16,28,'+v[1]*.9+')')});x.fillStyle=g;x.fillRect(0,0,300,300);return c})();   // a ring of light, radius 106 of 150, drawn once
  function tunnel(x,t){var q=1.36,R=121,p=.12*t+1.15*Math.pow(Math.max(0,t-3.7),1.6)*.55,f=p%1,lit=t<1.92?1.05*st(.1,.7,t)+.0001:1.05+13*st(1.95,3.5,t),off=1-st(5.8,6,t),i,u,g,d,k,cx,cy,r,a;
    x.save();x.beginPath();x.arc(200,200,109.6,0,TAU);x.clip();x.fillStyle='#050203';x.fillRect(80,80,240,240);
    for(i=13;i>-2;i--){u=i+.72-f;g=Math.pow(q,u);d=Math.max(0,1-1/g);k=Math.pow(d,1.2);cx=200+30*d*k;cy=200-34*d*k;r=(R-1.6)/g;a=st(0,1,lit-i+(t>3.5?f:0))*off;if(t>3.6)a*=.7+.3*Math.max(0,Math.sin((u*.55+t*3.1)*TAU*.5));
      if(a<1){x.lineWidth=Math.max(.35,1.3/g);x.strokeStyle='rgba(120,112,118,'+.55*(1-a)*Math.min(1,.25+1/g)+')';x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke()}
      if(a>.01){x.globalCompositeOperation='lighter';x.globalAlpha=a;d=r*150/106;x.drawImage(glow,cx-d,cy-d,2*d,2*d);x.globalAlpha=1;
        x.lineWidth=Math.max(.5,r*.026);x.strokeStyle='rgba(255,52,58,'+a+')';x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke();x.globalCompositeOperation='source-over'}}
    g=x.createRadialGradient(200,200,84,200,200,112);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.62)');x.fillStyle=g;x.fillRect(80,80,240,240);
    x.textAlign='center';x.textBaseline='middle';[['TIER 1',200.9,294.5,13],['TIER 2',204,265.5,11.5],['TIER 3',208.6,242,10],['\u221e',214,221,15]].forEach(function(l,n){a=st(n+.35,n+1.05,lit)*off;if(a<.01)return;x.globalAlpha=a;x.font='700 '+l[3]+"px 'TQ Exo',sans-serif";k=x.measureText(l[0]).width/2+5;r=l[3]*.72;x.fillStyle='rgba(12,2,4,.86)';x.beginPath();x.arc(l[1]-k+r,l[2],r,TAU/4,TAU*3/4);x.arc(l[1]+k-r,l[2],r,-TAU/4,TAU/4);x.fill();x.fillStyle='#fff';x.fillText(l[0],l[1],l[2]+.6)});x.globalAlpha=1;x.restore();
    /* every tier sends its coin: it leaves its ring in the depth, flies up the tunnel, over the edge and into "You" */
    if(t>3.8&&t<5.7&&coin.naturalWidth)for(i=9;i>=0;i--){d=(t-3.8-i*.095)/(.7+i*.045);if(d<=0||d>=1)continue;k=i*2.4+.7;u=(1-d)*(i*.62+.9)+.1;g=Math.pow(q,u);a=Math.max(0,1-1/g);f=Math.pow(a,1.2);r=R/g*(.93-.25*d);cx=200+30*a*f+r*Math.sin(k);cy=200-34*a*f-r*Math.cos(k);
      p=st(.5,1,d);cx+=(200-cx)*p;cy+=(76-cy)*p;g=(43/Math.pow(g,.8))*(1-.3*st(.8,1,d));f=.72+.28*Math.abs(Math.cos(d*5.2+i));if(d>.55)f+=(1-f)*st(.55,.75,d);x.globalAlpha=Math.min(1,d*6)*Math.min(1,(1-d)*9);x.drawImage(coin,cx-g*f*.72,cy-g*.72,g*f*1.44,g*1.44)}x.globalAlpha=1}
  var coin=new Image;coin.src=q('[data-coin]').dataset.coin;
  /* the audience: rows of dots that swell round a channel when the link reaches it, turn red as people sign up, and stand up into a
     chart going round the ring while they are active in the market */
  var dots=(function(){var small=innerWidth<641,n=small?112:150,rows=small?9:10,D=[],o,i,a,r,g=function(a,c){return Math.exp(-Math.pow((a-c)/26,2))};
    for(o=0;o<rows;o++)for(i=0;i<n;i++){a=(i+.5*(o%2))/n*360;r=131+(5.9*o+.1*o*o)*(small?1.13:1);D.push([200+r*Math.sin(a/360*TAU),200-r*Math.cos(a/360*TAU),o,Math.max(g(a,90),g(a,270)),g(a,180),Math.min(1,Math.max(0,(Math.min(a,360-a)-4)/12))*(small?1.16:1),Math.floor(i/3),i%3===2])}return D})(),rnd=function(a,b){a=Math.sin(a*127.1+b*311.7)*43758.5453;return a-Math.floor(a)};
  function crowd(x,t){var off=1-st(5.75,6,t),A=st(.4,.9,t)*off,V=st(1.05,1.45,t)*off,red=st(1.3,2.3,t),mk=st(2.45,2.95,t)*off*(1-.45*st(3.9,4.5,t)),b=Math.floor(t/.4),h=st(0,1,t/.4-b),P=[new Path2D,new Path2D,new Path2D],C=['#e0141c','#17181d','#a9adb8'],w=[],o,i,d,k,s,p;
    for(o=0;o<10;o++)w[o]=.5+.5*Math.sin(o*.95+(t<3.85?-1:1)*t*4.2);
    for(i=0;i<dots.length;i++){d=dots[i];o=d[2];k=Math.max(d[3]*A,d[4]*V);s=(.62+2.1*k*(1-.055*o)*(.5+.5*w[o])+.3*w[o]*(1-.08*o))*(1-.045*o)*d[5];
      if(mk){p=.24+.76*(rnd(d[6],b)*(1-h)+rnd(d[6],b+1)*h);s+=((d[7]?.34:Math.max(.34,2.25*(1-.05*o)*Math.min(1,Math.max(0,p*10-o))))*d[5]-s)*mk}if(s<.28)continue;
      p=P[mk>.4?(s<.6?2:rnd(d[6],7)>.36?0:1):red>0&&k*(1-.07*o)>1.02-.62*red?0:k>.12?1:2];if(s<.8)p.rect(d[0]-s*.88,d[1]-s*.88,s*1.76,s*1.76);else{p.moveTo(d[0]+s,d[1]);p.arc(d[0],d[1],s,0,TAU)}}
    for(k=0;k<3;k++){x.fillStyle=C[k];x.fill(P[k])}}
  /* people: out of the crowd round a channel, on to the band; each of them then sends you coins */
  var seats=[[42,90],[66,90],[116,90],[152,180],[208,180],[244,270],[294,270],[318,270]],body=new Path2D('M0-9.700a5.200 5.200 0 1 1 0 10.400a5.200 5.200 0 1 1 0-10.400ZM-9.300 9.200c0-5.900 3.500-8.400 9.300-8.400s9.300 2.500 9.300 8.400c0 1-.5 1.500-1.500 1.500h-15.600c-1 0-1.500-.5-1.500-1.500Z');
  function people(x,t){var off=1-st(5.75,6,t),pt=function(a,r){a=a/360*TAU;return[200+r*Math.sin(a),200-r*Math.cos(a)]};
    /* coins first, so they pass behind the people; one reaches you from each side every .14 s */
    if(t>3.8&&coin.naturalWidth)for(var w=0;w<3;w++)seats.forEach(function(s,i){var far=Math.min(s[0],360-s[0]),n=i<4?i:7-i,at=4.2+(w*4+n)*.14,a=(at-t)*190,v;if(a<=8||a>=far)return;v=pt(s[0]<180?a:360-a,104);x.globalAlpha=Math.min(1,(a-8)/10);x.drawImage(coin,v[0]-18,v[1]-18,36,36)});x.globalAlpha=1;
    seats.forEach(function(s,i){var d=st(0,1,(t-1.3-((i*5)%8)*.09)/.6),v,z;if(d<=0)return;v=pt(s[1]+(s[0]-s[1])*(.25+.75*d),186-82*d);z=(.45+.55*d)*(1+.22*Math.sin(Math.PI*d))*(t>2.5&&t<3.8?1+.05*Math.sin(t*11+i*2):1)*14.5;x.save();x.globalAlpha=Math.min(1,d*4)*off;x.translate(v[0],v[1]);x.shadowColor='rgba(16,6,10,.45)';x.shadowBlur=z*.5*S0(x);x.shadowOffsetY=z*.18*S0(x);x.fillStyle='#fff';x.beginPath();x.arc(0,0,z,0,TAU);x.fill();x.shadowColor='transparent';x.fillStyle='#e9ebf0';x.beginPath();x.arc(0,0,z*.87,0,TAU);x.fill();x.scale(z/18,z/18);x.fillStyle='#17181d';x.fill(body);x.restore()});}
  function S0(x){return x.getTransform?x.getTransform().a:1}
  function draw(l,t){var s=Math.round(l.c.clientWidth*Math.min(innerWidth<641?1.6:2,devicePixelRatio||1));if(!s)return;if(l.c.width!==s)l.c.width=l.c.height=s;l.x.setTransform(s/400,0,0,s/400,0,0);l.x.clearRect(0,0,400,400);(l.n===1?tunnel:l.c.hasAttribute('data-people')?people:crowd)(l.x,t)}
  /* drawn 60 times a second (on a 120 Hz screen every other frame); only a phone that cannot keep up goes down to 30: at 30 for all the owner saw it at once (29 Dec 2026) */
  var gap=10,late=0,was=0;
  (function frame(now){if(live.some(function(l){return seen&&l.n===cur&&now-(l.at||0)<100})){late+=((now-was>25)-late)*.03;if(late>.5)gap=30}was=now;live.forEach(function(l){if(!seen||l.n!==cur||now-(l.at||0)<gap)return;var a=l.w.getAnimations?l.w.getAnimations().filter(function(a){return /Say$/.test(a.animationName)})[0]:0,t=a?(+a.currentTime||0)/1000%6:4.7;if(t!==l.t||l.c.width===300){l.at=now;draw(l,l.t=t)}});requestAnimationFrame(frame)})(0);
  addEventListener('resize',function(){live.forEach(function(l){l.t=-1})});
  var sat=function(v){return Math.max(0,Math.min(1,v))},ease=function(a,b,x){var u=sat((x-a)/(b-a));return u*u*u*(10+u*(6*u-15))};
  /* the opening: night, the silver mark; the camera goes into its red dot, the dot takes fire and its light opens the day over
     the whole screen; out of the light the glass ball is left standing */
  function open(){
    if(!root.classList.contains('nh-night')||root.classList.contains('nh-on'))return;
    var fly=q('[data-fly]'),mark=q('[data-mark]'),light=q('[data-light]'),sec=q('#start').getBoundingClientRect(),b=fly.getBoundingClientRect(),R=b.width/2,st=.46*R/326,r0=st*81,tx=b.left+R,ty=b.top+R,sx=tx+317*st,sy=ty+237.5*st,F=[],K=[],W=350,D=2000,V=1.8,n=48;   // V: told 1.8 times faster than it was drawn (owner, 29 Dec 2026): the picture is there after two seconds
    mark.style.width=806*st*2+'px';mark.style.left=sx-sec.left-720*st*2+'px';mark.style.top=sy-sec.top-560*st*2+'px';
    for(var i=0;i<=n;i++){var t=.36+i/n*2.06,r=r0*Math.pow(R/r0,ease(.44,2.39,t)),m=ease(.56,2.2,t),x=sx+(tx-sx)*m,y=sy+(ty-sy)*m;
      F.push({transform:'translate('+(x-tx)+'px,'+(y-ty)+'px) scale('+r/R+')'});K.push({transform:'translate('+(x-sx)+'px,'+(y-sy)+'px) scale('+r/r0/2+')',opacity:1-ease(1.0,1.75,t)})}
    /* the light: past the farthest corner with its bright third; drawn small and enlarged, it is all soft */
    var X=tx-sec.left,Y=ty-sec.top,L=Math.hypot(Math.max(X,sec.width-X),Math.max(Y,sec.height-Y))/.5,Z=8,l=L/Z;
    light.style.cssText='width:'+2*l+'px;height:'+2*l+'px;left:'+(X-l)+'px;top:'+(Y-l)+'px';
    var S='cubic-bezier(.6,0,.35,1)',go=function(e,f,d,t,s,k){var a=e.animate(f,{delay:d,duration:t,easing:s||'linear',fill:k||'backwards'});a.playbackRate=V;return a};
    go(fly,F,W,D);go(mark,K,W,D).onfinish=function(){mark.remove()};
    go(q('[data-halo]'),[{opacity:.35},{opacity:.95,offset:.58},{opacity:0}],0,W+D+500,'ease-in-out');
    go(q('[data-flare]'),[{opacity:0},{opacity:1,offset:.45},{opacity:0}],W+800,2000,'ease-in-out');
    go(q('[data-ruby]'),[{opacity:1},{opacity:0}],W+1250,1250,'ease-in-out');
    go(q('[data-shine]'),[{opacity:0},{opacity:1}],W+1250,1250,'ease-in-out');
    go(light,[{transform:'scale(0)'},{transform:'scale('+Z+')'}],W+1000,2700,'cubic-bezier(.42,0,.45,1)','both').onfinish=function(){go(light,[{opacity:1},{opacity:0}],0,700,'ease','forwards').onfinish=function(){light.remove()}};
    go(q('[data-shadow]'),[{opacity:0},{opacity:1}],W+2300,800);
    go(q('[data-in]'),[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],W+2800,700,'cubic-bezier(.2,1.2,.3,1)');go(q('[data-pick]'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],W+3050,600,'cubic-bezier(.2,.8,.2,1)');
    root.classList.add('nh-on');setTimeout(function(){root.classList.remove('nh-night')},(W+(innerWidth>900?1900:1700))/V);
    setTimeout(function(){root.classList.add('nh-live');try{localStorage.setItem('nh_seen',1)}catch(e){}},(W+3300)/V)}
  function day(){root.classList.remove('nh-night');root.classList.add('nh-on','nh-live')}
  if(!root.classList.contains('nh-night')){day();auto=calm;all('[data-mark],[data-light]').forEach(function(m){m.remove()})}
  else Promise.race([Promise.all([glass.decode(),q('[data-ruby]').decode(),q('[data-shine]').decode()]),new Promise(function(f){setTimeout(f,2500)})]).catch(function(){}).then(open).catch(day);
})();

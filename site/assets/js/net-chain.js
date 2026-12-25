/* Partner Network, "How a network pays" (/partner-network/, second block; owner's design "TradeQuo Partner Network
   31a", December 2026): <net-chain controls>. The look is the design's picture's (tools/network/chain-src/
   design-31a.webp): its four glass slabs with their mirror images on the floor, the phone and the rings are that
   picture's own pixels, cut into layers by tools/network/chain_scene.py (no studio backdrop round them, owner's wish
   of 8 December 2026: the slabs stand on the page's grey) (assets/network/chain/*.webp; the picture's 1649 x 954 is this block's
   world). The logic is the design's HTML's (chain-src/glass-network-31a.js, variant "n"), and what moves or reads is
   drawn here: the words, the phone's screen, the avatars, the pills, the tubes and their lights, the caption.
   Five scenes: 01 you join (your slab lights up from your phone), 02 Dominguero joins with your link (the tube grows
   to level 1, its slab lights up), 03 Dominguero invites Kingdom (level 2), 04 Kingdom brings in clients (their slab),
   05 all three clients place an order at once (owner's wish, 8 December 2026: one scene for the three) and the
   commissions run up every level (three couriers with the clients' avatars along their tubes to Kingdom, then one
   after another up to Dominguero and to you; each level's pill shows what the three orders earned it, your slab
   turns red, your phone gets the three rows and the sums count up); then the picture fades and the chain is built
   again. Under the picture: pause/play, the five scenes (a tap picks one
   and holds at its end, a drag scrubs) and "next scene".
   Changes from the design (the site's rules): the level 2 Sub-IB is "Kingdom" (as on /for-influencers/) and wears the
   site's avatar of him (the design's carried words); a client "places an order" (not the design's word); no pill of
   the order by each client (three at once would cover the tubes); the scene
   numbers and the phone's small capitals are in TQ Exo (the site's faces are TQ Exo and Exo 2 only).
   On phones the caption may take two lines (it keeps inside the window).
   Sizes: the whole picture where the block is wide enough (from 890px); narrower, a window onto it (on phones 629 of
   its 1649px) that follows the chain, scene by scene; the caption stays in the window's middle; the element's height
   follows its width. It runs only while on screen; with "reduce motion" it shows the last scene, still. */
(function () {
  /* the page's words for this script (the page's <script type="application/json" id="tq-t">, its language; English
     where it has none) */
  const TQT = (() => { try { return JSON.parse(document.getElementById('tq-t').textContent) || {}; } catch (e) { return {}; } })();
  const tt = (k, en, v) => { let s = TQT[k] || en; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
  if (customElements.get('net-chain')) return;
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const ROOT = SRC.replace(/js\/net-chain\.js.*$/, '');
  /* the pictures' version: /assets/ is cached for a year, and these paths are built here, not stamped by the build,
     so a re-cut picture needs a new AV (and with it this file's own stamp changes) */
  const AV = '?v=20261208';
  const IMG = n => ROOT + 'network/chain/' + n + '.webp' + AV;
  const AVA = n => ROOT + 'influencers/asm-ava-' + n + '.webp';
  const MARK = ROOT + 'network/flow-mark.webp' + AV;
  const MOB = matchMedia('(max-width: 640px)');   /* phones: the chain in one view (_mob), not the scenes */
  const W = 1649, H = 954, K = 1.288;   /* the world; K: the design's 1280px canvas to the picture's 1649px */
  const sat = v => Math.max(0, Math.min(1, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const f1 = n => (+n).toFixed(1);

  const P = { c0: { name: 'Pablo', img: AVA('pablo') }, c1: { name: 'Catalyst', img: AVA('catalyst') }, c2: { name: 'Milionario', img: AVA('milionario') } };
  const PR = { l2: { name: 'Kingdom', img: AVA('kingdom'), amt: 2.4 }, l1: { name: 'Dominguero', img: AVA('dominguero'), amt: 1.6 } };
  const YOU = { bal: 12480.2, today: 184.6 };
  const BARS = [30, 42, 38, 55, 48, 60, 52, 66, 58, 70, 64, 74, 68, 40];
  const ROWS0 = [
    { img: AVA('dominguero'), n: 'Dominguero', r: tt('net.js.ch.partner', 'Your partner'), a: 3.2 },
    { img: AVA('milionario'), n: 'Milionario', r: tt('net.js.ch.via', 'via {name}', { name: 'Kingdom' }), a: 0.9 },
    { ini: 'AR', n: 'Alex R.', r: tt('net.js.ch.via', 'via {name}', { name: 'Dominguero' }), a: 1.6 }
  ];
  const TG = [['01', tt('net.js.ch.tab1', 'You invite')], ['02', tt('net.js.ch.tab2', 'Level 1 joins')], ['03', tt('net.js.ch.tab3', 'Level 2 joins')], ['04', tt('net.js.ch.tab4', 'Clients arrive')], ['05', tt('net.js.ch.tab5', 'Money flows up')]];

  /* the layers (chain_scene.py prints where each one sits) and the nodes, in the picture's pixels */
  const SL = { you: [19, 19, 'you'], youR: [19, 19, 'you-red'], l1: [442, 52, 'l1'], l2: [852, 77, 'l2'], cl: [1250, 103, 'cl'] };
  const N = {
    you: { cx: 241, cy: 481, L: 103, R: 374 },
    l1: { cx: 657, cy: 487, r: 89.5, L: 572, R: 742 },
    l2: { cx: 1059, cy: 487, r: 76.5, L: 986, R: 1132 },
    c0: { cx: 1453, cy: 322, r: 41.5, L: 1414 }, c1: { cx: 1453, cy: 494, r: 41.5, L: 1414 }, c2: { cx: 1453, cy: 663, r: 41.5, L: 1414 }
  };
  const LAB = {
    you: { x: 88, y: 90, k: tt('net.js.ch.youK', 'YOU · IB'), s: tt('net.js.ch.youS', 'earn on every level below'), w: 1 },
    l1: { x: 505, y: 111, k: tt('net.js.ch.lvK', 'SUB-IB · LEVEL {n}', { n: 1 }), n: 'Dominguero', s: tt('net.js.ch.l1S', 'invited by you') },
    l2: { x: 919, y: 135, k: tt('net.js.ch.lvK', 'SUB-IB · LEVEL {n}', { n: 2 }), n: 'Kingdom', s: tt('net.js.ch.invBy', 'invited by {name}', { name: 'Dominguero' }) },
    cl: { x: 1318, y: 158, k: tt('net.js.ch.clK', 'THEIR CLIENTS'), s: tt('net.js.ch.clS', 'brought by {name}', { name: 'Kingdom' }) }
  };
  const sd = (ax, ay, bx, by) => { const dx = (bx - ax) * 0.5; return `M${f1(ax)} ${f1(ay)} C${f1(ax + dx)} ${f1(ay)} ${f1(bx - dx)} ${f1(by)} ${f1(bx)} ${f1(by)}`; };
  const WIRES = { 'you>l1': sd(N.you.R, 487, N.l1.L, 487), 'l1>l2': sd(N.l1.R, 487, N.l2.L, 487) };
  ['c0', 'c1', 'c2'].forEach(k => { WIRES['l2>' + k] = sd(N.l2.R, 487, N[k].L, N[k].cy); });
  const TR = 70 * K;   /* the length of the red light that runs ahead of a growing tube */
  /* a glass tube as the picture draws them (14px): its soft shadow, dark outline, light body with a white highlight
     along its top and its bottom and a greyer line down its middle; the red light that runs along it while it grows
     (wtr, the design's); its red core while money flows (wcr, the design's) */
  const tube = (k, d) => {
    const p = (cls, st, ty) => `<path data-k="${k}" class="${cls}" d="${d}" fill="none" stroke-linecap="round" ${st}${ty ? ` transform="translate(0,${ty})"` : ''}/>`;
    return p('wcr', 'stroke="none"') + p('wiv', 'stroke="#000" stroke-opacity=".2" stroke-width="15" filter="url(#wbl)"', 5.5)
      + p('wiv', 'stroke="#7F848C" stroke-width="14.4"') + p('wiv', 'stroke="#E6E8EB" stroke-width="12.2"') + p('wiv', 'stroke="#B8BCC3" stroke-width="2.6"', 0.4)
      + p('wiv', 'stroke="#FFFFFF" stroke-width="3"', -3.3) + p('wiv', 'stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.7"', 3.9)
      + p('wtr', 'stroke="#FF2A36" stroke-opacity=".75" stroke-width="11.6" filter="url(#wbl)"') + p('wtr', 'stroke="#FF4651" stroke-width="3.4"')
      + p('wcr', 'stroke="#FF2A36" stroke-opacity=".55" stroke-width="11.6" filter="url(#wbl)"') + p('wcr', 'stroke="#E7131B" stroke-width="3.6"') + p('wcr', 'stroke="#FFC2C6" stroke-width="1"', -0.8);
  };
  /* the invite's light (a red bead) and the money's couriers (each client's avatar in a red disc), at the picture's scale */
  const INV = '<svg class="mv dinv" width="80" height="80" viewBox="-40 -40 80 80" style="display:none"><defs><filter id="wblv" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.3"/></filter></defs><circle r="15.5" fill="#FF2A36" fill-opacity=".32" filter="url(#wblv)"/><circle r="6.4" fill="#FF2A36"/><circle r="2.8" fill="#FFFFFF"/></svg>';
  const COURIER = i => `<svg class="mv dot" width="80" height="80" viewBox="-40 -40 80 80" style="display:none"><g><circle r="36" fill="#FF2A36" fill-opacity=".22"/><circle r="23.8" fill="#FFFFFF"/><circle r="21.4" fill="#E7131B"/><clipPath id="cav${i}"><circle r="18.8"/></clipPath><circle r="18.8" fill="#3A3C42"/><image x="-18.8" y="-18.8" width="37.6" height="37.6" clip-path="url(#cav${i})" preserveAspectRatio="xMidYMid slice" href="${P['c' + i].img}"/></g></svg>`;

  const avatar = o => o.img ? `<img class="av" src="${o.img}" alt="">` : `<div class="av ini">${o.ini}</div>`;
  const logo = '<span class="lg"><img src="' + MARK + '" alt=""></span>';
  const rowHTML = (r, isNew) => `<div class="row${isNew ? ' new hl' : ''}">${avatar(r)}<div class="rt"><div class="r1">${r.n}</div><div class="r2">${r.r}</div></div><div class="ra">+${money(r.a)}</div></div>`;
  const labHTML = (L, red) => `<div class="lab${L.w ? ' w' : ''}" style="left:${L.x}px;top:${L.y}px"><div class="a">${L.k}</div>` + (L.n ? `<div class="n">${L.n}</div>` : '')
    + `<div class="s">${L.s}</div>` + (red ? '<div class="v"></div>' : '') + '</div>';

  const MCSS = `
:host{display:block;position:relative;font-family:TQ Exo,Arial,sans-serif;color:#0E0E10;-webkit-tap-highlight-color:transparent}
.m{position:relative;z-index:0;padding:2px 16px 0}
.r{position:relative;display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;column-gap:12px;min-height:72px;padding:8px 18px 8px 16px;box-sizing:border-box;margin-top:14px}
.r:first-child{margin-top:0}
.r::before{content:'';position:absolute;inset:0;z-index:-1;border:17px solid transparent;border-image:var(--sl) 58 fill / 17px stretch;filter:drop-shadow(0 10px 12px rgba(20,22,30,.16))}
.av{position:relative;z-index:2;width:56px;height:56px}
.av img{position:absolute;display:block}
.av .ph{left:6px;top:6px;width:44px;height:44px;border-radius:50%;object-fit:cover}
.av .rg,.av .ds{left:0;top:0;width:56px;height:56px}
.av .mk{left:6px;top:6px;width:44px;height:44px;border-radius:50%;background:#0B0B0D;object-fit:contain;padding:9px;box-sizing:border-box}
.t{min-width:0}
.k{font:700 10px/1.25 TQ Exo,sans-serif;letter-spacing:.13em;text-transform:uppercase}
.n{margin-top:2px;font:700 15.5px/1.15 TQ Exo,sans-serif;letter-spacing:-.01em}
.s{margin-top:2px;font:400 11.5px/1.3 TQ Exo,sans-serif;color:#4A4D55}
.you .k,.you .n{color:#fff}.you .s{color:#C9CBD1;transition:color .6s}
/* your slab turns red once the money has reached you (as on desktop): the red slab over the black one */
.r.you::after{content:'';position:absolute;inset:0;z-index:-1;border:17px solid transparent;border-image:var(--slr) 58 fill / 17px stretch;opacity:0;transition:opacity .8s ease}
.r.you.hot::after{opacity:1}
.you.hot .s{color:#FFE1E3}
.pay{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.o{font:500 10.5px/1 TQ Exo,sans-serif;color:#5F626A;white-space:nowrap}
.amt{position:relative;z-index:2;direction:ltr;unicode-bidi:isolate;font:700 13.5px/1 TQ Exo,sans-serif;color:#fff;white-space:nowrap;padding:7px 11px;border-radius:99px;background:linear-gradient(180deg,#2E2F34,#1B1C20);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 6px 12px -6px rgba(0,0,0,.6);font-variant-numeric:tabular-nums}
.you .amt{font-size:15px;padding:8px 12px;background:linear-gradient(180deg,#FF3B43,#C20F16);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 16px -6px rgba(231,19,27,.7);transition:background .6s,color .6s}
.you.hot .amt{background:linear-gradient(180deg,#FFFFFF,#F1F1F3);color:#E7131B;box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 8px 18px -6px rgba(90,0,6,.55)}
.cl{display:flex;flex-direction:column-reverse;align-items:stretch;padding:32px 14px 11px}
.cl .hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.cl .s{margin:0;text-align:end}
.cs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:8px}
.c{display:flex;flex-direction:column;align-items:center;gap:5px}
.c .av{width:46px;height:46px}
.c .av .ph{left:4px;top:4px;width:38px;height:38px}
.c .av .rg{width:46px;height:46px}
.c .av::after{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 3px #E7131B,0 0 14px 3px rgba(231,19,27,.5);opacity:0;pointer-events:none}
.c b{font:600 12px/1.2 TQ Exo,sans-serif;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* what is not there yet: a level's avatar and words before it joins, the amounts before the money reaches them */
.r>.av,.r>.t,.c,.cl .hd{opacity:0;transform:translateY(6px) scale(.94);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.8,.2,1)}
.pay{opacity:0;transform:translateX(8px);transition:opacity .45s ease,transform .6s cubic-bezier(.2,.8,.2,1)}
.r.in>.av,.r.in>.t,.c.in,.cl.in .hd{opacity:1;transform:none}
.r.paid .pay{opacity:1;transform:none}
.c:nth-child(2){transition-delay:.12s}.c:nth-child(3){transition-delay:.24s}
/* the tubes (placed by the script, avatar centre to avatar centre) grow down as a level is invited; the fan */
.tb{position:absolute;z-index:1;width:12px;margin-left:-6px;border-radius:6px;overflow:hidden;pointer-events:none;transform:scaleY(0);transform-origin:50% 0;transition:transform .9s cubic-bezier(.45,0,.2,1);
  background:linear-gradient(90deg,#7F848C 0 9%,#E6E8EB 9% 28%,#FFFFFF 28% 40%,#E6E8EB 40% 58%,#B8BCC3 58% 66%,#E6E8EB 66% 91%,#7F848C 91%);box-shadow:0 2px 5px rgba(20,22,30,.18)}
.tb.in{transform:none}
.tb i{position:absolute;left:2px;right:2px;top:0;height:26px;border-radius:4px;background:linear-gradient(180deg,rgba(255,42,54,0),#FF2A36 55%,#FFC2C6);box-shadow:0 0 8px 2px rgba(255,42,54,.55);opacity:0}
.tb i.dn{background:linear-gradient(0deg,rgba(255,42,54,0),#FF2A36 55%,#FFC2C6)}
svg.fan{position:absolute;left:0;top:0;z-index:1;overflow:visible;pointer-events:none;opacity:0;transition:opacity .15s}
svg.fan.in{opacity:1}
svg.fan path{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s cubic-bezier(.45,0,.2,1)}
svg.fan.in path{stroke-dashoffset:0}
.fl{position:absolute;left:0;top:0;z-index:1;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#FF2A36;box-shadow:0 0 0 3px rgba(255,42,54,.25),0 0 10px 3px rgba(255,42,54,.5);offset-rotate:0deg;opacity:0}
.fade{transition:opacity .6s ease}.m.out{opacity:0}
/* the caption and the five bars, as under the desktop's picture */
.cap{display:flex;align-items:center;gap:10px;min-height:48px;margin:14px 16px 0;padding:6px 14px 6px 6px;box-sizing:border-box;border-radius:99px;background:rgba(255,255,255,.86);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),0 0 0 1px rgba(150,154,162,.28),0 10px 20px -14px rgba(20,22,30,.45)}
.cap .ck{flex:none;font:600 11px/1 TQ Exo,sans-serif;letter-spacing:.08em;color:#fff;background:#0E0E10;border-radius:99px;padding:8px 10px;font-variant-numeric:tabular-nums}
.cap .cm{font:600 13px/1.3 TQ Exo,sans-serif;color:#0E0E10;transition:opacity .22s}
.cap .cm b{color:#E7131B}
.cap.sw .cm{opacity:0}
.bars{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px 16px 0}
.bars i{position:relative;height:3px;border-radius:2px;background:#D6D8DC;overflow:hidden}
.bars i b{position:absolute;inset:0;background:#E7131B;transform:scaleX(0);transform-origin:0 0}
[dir=rtl] .bars i b,:host([dir=rtl]) .bars i b{transform-origin:100% 0}
`;

  const CSS = `
:host{display:block;position:relative;overflow:hidden;font-family:TQ Exo,Arial,sans-serif;-webkit-tap-highlight-color:transparent}
.fit{position:absolute;inset:0 0 76px 0;overflow:hidden}
.stage,.capbox{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
.stage{will-change:transform}
.capbox{pointer-events:none}
.bgw{position:absolute;left:0;top:0;width:${W}px;height:${H}px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 30px,#000 ${W - 24}px,transparent ${W}px),linear-gradient(180deg,transparent 0,#000 26px,#000 ${H - 84}px,transparent ${H}px);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 30px,#000 ${W - 24}px,transparent ${W}px),linear-gradient(180deg,transparent 0,#000 26px,#000 ${H - 84}px,transparent ${H}px);mask-composite:intersect}
.pane{position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;-webkit-mask-image:linear-gradient(transparent,transparent);mask-image:linear-gradient(transparent,transparent)}
.pane>img{position:absolute;display:block}
.lab{position:absolute;white-space:nowrap;color:#0E0E10}
.lab .a{font:700 20.6px/1.2 TQ Exo,sans-serif;letter-spacing:.035em}
.lab .n{margin-top:4px;font:700 27px/1.2 TQ Exo,sans-serif;letter-spacing:-.01em}
.lab .s{margin-top:3px;font:400 20.6px/1.3 TQ Exo,sans-serif;color:#4A4D55}
.lab.w,.lab.w .a{color:#FFFFFF}
.lab.w .s{color:#E4E6EA}
.lab .v{margin-top:10px;font:700 33.5px/1 TQ Exo,sans-serif;letter-spacing:-.03em;color:#FFFFFF;font-variant-numeric:tabular-nums}
svg.wr{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.wa{position:absolute;left:0;top:0;pointer-events:none}
svg.mv{position:absolute;left:-40px;top:-40px;overflow:visible;pointer-events:none;will-change:transform}
@media (max-width:640px){svg.wr [filter]{filter:none}svg.wr .wiv[stroke="#000"]{stroke-opacity:.1}}
.wa{transition:opacity 1s}
.dv{position:absolute;opacity:0;scale:.82;translate:0 16px;transition:opacity .7s,scale .9s cubic-bezier(.2,.8,.2,1),translate .9s cubic-bezier(.2,.8,.2,1)}
.dv.vis{opacity:1;scale:1;translate:0 0}
.dv>img{position:absolute;display:block}
.halo{position:absolute;left:-40%;right:-40%;top:-40%;bottom:-40%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,40,52,.5),rgba(255,40,52,0));opacity:0;transition:opacity .9s;pointer-events:none}
.dv.hot .halo{opacity:1;transition:opacity .25s}
.phn .halo{display:none}
.pf{border-radius:50%;transition:opacity .7s,scale .9s cubic-bezier(.2,.8,.2,1),translate .9s cubic-bezier(.2,.8,.2,1),box-shadow .6s}
.pf .halo{display:none}
.pf.hot{box-shadow:0 0 22px 5px rgba(231,19,27,.38);transition:opacity .7s,scale .9s cubic-bezier(.2,.8,.2,1),translate .9s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
.pf .ph{position:absolute;border-radius:50%;object-fit:cover;display:block}
.pf .rg{position:absolute;display:block;pointer-events:none}
.pf .shd{position:absolute;left:8%;right:8%;bottom:-6%;height:24%;border-radius:50%;background:rgba(20,22,28,.28);filter:blur(10px)}
.cli .on-ring{position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 3px #E7131B,0 0 14px 3px rgba(231,19,27,.5);opacity:0;transition:opacity .3s}
.cli.on .on-ring{opacity:1}
.pfn{position:absolute;top:calc(100% + 10px);left:50%;transform:translateX(-50%);font:700 19.3px/1.2 TQ Exo,sans-serif;color:#111214;white-space:nowrap}
.phn{filter:drop-shadow(0 18px 22px rgba(0,0,0,.45))}
.scr{position:absolute;left:16px;top:16px;width:244px;height:520px;border-radius:33px;overflow:hidden;background:linear-gradient(180deg,#F8F8F9 0%,#F2F2F4 100%);color:#0E0E10}
.sb{position:absolute;left:26px;top:20px;font:600 14px/1 TQ Exo,sans-serif}
.isl{position:absolute;left:84px;top:17px;width:77px;height:20px;border-radius:10px;background:#0A0A0B}
.bat{position:absolute;left:199px;top:24px;width:22px;height:10px;border-radius:3px;box-shadow:inset 0 0 0 1.3px rgba(14,14,16,.55);background:linear-gradient(90deg,#0E0E10 72%,transparent 72%);background-clip:content-box;padding:2.2px;box-sizing:border-box}
.yh{position:absolute;left:0;right:0;top:63px;text-align:center;font:500 13px/1 TQ Exo,sans-serif;letter-spacing:.15em;color:#6B6E75}
.yb{position:absolute;left:0;right:0;top:85px;text-align:center;font:700 39px/1 TQ Exo,sans-serif;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.yt{position:absolute;left:0;right:0;top:133px;text-align:center;font:500 17px/1 TQ Exo,sans-serif;color:#6B6E75}
.yt b{color:#E7131B;font-weight:700;font-variant-numeric:tabular-nums}
.yl{position:absolute;left:17px;right:17px;top:163px;height:171px;overflow:hidden;display:flex;flex-direction:column;border-top:1px solid #E4E4E8}
.row{display:flex;align-items:center;gap:11px;height:57px;flex:none;box-sizing:border-box;border-bottom:1px solid #E4E4E8;padding:0 2px;border-radius:6px;transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background 1.6s;overflow:hidden}
.row.new{height:0;opacity:0}
.row.hl{background:rgba(231,19,27,.14);transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background .2s}
.av{border-radius:50%;object-fit:cover;display:block;flex:none}
.row .av{width:34px;height:34px}
.ini{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#5E6168,#2E3036);color:#fff;font:600 13px/1 TQ Exo,sans-serif;letter-spacing:.02em}
.rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.r1{font:700 17px/1.1 TQ Exo,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r2{font:400 14px/1.15 TQ Exo,sans-serif;color:#6B6E75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ra{flex:none;font:700 19px/1 TQ Exo,sans-serif;color:#E7131B;font-variant-numeric:tabular-nums}
.ycap{position:absolute;left:24px;top:418px;font:500 12px/1 TQ Exo,sans-serif;letter-spacing:.2em;color:#6B6E75}
.ybars{position:absolute;left:24px;width:198px;top:431px;height:61px;display:flex;align-items:flex-end;gap:4.5px}
.ybars i{flex:1;background:#DCDDE1;border-radius:2px;transition:height .9s cubic-bezier(.2,.8,.2,1)}
.ybars i:last-child{background:#E7131B}
.glow{position:absolute;left:0;right:0;bottom:0;height:45%;background:radial-gradient(120% 90% at 50% 110%,rgba(231,19,27,.28),rgba(231,19,27,0) 70%);opacity:0;transition:opacity .9s}
.dv.hot .glow{opacity:1;transition:opacity .25s}
.chip{position:absolute;display:flex;align-items:center;gap:11px;height:45px;box-sizing:border-box;padding:0 18px 0 7px;border-radius:99px;background:linear-gradient(180deg,#2E2F34 0%,#1B1C20 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.22),0 0 0 1px rgba(10,10,12,.35),0 12px 22px -10px rgba(0,0,0,.6);white-space:nowrap;font:500 19.5px/1 TQ Exo,sans-serif;letter-spacing:-.005em;color:#FFFFFF;opacity:0;transform:translate(-50%,-90%) scale(.92);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.chip.s{opacity:1;transform:translate(-50%,-100%)}
.chip.side{transform:translate(-96%,-50%) scale(.92);transform-origin:100% 50%}
.chip.side.s{transform:translate(-100%,-50%)}
.chip b{font-weight:500;color:#FF4651}
.chip .amt{font-weight:700;color:#FF4651;font-variant-numeric:tabular-nums}
.chip .av{width:31px;height:31px}
.chip .stk{display:flex;flex:none}
.chip .stk .av{width:29px;height:29px;box-shadow:0 0 0 2px #232428}
.chip .stk .av+.av{margin-left:-10px}
.chip .ini{font-size:12px}
.lg{flex:none;width:31px;height:31px;border-radius:50%;background:#E7131B;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
.lg img{width:58%;height:auto;display:block;transform:translateX(5%)}
.cap{position:absolute;top:870px;display:flex;align-items:center;gap:22px;height:58px;box-sizing:border-box;padding:0 26px 0 11px;border-radius:99px;background:linear-gradient(180deg,rgba(255,255,255,.94),rgba(244,244,246,.9));box-shadow:inset 0 0 0 1.3px rgba(255,255,255,.95),0 0 0 1.3px rgba(20,22,30,.12),0 16px 30px -14px rgba(20,22,30,.45);white-space:nowrap;transform:translateX(-50%)}
.cap .ck{flex:none;display:flex;align-items:center;height:36px;box-sizing:border-box;padding:0 15px;border-radius:99px;background:#0E0E10;font:500 17px/1 TQ Exo,sans-serif;letter-spacing:.12em;color:#FFFFFF;font-variant-numeric:tabular-nums;word-spacing:.18em}
.cap .cm{font:600 22.4px/1.2 TQ Exo,sans-serif;letter-spacing:-.01em;color:#0E0E10;transition:opacity .25s}
.cap .cm b{color:#E7131B}
.cap.sw .cm{opacity:0}
:host(.nar) .cap{top:auto;bottom:22px;height:auto;min-height:58px;padding:9px 24px 9px 11px;white-space:normal;border-radius:32px}
:host(.nar) .cap .cm{text-wrap:balance}
.ctl{position:absolute;left:0;right:0;bottom:0;height:76px;display:flex;align-items:center;gap:18px;padding:0 14px;box-sizing:border-box;font-family:TQ Exo,Arial,sans-serif}
.pp,.nx{flex:none;width:44px;height:44px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .2s,background .2s}
.pp{background:#0E0E10;color:#FFFFFF}
.pp:hover{background:#2A2C31}
.nx{background:#F1F1F3;color:#0E0E10}
.nx:hover{background:#E6E7EA}
.pp:active,.nx:active{transform:scale(.94)}
.pp .i-play{display:none}
.pp.paused .i-play{display:block}
.pp.paused .i-pause{display:none}
.mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}
.scn{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;touch-action:none;cursor:pointer;user-select:none}
.tab{display:flex;flex-direction:column;gap:10px;min-width:0}
.tab .hd{display:flex;align-items:baseline;gap:8px;min-width:0}
.tab .n{flex:none;font:500 11px/1 TQ Exo,sans-serif;letter-spacing:.08em;color:#9A9DA4;transition:color .3s}
.tab .l{min-width:0;font:600 14px/1.2 TQ Exo,sans-serif;color:#8A8D94;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .3s}
.tab:hover .l,.tab.cur .l{color:#0E0E10}
.tab.cur .n{color:#E7131B}
.tab .bar{position:relative;display:block;height:3px;border-radius:2px;background:#DCDDE1;overflow:hidden}
.tab .bar b{position:absolute;left:0;top:0;bottom:0;width:100%;background:#E7131B;border-radius:2px;transform:scaleX(0);transform-origin:0 0}
.cur-l{display:none;font:600 14px/1.2 TQ Exo,sans-serif;color:#0E0E10;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cur-l .n{font:500 11px/1 TQ Exo,sans-serif;letter-spacing:.08em;color:#E7131B;margin-right:8px}
:host(.nar) .ctl{gap:12px;padding:0 16px}
:host(.nar) .cur-l{display:block}
:host(.nar) .tab .l{display:none}
:host(.nar) .scn{gap:8px}
:host(.nar) .tab{gap:7px}
`;

  const CTLHTML = '<div class="ctl"><button class="pp" aria-label="' + tt('net.js.ch.pause', 'Pause') + '"><svg class="i-pause" width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor"/></svg><svg class="i-play" width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 3 1.5z" fill="currentColor"/></svg></button><div class="mid"><div class="cur-l" aria-hidden="true"></div><div class="scn">'
    + TG.map(([n, l]) => `<div class="tab"><div class="hd"><span class="n">${n}</span><span class="l">${l}</span></div><i class="bar"><b></b></i></div>`).join('')
    + '</div></div><button class="nx" aria-label="' + tt('net.js.ch.next', 'Next scene') + '"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';

  class NetChain extends HTMLElement {
    connectedCallback() {
      if (this._on) return; this._on = true; setTimeout(() => { if (this._on) this._build(); }, 0);
      if (!this._mq) { this._mq = () => { if (this._on) this._build(); }; MOB.addEventListener('change', this._mq); }   /* a turn across 640px: the other version */
    }
    disconnectedCallback() { this._on = false; this._stop && this._stop(); if (this._mq) { MOB.removeEventListener('change', this._mq); this._mq = null; } }
    /* phones: the chain in one view, top to bottom (owner, 24.12.2026; the scenes stay from 641px) */
    _mob(root) {
      this.style.height = ''; this._h = null; this.classList.remove('nar');
      const ord = tt('net.js.ch.orders', '{n} orders', { n: 3 });
      const row = (cls, av, k, n, sub, pay) => `<div class="r ${cls}" style="--sl:url('${IMG('m-' + cls)}')${cls === 'you' ? `;--slr:url('${IMG('m-you-red')}')` : ''}"><div class="av">${av}</div><div class="t"><div class="k">${k}</div>${n ? `<div class="n">${n}</div>` : ''}<div class="s">${sub}</div></div><div class="pay">${pay}</div></div>`;
      const ring = (img, big) => `<img class="ph" src="${img}" alt=""><img class="rg" src="${IMG(big ? 'ring-l2' : 'ring-c')}" alt="">`;
      root.innerHTML = `<style>${MCSS}</style><div class="m fade">`
        + row('you', `<img class="mk" src="${MARK}" alt=""><img class="rg" src="${IMG('ring-l2')}" alt="">`, tt('net.js.ch.youK', 'YOU · IB'), '', tt('net.js.ch.youS', 'earn on every level below'), '<span class="amt">+$3.60</span>')
        + row('l1', `<img class="ds" src="${IMG('disc-l1')}" alt="">`, tt('net.js.ch.lvK', 'SUB-IB · LEVEL {n}', { n: 1 }), PR.l1.name, tt('net.js.ch.l1S', 'invited by you'), `<span class="o">${ord}</span><span class="amt">+${money(PR.l1.amt * 3)}</span>`)
        + row('l2', ring(PR.l2.img, true), tt('net.js.ch.lvK', 'SUB-IB · LEVEL {n}', { n: 2 }), PR.l2.name, tt('net.js.ch.invBy', 'invited by {name}', { name: PR.l1.name }), `<span class="o">${ord}</span><span class="amt">+${money(PR.l2.amt * 3)}</span>`)
        + `<div class="r cl" style="--sl:url('${IMG('m-cl')}')"><div class="hd"><span class="k">${tt('net.js.ch.clK', 'THEIR CLIENTS')}</span><span class="s">${tt('net.js.ch.clS', 'brought by {name}', { name: PR.l2.name })}</span></div>`
        + '<div class="cs">' + ['c0', 'c1', 'c2'].map(c => `<div class="c"><div class="av">${ring(P[c].img)}</div><b>${P[c].name}</b></div>`).join('') + '</div></div>'
        + '<svg class="fan" aria-hidden="true"></svg><i class="fl"></i><i class="fl"></i><i class="fl"></i>'
        + '<i class="tb"><i></i></i><i class="tb"><i></i></i><i class="tb"><i></i></i>'
        + '</div><div class="cap" aria-live="polite"><span class="ck"></span><span class="cm"></span></div><div class="bars" aria-hidden="true">' + '<i><b></b></i>'.repeat(5) + '</div>';
      const $$ = q => [...root.querySelectorAll(q)];
      const m = root.querySelector('.m'), rows = $$('.r'), tbs = $$('.tb'), fan = root.querySelector('.fan'), fls = $$('.fl'), cls = $$('.c');
      const cap = root.querySelector('.cap'), ck = cap.querySelector('.ck'), cm = cap.querySelector('.cm'), bars = $$('.bars b');
      const amt = rows.slice(0, 3).map(r => r.querySelector('.amt'));
      let H = [0, 0, 0], paths = [];
      /* the tubes from each level's avatar down to the next; the clients' fan from the last one */
      const place = () => {
        const mb = m.getBoundingClientRect(), c = e => { const b = e.getBoundingClientRect(); return { x: b.left - mb.left + b.width / 2, y: b.top - mb.top + b.height / 2, t: b.top - mb.top }; };
        const av = rows.slice(0, 3).map(r => c(r.querySelector('.av'))), ct = rows[3].getBoundingClientRect().top - mb.top, jy = ct + 8;
        const seg = (i, x, y0, y1) => { const el = tbs[i]; el.style.left = x.toFixed(1) + 'px'; el.style.top = y0.toFixed(1) + 'px'; el.style.height = (y1 - y0).toFixed(1) + 'px'; H[i] = y1 - y0; };
        seg(0, av[0].x, av[0].y, av[1].y); seg(1, av[1].x, av[1].y, av[2].y); seg(2, av[2].x, av[2].y, jy);
        paths = cls.map(e => c(e.querySelector('.av'))).map(q => `M${av[2].x.toFixed(1)} ${jy.toFixed(1)} C${av[2].x.toFixed(1)} ${(jy + (q.t - jy) * .7).toFixed(1)} ${q.x.toFixed(1)} ${(q.t - (q.t - jy) * .5).toFixed(1)} ${q.x.toFixed(1)} ${q.t.toFixed(1)}`);
        fan.setAttribute('width', mb.width); fan.setAttribute('height', mb.height);
        fan.innerHTML = paths.map(d => `<path d="${d}" pathLength="1" fill="none" stroke="#7F848C" stroke-width="7" stroke-linecap="round"/><path d="${d}" pathLength="1" fill="none" stroke="#E6E8EB" stroke-width="5" stroke-linecap="round"/><path d="${d}" pathLength="1" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" transform="translate(-1,-1)"/>`).join('');
        fls.forEach((f, i) => { f.style.offsetPath = `path('${paths[i]}')`; });
      };
      place();
      const ro = new ResizeObserver(place); ro.observe(m);

      /* the steps, in seconds (the desktop's five scenes, unhurried) */
      const say = (i, html) => { cap.classList.add('sw'); later(.22, () => { ck.textContent = '0' + (i + 1) + ' / 05'; cm.innerHTML = html; cap.classList.remove('sw'); }); };
      const bar = (i, d) => { bars.forEach((b, j) => { if (j < i) { b.getAnimations().forEach(a => a.cancel()); b.style.transform = 'scaleX(1)'; } else if (j > i) b.style.transform = 'scaleX(0)'; }); bars[i].style.transform = 'scaleX(0)'; bars[i].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: d * 1000, easing: 'linear', fill: 'forwards' }); };
      const light = (i, down, d) => { const el = tbs[i].firstChild, h = H[i]; el.classList.toggle('dn', down); el.animate([{ transform: `translateY(${down ? -26 : h}px)`, opacity: 1 }, { transform: `translateY(${down ? h : -26}px)`, opacity: 1 }], { duration: d * 1000, easing: down ? 'cubic-bezier(.45,0,.2,1)' : 'linear' }); };
      const hit = (el, you) => el.animate([{ transform: `scale(${you ? 1.18 : 1.14})`, boxShadow: '0 0 0 4px rgba(231,19,27,.3),0 0 22px 6px rgba(231,19,27,.6)' }, { transform: 'scale(1)' }], { duration: 800, easing: 'ease-out' });
      const order = e => e.querySelector('.av').animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 1400, pseudoElement: '::after' });
      const run = (f, d) => fls.forEach(x => x.animate([{ offsetDistance: '100%', opacity: 1 }, { offsetDistance: '0%', opacity: 1 }], { duration: d * 1000, easing: 'linear' }));
      const reset = () => { rows.forEach(r => r.classList.remove('in', 'paid', 'hot')); cls.forEach(c => c.classList.remove('in')); tbs.forEach(t => t.classList.remove('in')); fan.classList.remove('in'); m.classList.remove('out'); };
      const PLAN = [
        [0, () => { reset(); bar(0, 2.6); say(0, tt('net.js.ch.c1', 'You join as a partner and share your invite link')); }],
        [.3, () => rows[0].classList.add('in')],
        [2.6, () => { bar(1, 2.8); say(1, tt('net.js.ch.c2', '{name} joins with your link and becomes your sub-IB', { name: PR.l1.name })); tbs[0].classList.add('in'); light(0, true, .9); }],
        [3.4, () => rows[1].classList.add('in')],
        [5.4, () => { bar(2, 2.8); say(2, tt('net.js.ch.c3', '{a} invites {b}, one level deeper', { a: PR.l1.name, b: PR.l2.name })); tbs[1].classList.add('in'); light(1, true, .9); }],
        [6.2, () => rows[2].classList.add('in')],
        [8.2, () => { bar(3, 3); say(3, tt('net.js.ch.c4', '{name} brings in clients of its own', { name: PR.l2.name })); tbs[2].classList.add('in'); light(2, true, .8); }],
        [8.9, () => { fan.classList.add('in'); rows[3].classList.add('in'); }],
        [9.5, () => cls.forEach(c => c.classList.add('in'))],
        [11.2, () => { bar(4, 7.6); say(4, tt('net.js.ch.c5', '{a}, {b} and {c} each place an order', { a: P.c0.name, b: P.c1.name, c: P.c2.name })); cls.forEach(order); }],
        [12.6, () => { say(4, tt('net.js.ch.c6', 'The commissions run up every level at once')); run(0, .8); }],
        [13.4, () => light(2, false, .6)],
        [14.0, () => { rows[2].classList.add('paid'); hit(amt[2]); light(1, false, .6); }],
        [14.6, () => { rows[1].classList.add('paid'); hit(amt[1]); light(0, false, .6); }],
        [15.2, () => { rows[0].classList.add('paid', 'hot'); hit(amt[0], true); say(4, tt('net.js.ch.c7', 'You earn <b>{amount}</b> from three orders two levels down', { amount: '+$3.60' })); }],
        [18.8, () => m.classList.add('out')],
        [19.5, () => go()]
      ];
      let tms = [];
      const later = (sec, f) => tms.push(setTimeout(f, sec * 1000));
      const stop = () => { tms.forEach(clearTimeout); tms = []; };
      const go = () => { stop(); PLAN.forEach(([t, f]) => later(t, f)); };
      /* reduce motion: the last step, still */
      const still = () => { stop(); rows.forEach(r => r.classList.add('in', 'paid')); rows[0].classList.add('hot'); cls.forEach(c => c.classList.add('in')); tbs.forEach(t => t.classList.add('in')); fan.classList.add('in');
        ck.textContent = '05 / 05'; cm.innerHTML = tt('net.js.ch.c7', 'You earn <b>{amount}</b> from three orders two levels down', { amount: '+$3.60' }); bars.forEach(b => { b.style.transform = 'scaleX(1)'; }); };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.querySelectorAll('.r>.av,.r>.t,.c,.cl .hd,.pay,.tb,svg.fan path').forEach(e => { e.style.transition = 'none'; }); still(); this._stop = () => ro.disconnect(); return; }
      /* it plays only while on screen, and starts over there (as the desktop's) */
      let on = false;
      const io = new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v === on) return; on = v; if (v) go(); else stop(); }, { threshold: .25 }); io.observe(this);
      this._stop = () => { stop(); ro.disconnect(); io.disconnect(); };
    }
    _build() {
      this._stop && this._stop();
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      if (MOB.matches) { this._mob(root); return; }
      let panes = '';
      for (const id in SL) { const [x, y, f] = SL[id]; panes += `<div class="pane" data-p="${id}"><img src="${IMG(f)}" alt="" style="left:${x}px;top:${y}px" decoding="async">${labHTML(LAB[id === 'youR' ? 'you' : id], id === 'youR')}</div>`; }
      let act = '', ti = 0;
      for (const k in WIRES) {
        const nums = WIRES[k].match(/-?[\d.]+/g).map(Number), ax = nums[0], ay = nums[1], bx = nums[nums.length - 2], by = nums[nums.length - 1], m = 44;
        const x = Math.floor(Math.min(ax, bx) - m), y = Math.floor(Math.min(ay, by) - m), w = Math.ceil(Math.abs(bx - ax) + 2 * m), h = Math.ceil(Math.abs(by - ay) + 2 * m), id = 'wbl' + ti++;
        act += `<svg class="wr" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><defs><filter id="${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.3"/></filter></defs>`
          + tube(k, WIRES[k]).split('url(#wbl)').join(`url(#${id})`) + '</svg>';
      }
      const disc = (id, inner) => { const n = N[id]; return `<div class="dv pf${/^c/.test(id) ? ' cli' : ''}" data-n="${id}" style="left:${n.cx - n.r}px;top:${n.cy - n.r}px;width:${n.r * 2}px;height:${n.r * 2}px"><div class="halo"></div><i class="shd"></i>${inner}</div>`; };
      const devs = `<div class="dv phn" data-n="you" style="left:103px;top:205px;width:277px;height:553px"><div class="halo"></div><img src="${IMG('phone')}" alt="" style="left:0;top:0;width:277px;height:553px"><div class="scr"><div class="sb">9:41</div><i class="isl"></i><i class="bat"></i><div class="yh">${tt('net.js.ch.comm', 'PARTNER COMMISSIONS')}</div><div class="yb"></div><div class="yt">${tt('net.js.ch.today', 'Today')} <b></b></div><div class="yl"></div><div class="ycap">${tt('net.js.ch.days', 'LAST {n} DAYS', { n: 14 })}</div><div class="ybars">${BARS.map(v => `<i style="height:${v}%"></i>`).join('')}</div><div class="glow"></div></div></div>`
        + disc('l1', `<img src="${IMG('disc-l1')}" alt="" style="left:-.5px;top:-.5px;width:181px;height:181px">`)
        + disc('l2', `<img class="ph" src="${PR.l2.img}" alt="" style="left:${76.5 - 64.5}px;top:${76.5 - 64.5}px;width:129px;height:129px"><img class="rg" src="${IMG('ring-l2')}" alt="" style="left:-.5px;top:-.5px;width:155px;height:155px">`)
        + ['c0', 'c1', 'c2'].map(c => disc(c, `<img class="ph" src="${P[c].img}" alt="" style="left:${41.5 - 38.5}px;top:${41.5 - 38.5}px;width:77px;height:77px"><img class="rg" src="${IMG('ring-c')}" alt="" style="left:-.5px;top:-.5px;width:85px;height:85px"><i class="on-ring"></i><div class="pfn">${P[c].name}</div>`)).join('');
      root.innerHTML = `<style>${CSS}</style><div class="fit"><div class="stage"><div class="bgw">${panes}</div>`
        + `<div class="wa">${act}</div>${[0, 1, 2].map(COURIER).join('')}${INV}`
        + `<div class="devs">${devs}</div><div class="pops"></div></div><div class="capbox"><div class="cap"><span class="ck"></span><span class="cm"></span></div></div></div>${this.hasAttribute('controls') ? CTLHTML : ''}`;
      const $ = s => root.querySelector(s);
      const stage = $('.stage'), capbox = $('.capbox'), capEl = $('.cap'), capK = $('.cap .ck'), capM = $('.cap .cm'), waG = $('.wa'), dotG = [...root.querySelectorAll('.dot')], invG = $('.dinv'), popsEl = $('.pops');
      const CTL = this.hasAttribute('controls');

      /* panes: each slab's layer and words, shown through a growing circle from the node that lit it */
      const PS = {};
      root.querySelectorAll('.pane').forEach(el => { PS[el.dataset.p] = { el, r: 0, ox: 0, oy: 0, k: '' }; });
      const youV = PS.youR.el.querySelector('.v');
      /* devices: the phone, the rings */
      const DV = {};
      root.querySelectorAll('.dv').forEach(el => { DV[el.dataset.n] = { el }; });
      const yb = $('.yb'), ytb = $('.yt b'), yl = $('.yl'), lastBar = $('.ybars i:last-child');
      /* pills: above level 1 and level 2 */
      const POP = {};
      const mkPop = (id, css, side) => { const d = document.createElement('div'); d.className = 'chip' + (side ? ' side' : ''); d.style.cssText = css; popsEl.appendChild(d); POP[id] = { el: d }; };
      mkPop('l1', 'left:657px;top:386px'); mkPop('l2', 'left:1063px;top:399px');

      /* the tubes */
      const W_ = {};
      for (const k in WIRES) {
        const q = cl => [...waG.querySelectorAll(`.${cl}[data-k="${k}"]`)], cs = q('wcr'), hs = q('wiv'), c = cs[0], len = c.getTotalLength();
        cs.concat(hs).forEach(p => { p.style.strokeDasharray = len + ' ' + len; p.style.strokeDashoffset = len; });
        const ts = q('wtr'); ts.forEach(p => { p.style.strokeDasharray = TR + ' ' + (len * 2 + TR); p.style.strokeDashoffset = TR; });
        W_[k] = { c, cs, hs, ts, len, oc: len, oh: len };
      }
      const so = (els, w, key, off) => { if (Math.abs(w[key] - off) < 0.05) return; w[key] = off; els.forEach(el => { el.style.strokeDashoffset = off; }); };
      const shown = new Map(), show = (el, on) => { if (shown.get(el) !== on) { shown.set(el, on); el.style.display = on ? '' : 'none'; } };
      const hideDots = () => { dotG.forEach(g => show(g, false)); show(invG, false); };

      /* the fit: Ww = how much of the picture's width shows, s = the scale, camX = the window's left edge */
      let Ww = W, s = 1, camX = 0, focus = N.you.cx;
      const place = () => {
        const x = Math.max(0, Math.min(W - Ww, camX));
        stage.style.transform = `translate(${(-x * s).toFixed(2)}px,0) scale(${s.toFixed(5)})`;
        capbox.style.transform = `scale(${s.toFixed(5)})`;
      };
      const doFit = () => {
        const w = this.clientWidth || W;
        Ww = Math.min(W, Math.max(629, w / 0.54)); s = w / Ww;
        const h = Math.round(H * s) + (CTL ? 76 : 0);
        if (this._h !== h) { this._h = h; this.style.height = h + 'px'; }
        capEl.style.left = (Ww / 2) + 'px'; capEl.style.maxWidth = w < 600 ? (Ww - 40) + 'px' : '';
        this.classList.toggle('nar', w < 600);
        place();
      };
      const ro = new ResizeObserver(doFit); ro.observe(this); doFit();

      /* state */
      const tw = [];
      const tweenTo = (o, k, b, d, e) => { for (let i = tw.length - 1; i >= 0; i--) if (tw[i].o === o && tw[i].k === k) tw.splice(i, 1); tw.push({ o, k, a: o[k], b, d, t: 0, e: e || eio }); };
      const tweenFn = (a, b, d, set) => tw.push({ set, a, b, d, t: 0, e: eo });
      const RVS = {}; let rvLock = false;
      const paneOf = id => /^c\d$/.test(id) ? 'cl' : id;
      const reveal = () => {
        if (rvLock) return;
        for (const id in DV) { const pp = PS[paneOf(id)], n = N[id], v = !!pp && pp.r > Math.hypot(n.cx - pp.ox, n.cy - pp.oy) + 26; if (v !== !!RVS[id]) { RVS[id] = v; DV[id].el.classList.toggle('vis', v); } }
      };
      const LITE = matchMedia('(max-width: 640px)').matches;   /* phones: a fade, not the growing round mask */
      const paint = () => {
        reveal();
        for (const id in PS) {
          if (LITE) {
            const q = PS[id], want = q.r >= 1 ? '1' : '0';
            if (rvLock || q.el.style.opacity === want) continue;
            q.el.style.webkitMaskImage = q.el.style.maskImage = 'none';
            q.el.style.transition = want === '1' ? 'opacity .8s ease' : 'none'; q.el.style.opacity = want;
            continue;
          }
          const p = PS[id], k = p.r.toFixed(1) + '|' + p.ox + '|' + p.oy; if (k === p.k) continue; p.k = k;
          const m = p.r < 1 ? 'linear-gradient(transparent,transparent)' : `radial-gradient(circle at ${p.ox}px ${p.oy}px,#000 ${Math.max(0, p.r - 90).toFixed(1)}px,transparent ${(p.r + 90).toFixed(1)}px)`;
          p.el.style.webkitMaskImage = p.el.style.maskImage = m;
        }
      };
      const timers = []; let t = 0;
      const later = (ms, f) => timers.push({ at: t + ms / 1000, f });
      const setCap = (k, m) => { capEl.classList.add('sw'); later(220, () => { capK.textContent = k; capM.innerHTML = m; capEl.classList.remove('sw'); }); };
      const devOn = id => { const e = DV[id].el; e.classList.add('on', 'hot'); later(1400, () => e.classList.remove('hot')); };
      const ignite = (pid, nid) => { const p = PS[pid], n = N[nid]; p.ox = Math.round(n.cx); p.oy = Math.round(n.cy); p.r = 0; tweenTo(p, 'r', 1500 * K, 1.7, eo); };
      let today = YOU.today, bal = YOU.bal, barH = BARS[BARS.length - 1];
      /* your phone: a row per client's order (one after another), the sums counting up by all three */
      const youGets = (rows) => {
        const amt = rows.reduce((a, r) => a + r.a, 0);
        const t0 = today; today += amt; tweenFn(t0, today, 1.2, x => { ytb.textContent = '+' + money(x); });
        rows.forEach((row, i) => later(i * 160, () => {
          yl.insertAdjacentHTML('afterbegin', rowHTML(row, true)); const r = yl.firstElementChild;
          requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('new'))); later(1700, () => r.classList.remove('hl'));
        }));
        const b0 = bal; bal += amt; tweenFn(b0, bal, 1.2, x => { yb.textContent = money(x); });
        barH = Math.min(100, barH + amt * 8); lastBar.style.height = barH + '%';
      };
      const say = (id, html) => { const p = POP[id]; if (!p) return; p.el.classList.remove('s'); later(140, () => { p.el.innerHTML = html; p.el.classList.add('s'); }); };
      /* a level's pill when the three orders reach it: the three clients' avatars, "3 orders" and what they earned it */
      const chipHTML = id => `<span class="stk">${[0, 1, 2].map(i => avatar(P['c' + i])).join('')}</span><span>${tt('net.js.ch.orders', '{n} orders', { n: 3 })}</span><span class="amt">+${money(PR[id].amt * 3)}</span>`;
      const join = (id, html) => { if (!/^c\d$/.test(id)) devOn(id); ignite(paneOf(id), id); focus = /^c\d$/.test(id) ? 1445 : N[id].cx; if (html) later(300, () => say(id, html)); };
      const earn = (id, rows) => { devOn(id); later(300, () => { if (id === 'you') youGets(rows); else say(id, chipHTML(id)); }); };
      const fadeOut = () => {
        rvLock = true; for (const id in DV) { RVS[id] = false; DV[id].el.classList.remove('vis'); }
        for (const id in DV) DV[id].el.classList.remove('on', 'hot');
        for (const id in POP) POP[id].el.classList.remove('s');
        for (const id in PS) { const e = PS[id].el; e.style.transition = 'opacity 1s'; e.style.opacity = 0; }
        waG.style.transition = 'opacity 1s'; waG.style.opacity = 0; hideDots();
      };
      const resetVis = () => {
        rvLock = false;
        for (let i = tw.length - 1; i >= 0; i--) if (tw[i].o) tw.splice(i, 1);
        for (const id in PS) { PS[id].r = 0; const e = PS[id].el; e.style.transition = 'none'; e.style.opacity = 1; }
        for (const k in W_) { const w = W_[k]; so(w.cs, w, 'oc', w.len); so(w.hs, w, 'oh', w.len); w.ot = null; w.ts.forEach(el => { el.style.strokeDashoffset = TR; }); }
        waG.style.transition = 'none'; waG.style.opacity = 1;
        youV.textContent = '';
        paint();
      };

      /* the design's timeline (variant "n", in its seconds; it runs 1.6x): the tubes growing (inv) and the money running
         up them (mon: three couriers on the clients' tubes at once, then one after another up the chain) */
      const ST = 0.08;   /* the gap between the three couriers on one tube */
      const mon = (k, t0, i, d) => ({ k, t0, d: d || 0.4, f: 'mon', lin: 1, i });
      const plan = () => ({
        end: 16.1,
        segs: [{ k: 'you>l1', t0: 1.2, d: 1.3, f: 'inv' }, { k: 'l1>l2', t0: 3.9, d: 1.1, f: 'inv' }].concat(['c0', 'c1', 'c2'].map(x => ({ k: 'l2>' + x, t0: 6.5, d: 1.1, f: 'inv' })),
          [0, 1, 2].map(i => mon('l2>c' + i, 10.8, i)), [0, 1, 2].map(i => mon('l1>l2', 11.2 + i * ST, i)), [0, 1, 2].map(i => mon('you>l1', 11.76 + i * ST, i))),
        ev: [
          [0, () => { setCap('01 / 05', tt('net.js.ch.c1', 'You join as a partner and share your invite link')); join('you'); }],
          [2.6, () => { setCap('02 / 05', tt('net.js.ch.c2', '{name} joins with your link and becomes your sub-IB', { name: 'Dominguero' })); join('l1', `${logo}<span>${tt('net.js.ch.joined', 'Joined via <b>your link</b>')}</span>`); }],
          [5.2, () => { setCap('03 / 05', tt('net.js.ch.c3', '{a} invites {b}, one level deeper', { a: 'Dominguero', b: 'Kingdom' })); join('l2', `${avatar(PR.l1)}<span>${tt('net.js.ch.invited', 'Invited by <b>{name}</b>', { name: 'Dominguero' })}</span>`); }],
          [7.8, () => { setCap('04 / 05', tt('net.js.ch.c4', '{name} brings in clients of its own', { name: 'Kingdom' })); join('c1'); }],
          [10.4, () => { setCap('05 / 05', tt('net.js.ch.c5', '{a}, {b} and {c} each place an order', { a: 'Pablo', b: 'Catalyst', c: 'Milionario' })); focus = 1445; devOn('c0'); devOn('c1'); devOn('c2'); }],
          [11.2, () => { setCap('05 / 05', tt('net.js.ch.c6', 'The commissions run up every level at once')); earn('l2'); }],
          [11.76, () => { earn('l1'); }],
          [12.32, () => { setCap('05 / 05', tt('net.js.ch.c7', 'You earn <b>{amount}</b> from three orders two levels down', { amount: '+$3.60' })); youV.textContent = '+$3.60'; ignite('youR', 'you'); focus = N.you.cx; earn('you', [0, 1, 2].map(i => ({ img: P['c' + i].img, n: P['c' + i].name, r: tt('net.js.ch.via', 'via {name}', { name: 'Kingdom' }), a: 1.2 }))); }],
          [15.3, fadeOut]
        ]
      });
      const SC = [{ a: 0, b: 2.6, h: 2.5 }, { a: 2.6, b: 5.2, h: 5.1 }, { a: 5.2, b: 7.8, h: 7.7 }, { a: 7.8, b: 10.4, h: 10.3 }, { a: 10.4, b: 16.1, h: 15.2 }];
      let cur = null, gap = 0.6, fired = 0, paused = false, holdAt = null;
      const resetYou = () => {
        today = YOU.today; bal = YOU.bal; barH = BARS[BARS.length - 1];
        yl.innerHTML = ROWS0.map(r => rowHTML(r)).join(''); yb.textContent = money(bal); ytb.textContent = '+' + money(today); lastBar.style.height = barH + '%';
      };
      const begin = () => {
        timers.length = 0; tw.length = 0; cur = plan(); t = 0; fired = 0;
        for (const id in DV) DV[id].el.classList.remove('on', 'hot');
        for (const id in POP) POP[id].el.classList.remove('s');
        resetYou(); resetVis(); hideDots();
        capEl.classList.remove('sw');
      };
      const seek = tt => { begin(); let n = 0; while (t < tt - 1e-4 && n++ < 2000) frame(Math.min(1 / 30, tt - t)); };
      const sceneAt = () => { if (!cur) return 4; let c = 0; SC.forEach((x, i) => { if (t >= x.a) c = i; }); return c; };
      const go = i => { seek(SC[i].a); holdAt = SC[i].h; paused = false; };
      const nextScene = () => { const c = sceneAt(); if (cur && c < 4) go(c + 1); else { fadeOut(); begin(); holdAt = SC[0].h; paused = false; } };
      let ui = () => {};
      if (CTL) {
        const scEl = $('.scn'), tabs = [...root.querySelectorAll('.tab')], fills = tabs.map(x => x.querySelector('.bar b')), pp = $('.pp'), curL = $('.cur-l');
        let curC = -1, ppWas = null;
        pp.addEventListener('click', () => { if (paused) { paused = false; holdAt = null; } else paused = true; });
        $('.nx').addEventListener('click', nextScene);
        let down = null, moved = false;
        const pos = e => { const r = scEl.getBoundingClientRect(), fi = sat((e.clientX - r.left) / r.width) * 5, i = Math.min(4, Math.floor(fi)); return { i, fr: Math.min(1, fi - i) }; };
        scEl.addEventListener('pointerdown', e => { down = e.clientX; moved = false; scEl.setPointerCapture(e.pointerId); });
        scEl.addEventListener('pointermove', e => { if (down == null) return; if (Math.abs(e.clientX - down) > 4) moved = true; if (moved) { const { i, fr } = pos(e); seek(SC[i].a + fr * (SC[i].b - SC[i].a)); paused = true; holdAt = null; } });
        scEl.addEventListener('pointerup', e => { if (down != null && !moved) go(pos(e).i); down = null; });
        ui = () => {
          const c = sceneAt();
          if (c !== curC) { curC = c; curL.innerHTML = tabs[c].querySelector('.hd').innerHTML; }
          tabs.forEach((tb, i) => { const x = SC[i], f = (!cur ? 1 : sat((t - x.a) / (x.b - x.a))).toFixed(3); if (fills[i]._f !== f) { fills[i]._f = f; fills[i].style.transform = `scaleX(${f})`; } tb.classList.toggle('cur', i === c); });
          if (paused !== ppWas) { ppWas = paused; pp.classList.toggle('paused', paused); pp.setAttribute('aria-label', paused ? tt('net.js.ch.play', 'Play') : tt('net.js.ch.pause', 'Pause')); }
        };
      }

      const frame = dt => {
        for (let i = tw.length - 1; i >= 0; i--) { const x = tw[i]; x.t += dt; const q = sat(x.t / x.d), v = x.a + (x.b - x.a) * x.e(q); if (x.o) x.o[x.k] = v; else x.set(v); if (q >= 1) tw.splice(i, 1); }
        let fx = focus;
        if (cur) {
          t += dt;
          if (timers.length) { const due = timers.filter(x => t >= x.at); due.forEach(x => timers.splice(timers.indexOf(x), 1)); due.forEach(x => x.f()); }
          while (fired < cur.ev.length && t >= cur.ev[fired][0]) { cur.ev[fired][1](); fired++; }
          let inv = null; const live = [];
          cur.segs.forEach(sg => {
            if (t < sg.t0) return; const p = sat((t - sg.t0) / sg.d), e = sg.lin ? p : eio(p), w = W_[sg.k];
            if (sg.f === 'inv') { so(w.hs, w, 'oh', w.len * (1 - e)); const o = (TR - (w.len + TR) * e).toFixed(1); if (w.ot !== o) { w.ot = o; w.ts.forEach(el => { el.style.strokeDashoffset = o; }); } if (p < 1) inv = { w, p: e }; }
            else { if (sg.i === 0 || sg.k.indexOf('>c') > 0) so(w.cs, w, 'oc', -w.len * (1 - e)); if (p < 1) live.push({ w, p: e, i: sg.i }); }
          });
          /* every point read first, then the writes: no layout forced between them */
          const ip = inv && inv.w.c.getPointAtLength(inv.w.len * inv.p), lp = live.map(l => l.w.c.getPointAtLength(l.w.len * (1 - l.p)));
          if (ip) { invG.style.transform = `translate3d(${ip.x.toFixed(1)}px,${ip.y.toFixed(1)}px,0)`; fx = ip.x; }
          const on = [false, false, false];
          live.forEach((l, j) => { const pt = lp[j]; on[l.i] = true; dotG[l.i].style.transform = `translate3d(${pt.x.toFixed(1)}px,${pt.y.toFixed(1)}px,0)`; if (l.i === 1) fx = pt.x; });
          show(invG, !!ip); dotG.forEach((g, i) => show(g, on[i]));
          if (t >= cur.end) { cur = null; gap = 0.6; }
        } else { gap -= dt; if (gap <= 0) begin(); }
        paint();
        /* the window (narrow screens) follows the chain: the light on a tube while one runs, else the last node reached */
        if (Ww < W) { const tg = Math.max(0, Math.min(W - Ww, fx - Ww / 2)); camX += (tg - camX) * (1 - Math.exp(-dt * 2.6)); place(); }
      };
      begin();
      /* reduce motion: the last scene, still (every level paid); the scenes can still be picked */
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(SC[4].h); paused = true; camX = 0; place(); }
      let raf = 0, last = 0, running = false;
      const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) frame(dt * 1.6); if (holdAt != null && cur && t >= holdAt) { paused = true; holdAt = null; } ui(); };
      const run = on => { if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); };
      const io = new IntersectionObserver(es => run(es[0].isIntersecting), { threshold: 0 }); io.observe(this);
      this._seek = tt => { seek(tt); paused = true; }; this._go = go;
      this._state = () => ({ t: +t.toFixed(2), paused, sc: sceneAt(), camX: +camX.toFixed(1) });
      this._stop = () => { run(false); io.disconnect(); ro.disconnect(); };
    }
  }
  customElements.define('net-chain', NetChain);
})();

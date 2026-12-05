/* Partner Network, "How a network pays" (/partner-network/, second block; owner's design "Partner Network · Glass
   Block 22b", December 2026), ported from the design's component: <net-flow data-dir="up" controls>.
   A thick chamfered glass slab; inside it one client's activity pays up the chain, scene by scene: the client's phone
   (one of three, Catalyst, Pablo or Milionario, in turn; a tap on a client's phone plays that one), the level 2
   Sub-IB's tablet (Kingdom), the level 1 Sub-IB's phone (Dominguero) and yours. A colour burns along the glass from
   left to right; each device it reaches lights up and shows its notification, and the figure of "Commissions today" on
   your phone counts up. Under the glass: pause/play, the four scenes (a tap picks one and holds at its end, a drag
   scrubs) and "next scene". The figures and names are the design's.
   Changes from the design: the first scene is "Client is active"; the level 2 Sub-IB is named "Kingdom" (as on
   /for-influencers/); the numbers of the scenes are in Inter (the site's faces are Inter and Syncopate only); the logo
   mark of the notifications is a file (assets/network/flow-mark.webp); the lock screens show today's date; the
   avatars the design carried but never showed are left out. Sizes: the whole glass where the block is wide enough
   for its words to read at 0.7 of the design's size or more (from 896px); narrower, a window onto the glass that
   follows the colour along the chain (on phones 520 of its 1280px, at 0.75 of the design's size), so each scene shows
   up close; the element's height follows its width. It runs only while on screen; with "reduce motion" it shows one
   still picture, the last scene. Touch screens draw it lighter (no grain, no blending at the colour's front, the light
   stripes unblurred), and the light sweeping the glass moves by transform, not by its left edge, everywhere. */
(function () {
  if (customElements.get('net-flow')) return;
  const A = '';
  /* the logo mark of the notifications, next to this file: assets/network/flow-mark.webp */
  const MARK = ((document.currentScript && document.currentScript.src) || '').replace(/js\/net-flow\.js.*$/, 'network/flow-mark.webp');
  /* the lock screens show the visitor's date */
  let DATE = 'Friday, December 5';
  try { DATE = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()); } catch (e) {}
  const sat = v => Math.max(0, Math.min(1, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const P = {
    c0: { name: 'Pablo' }, c1: { name: 'Catalyst' }, c2: { name: 'Milionario' },
    l2: { name: 'Kingdom' }, l1: { name: 'Dominguero' },
    you: { today: 184.6 }
  };

  const WALL = {
    ti: 'radial-gradient(120% 70% at 30% 18%, #3B3F47 0%, #121418 72%)',
    blk: 'radial-gradient(120% 70% at 72% 14%, #2D3037 0%, #0D0E11 72%)',
    sil: 'radial-gradient(120% 70% at 50% 10%, #454952 0%, #15171B 72%)',
    tab: 'radial-gradient(90% 100% at 28% 16%, #3B3E46 0%, #101114 72%)',
    l1: 'radial-gradient(120% 70% at 50% 14%, #4A2B34 0%, #120B0E 76%)',
    you: 'radial-gradient(130% 58% at 50% 104%, #7E0A13 0%, #1C0508 62%, #0B0B0D 100%)'
  };
  // staircase: the inviter sits one step above (up) or below (down) the one they invited
  const mk = dir => {
    const up = dir !== 'down', C = up ? { c: 536, l2: 430, l1: 326, you: 256 } : { c: 176, l2: 292, l1: 404, you: 528 };
    const D = {
      c0: { k: 'ph', cx: 133, w: 110, r: -6, fin: 'f-ti', z: 1, wall: WALL.ti, th: 6, cy: C.c },
      c1: { k: 'ph', cx: 185, w: 110, r: 0, fin: 'f-blk', z: 3, wall: WALL.blk, th: 12, cy: C.c },
      c2: { k: 'ph', cx: 237, w: 110, r: 6, fin: 'f-sil', z: 2, wall: WALL.sil, th: 18, cy: C.c },
      l2: { k: 'tb', cx: 482, w: 260, h: 184, r: up ? -3 : 3, fin: 'f-sil', u: 260 / 135, wall: WALL.tab, cy: C.l2 },
      l1: { k: 'ph', cx: 712, w: 140, r: up ? 3 : -3, fin: 'f-sil', wall: WALL.l1, cy: C.l1 },
      you: { k: 'ph', cx: up ? 1100 : 1080, w: 210, r: 0, fin: 'f-blk', wall: WALL.you, cy: C.you }
    };
    for (const id in D) { const d = D[id]; if (!d.h) d.h = Math.round(d.w * 2.08); if (!d.u) d.u = d.w / 100; d.x = d.cx - d.w / 2; d.y = Math.round(d.cy - d.h / 2); }
    const LB = [
      { id: 'cl', x: 40, y: up ? 316 : 322, k: 'CLIENT', n: 'Pablo', s: 'client of Kingdom', ink: '#FFFFFF', sub: '#E4E6EA' },
      { id: 'l2', x: 352, y: up ? 228 : 404, k: 'SUB-IB · LEVEL 2', n: 'Kingdom', s: 'invited by Dominguero', v: '+$2.40', ink: '#0E0E10', sub: '#4A4D55', vc: '#E7131B' },
      { id: 'l1', x: 642, y: up ? 70 : 570, k: 'SUB-IB · LEVEL 1', n: 'Dominguero', s: 'invited by you', v: '+$1.60', ink: '#0E0E10', sub: '#4A4D55', vc: '#B80E15' },
      { id: 'you', x: up ? 995 : 975, y: up ? 502 : 196, k: 'YOU · IB', s: 'earn on every level below', v: '+$1.20', big: 1, ink: '#FFFFFF', sub: '#FFE3E5', vc: '#FFFFFF' }
    ];
    return { D, LB };
  };
  const BG = 'linear-gradient(90deg,#26282D 0%,#3E4147 8%,#5C6068 15%,#787D85 21%,#A4A8AF 25%,#E6E8EB 27%,#FFFFFF 29%,#FFFFFF 46%,#FCF3F5 48.5%,#F6E2E7 51%,#EFCCD5 55%,#E7AEBC 58.5%,#DD7F95 61.5%,#C9203A 64.5%,#C40F22 68%,#D3111D 79%,#E7131B 90%,#D0101A 100%)';

  // the block itself is a thick chamfered glass slab; the colour burns inside it
  const CX0 = 14, CY0 = 14, CW = 1252, CHH = 692, CC = 42, CBV = 18, CTH = 7, REF = 30;
  const f1 = n => n.toFixed(1);
  const oct = (w, h, c, d) => { const k = d * (Math.SQRT2 - 1); return [[c + k, d], [w - c - k, d], [w - d, c + k], [w - d, h - c - k], [w - c - k, h - d], [c + k, h - d], [d, h - c - k], [d, c + k]].map(p => [p[0] + CX0, p[1] + CY0]); };
  const pts = a => a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
  const cpoly = a => 'polygon(' + a.map(p => f1(p[0]) + 'px ' + f1(p[1]) + 'px').join(',') + ')';
  const GO = oct(CW, CHH, CC, 0), GI = oct(CW, CHH, CC, CBV), GI2 = oct(CW, CHH, CC, CBV + 1.6), GB = oct(CW, CHH, CC, CBV + 11), GT = GO.map(p => [p[0], p[1] + CTH]);
  const FACECP = cpoly(GI);
  const facets = (fill, L, dark, extra) => { let v = ''; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, f = pts([GO[i], GO[j], GI[j], GI[i]]); v += `<polygon points="${f}" ${fill}/><polygon points="${f}" fill="#FFFFFF" fill-opacity="${L[i]}"/>`; if (i === 4) v += `<polygon points="${f}" fill="#000" fill-opacity="${dark}"/>`; } return v + (extra || ''); };
  const GSTOPS = [[0, '#26282D'], [8, '#3E4147'], [15, '#5C6068'], [21, '#787D85'], [25, '#A4A8AF'], [27, '#E6E8EB'], [29, '#FFFFFF'], [46, '#FFFFFF'], [48.5, '#FCF3F5'], [51, '#F6E2E7'], [55, '#EFCCD5'], [58.5, '#E7AEBC'], [61.5, '#DD7F95'], [64.5, '#C9203A'], [68, '#C40F22'], [79, '#D3111D'], [90, '#E7131B'], [100, '#D0101A']].map(([p, c]) => `<stop offset="${p}%" stop-color="${c}"/>`).join('');
  const SV = inner => `<svg class="cs" width="1280" height="720" viewBox="0 0 1280 720">${inner}</svg>`;
  const UNDER = '<div class="csh"></div>' + SV(
    `<polygon points="${pts(GT)}" fill="#0A0A0C" fill-opacity=".74"/>`
    + facets('fill="#141519" fill-opacity=".66"', [0.3, 0.46, 0.14, 0.08, 0.02, 0.1, 0.24, 0.42], 0.15)
    + `<polygon points="${pts(GI)}" fill="#08080A" fill-opacity=".86"/>`);
  const LITSVG = SV(
    `<defs><linearGradient id="gref" gradientUnits="userSpaceOnUse" x1="${-REF}" y1="0" x2="${1280 - REF}" y2="0">${GSTOPS}</linearGradient></defs>`
    + facets('fill="url(#gref)" fill-opacity=".46"', [0.66, 0.9, 0.46, 0.3, 0.12, 0.36, 0.58, 0.86], 0.08));
  const GLI = (x, y, w, h, o, cls) => `<i class="${cls || 'cgl'}" style="left:${f1(x)}px;top:${f1(y)}px;width:${f1(w)}px;height:${f1(h)}px;opacity:${o}"></i>`;
  const OVER = `<div class="cfx" style="clip-path:${FACECP}"><div class="cfr"></div><div class="ctop"></div><div class="csp"></div><div class="csw"></div>`
    + [[180, 130, 1], [330, 44, .8], [820, 210, .55], [1000, 40, .6]].map(([x, w, o]) => `<i class="cst" style="left:${x}px;width:${w}px;opacity:${o}"></i>`).join('')
    + `<div class="crim" style="left:${CX0 + CBV}px;top:${CY0 + CBV}px;width:${CW - 2 * CBV}px;height:${CHH - 2 * CBV}px"></div></div>`
    + SV(`<defs><linearGradient id="gedge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".25"/></linearGradient></defs>`
      + `<polygon points="${pts(GT)}" fill="none" stroke="#FFFFFF" stroke-opacity=".22" stroke-width=".9"/>`
      + `<polygon points="${pts(GB)}" fill="none" stroke="#FFFFFF" stroke-opacity=".26" stroke-width="1"/><polygon points="${pts(oct(CW, CHH, CC, CBV + 12.5))}" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="1"/>`
      + `<polygon points="${pts(GI2)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1"/>`
      + `<polygon points="${pts(GI)}" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.1"/><polygon points="${pts(oct(CW, CHH, CC, CBV + 1))}" fill="none" stroke="#5CC8FF" stroke-opacity=".32" stroke-width=".8"/><polygon points="${pts(oct(CW, CHH, CC, CBV - 1))}" fill="none" stroke="#FF5A6E" stroke-opacity=".28" stroke-width=".8"/>`
      + GO.map((p, i) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(GI[i][0])}" y2="${f1(GI[i][1])}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width=".9"/>`).join('')
      + `<polygon points="${pts(GO)}" fill="none" stroke="url(#gedge)" stroke-width="1.4"/>`)
    + GLI(210, 8, 380, 28, .95) + GLI(720, 10, 190, 22, .8) + GLI(CX0 + CC / 2 - 26, CY0 + CC / 2 - 26, 52, 52, 1) + GLI(CX0 + CW - CC / 2 - 30, CY0 + CC / 2 - 30, 60, 60, 1)
    + GLI(4, 150, 28, 280, .5) + GLI(360, 688, 300, 18, .35)
;
  const STOP = { c: [25.5, 1.3], l2: [48.5, 1.2], l1: [62.5, 1.2], you: [112, 1.8] };
  const HIT = { l2: 30, l1: 51, you: 76 };
  const OLD = {
    l1: [{ t: 'Commission', b: '<b>+$0.90</b> · from Milionario', tm: '14m ago' }],
    you: [{ t: 'Commission received', b: '+$6.00 · Client Sam P. · XAUUSD 0.50 lot', tm: '3m ago' }, { t: 'Sub-IB commission', b: '+$3.20 · Level 1 · Dominguero · Alex R., EURUSD', tm: '11m ago' }]
  };
  const NOTE = {
    c: n => ({ t: 'Order filled', b: 'Buy EURUSD · 1.00 lot' }),
    l2: n => ({ t: 'Commission received', b: `+$2.40 · Client ${n} · EURUSD 1.00 lot` }),
    l1: n => ({ t: 'Commission', b: `<b>+$1.60</b> · from ${n}` }),
    you: n => ({ t: 'Sub-IB commission', b: `+$1.20 · Level 2 · Kingdom · ${n}, EURUSD` })
  };

  const CSS = `
:host{display:block;position:relative;overflow:hidden;font-family:Inter,Arial,sans-serif}
.fit{position:absolute;inset:0;overflow:hidden}
.stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;overflow:visible}
.burn,.grain,.layer{position:absolute;inset:0;pointer-events:none}
.emb{position:absolute;top:0;bottom:0;width:300px;margin-left:-150px;pointer-events:none;mix-blend-mode:screen;opacity:0;background:linear-gradient(90deg,rgba(255,206,180,0),rgba(255,214,190,.34) 50%,rgba(255,206,180,0))}
.lab{position:absolute;white-space:nowrap}
.lab .a{font:700 14px/1.2 Inter,sans-serif;letter-spacing:.06em}
.lab .v{margin-top:6px;font:700 26px/1 Inter,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.lab .v.t{font:500 16px/1.3 Inter,sans-serif;letter-spacing:0;margin-top:5px}
.lab.big .a{font:700 30px/1 Inter,sans-serif;letter-spacing:.02em}
.lab.big .v{font-size:30px;margin-top:10px}
.lab .n{margin-top:6px;font:600 17px/1.2 Inter,sans-serif;letter-spacing:-.01em}
.lab .s{margin-top:2px;font:400 14px/1.3 Inter,sans-serif}
.lab.big .s{margin-top:8px;font-size:15px}
.lab .v{margin-top:8px}
.grain{mix-blend-mode:overlay;background-size:160px 160px}
.dv{position:absolute;pointer-events:auto;rotate:var(--r,0deg);transition:translate .9s cubic-bezier(.2,.8,.2,1),opacity .6s,scale .9s cubic-bezier(.2,.8,.2,1),filter .7s}
.tap{cursor:pointer}
.lift.on{translate:0 -18px;z-index:5 !important}
.f-blk{--fin:linear-gradient(140deg,#5C5E64 0%,#1A1B1E 22%,#45474D 48%,#111214 74%,#36383D 100%)}
.f-ti{--fin:linear-gradient(140deg,#E6E1D8 0%,#9D978F 24%,#DCD6CD 48%,#89847C 74%,#C7C1B9 100%)}
.f-sil{--fin:linear-gradient(140deg,#FFFFFF 0%,#C3C6CB 24%,#F2F3F5 48%,#ABAEB4 74%,#E4E6E9 100%)}
.fr{position:absolute;inset:0;box-sizing:border-box;background:var(--fin);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),inset 0 -1px 1px rgba(0,0,0,.45),0 30px 46px -18px rgba(0,0,0,.72),0 6px 12px -6px rgba(0,0,0,.5)}
.sc{position:relative;width:100%;height:100%;box-sizing:border-box;border:0 solid #050506;overflow:hidden;background:linear-gradient(180deg,#17181C,#0A0B0D)}
.gl{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(125deg,rgba(255,255,255,.15),rgba(255,255,255,0) 34%);pointer-events:none}
.off{position:absolute;inset:0;z-index:6;background:linear-gradient(118deg,rgba(255,255,255,0) 26%,rgba(255,255,255,.07) 40%,rgba(255,255,255,0) 54%),#060607;transition:opacity .9s;pointer-events:none}
.on .off{opacity:0;transition:opacity .45s}
.bn{position:absolute;background:var(--fin);border-radius:2px;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3)}
.ph .fr{border-radius:calc(var(--u)*17);padding:calc(var(--u)*1.1)}
.ph .sc{border-width:calc(var(--u)*2.3);border-radius:calc(var(--u)*15.9)}
.ph .bn{width:calc(var(--u)*1.2)}
.ph .bn.l{left:calc(var(--u)*-.7)}
.ph .bn.r{right:calc(var(--u)*-.7)}
.tb .fr{border-radius:20px;padding:2.5px}
.tb .sc{border-width:9px;border-radius:17.5px}
.ts{position:absolute;top:6px;left:12px;font:600 8px/1 Inter,sans-serif;color:#fff}
.tbat{position:absolute;top:6px;right:12px;width:14px;height:7px;border-radius:2px;box-shadow:inset 0 0 0 .8px rgba(255,255,255,.6);background:linear-gradient(90deg,#fff 70%,transparent 70%);background-clip:content-box;padding:1.3px;box-sizing:border-box}
.tl{position:absolute;left:14px;top:50px;width:112px;display:flex;flex-direction:column;gap:5px}
.tl .av{width:28px;height:28px;box-shadow:0 0 0 1.5px rgba(255,255,255,.16)}
.tnm{margin-top:3px;font:600 13px/1.1 Inter,sans-serif;color:#fff;white-space:nowrap}
.trl,.tpl,.tk{font:500 7.5px/1 Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8D929B;white-space:nowrap}
.tpl{margin-top:8px}
.tpv{font:700 22px/1 Inter,sans-serif;letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums}
.tch{position:absolute;right:14px;top:54px;width:96px;height:94px;display:flex;flex-direction:column;gap:7px}
.tk{color:#6E737B}
.tbars{flex:1;display:flex;align-items:flex-end;gap:3px}
.tbars i{flex:1;background:rgba(255,255,255,.16);border-radius:1.5px;transition:height .9s cubic-bezier(.2,.8,.2,1)}
.tbars i:last-child{background:#E7131B}
.tnt{position:absolute;left:50%;top:8px;width:150px;margin-left:-75px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:12px;background:#2A2C31;box-shadow:inset 0 0 0 1px rgba(255,255,255,.09),0 8px 18px rgba(0,0,0,.45);opacity:0;transform:translateY(-40px);transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s;z-index:4}
.on.n .tnt{opacity:1;transform:none}
.tic,.wic{flex:none;background:#E7131B;display:flex;align-items:center;justify-content:center}
.tic{width:22px;height:22px;border-radius:6px}
.tic img,.wic img{width:62%;height:auto;display:block}
.ttx{display:flex;flex-direction:column;gap:4px;min-width:0}
.tt1{font:500 8.5px/1 Inter,sans-serif;color:#B4B8BF}
.tt2{font:700 14px/1 Inter,sans-serif;color:#FF3B46;letter-spacing:-.02em;font-variant-numeric:tabular-nums}


.world{position:absolute;left:0;top:0;width:1280px;height:720px}
.devs{position:absolute;inset:0;pointer-events:none}
.halo{position:absolute;left:-35%;right:-35%;top:-12%;bottom:-12%;background:radial-gradient(closest-side, rgba(255,40,52,.42), rgba(255,40,52,0));opacity:0;transition:opacity .9s;pointer-events:none}
.hw .halo{background:radial-gradient(closest-side, rgba(255,255,255,.45), rgba(255,255,255,0))}
.ph.hot .halo{opacity:1;transition:opacity .25s}
.glow{position:absolute;inset:0;background:radial-gradient(130% 60% at 50% 108%, rgba(231,19,27,.6), rgba(231,19,27,0) 70%);opacity:0;transition:opacity .9s}
.ph.hot .glow{opacity:1;transition:opacity .25s}
.isl{position:absolute;top:calc(var(--u)*4);left:50%;width:calc(var(--u)*28);height:calc(var(--u)*7.5);margin-left:calc(var(--u)*-14);border-radius:99px;background:#000}
.sb{position:absolute;top:calc(var(--u)*5);left:calc(var(--u)*9);font:600 calc(var(--u)*5.4)/1 Inter,sans-serif;color:#fff}
.bt{position:absolute;top:calc(var(--u)*5.4);right:calc(var(--u)*9);width:calc(var(--u)*9);height:calc(var(--u)*4.4);border-radius:calc(var(--u)*1.2);box-shadow:inset 0 0 0 calc(var(--u)*.6) rgba(255,255,255,.6);background:linear-gradient(90deg,#fff 70%,transparent 70%);background-clip:content-box;padding:calc(var(--u)*.9);box-sizing:border-box}
.who{position:absolute;top:calc(var(--u)*22);left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*3)}
.av{width:calc(var(--u)*36);height:calc(var(--u)*36);border-radius:50%;object-fit:cover;display:block;box-shadow:0 0 0 calc(var(--u)*1.2) rgba(255,255,255,.16);flex:none}
.ini{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#60646C,#2A2C31);color:#fff;font-weight:600;letter-spacing:.02em}
.who .ini{font-size:calc(var(--u)*12)}
.nm{font:600 calc(var(--u)*9)/1.1 Inter,sans-serif;color:#fff;letter-spacing:-.01em;white-space:nowrap;max-width:94%;overflow:hidden;text-overflow:ellipsis}
.rl{font:500 calc(var(--u)*5.6)/1 Inter,sans-serif;letter-spacing:.1em;color:#8D929B;text-transform:uppercase;white-space:nowrap}
.ch{position:absolute;left:10%;top:calc(var(--u)*94);height:calc(var(--u)*44);width:80%}
.lc{transform:scaleY(.12);transform-origin:50% 100%;transform-box:fill-box;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.ph.on .lc{transform:scaleY(1)}
.pb{position:absolute;top:calc(var(--u)*96);left:0;right:0;text-align:center}
.pl{font:500 calc(var(--u)*5.2)/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8D929B}
.pv{margin-top:calc(var(--u)*3.4);font:700 calc(var(--u)*14)/1 Inter,sans-serif;letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums}
.nt{position:absolute;left:calc(var(--u)*5);right:calc(var(--u)*5);bottom:calc(var(--u)*7);display:flex;align-items:center;gap:calc(var(--u)*4);padding:calc(var(--u)*4.5);border-radius:calc(var(--u)*9);background:#2A2C31;box-shadow:inset 0 0 0 1px rgba(255,255,255,.09),0 calc(var(--u)*4) calc(var(--u)*10) rgba(0,0,0,.35);opacity:0;transform:translateY(calc(var(--u)*10)) scale(.96);transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s}
.nt.top{top:calc(var(--u)*13);bottom:auto;transform:translateY(calc(var(--u)*-22)) scale(.96);z-index:3}
.ph.n .nt{opacity:1;transform:none}
.ic{flex:none;width:calc(var(--u)*15);height:calc(var(--u)*15);border-radius:calc(var(--u)*4);background:#E7131B;display:flex;align-items:center;justify-content:center}
.ic img{width:64%;height:auto;display:block}
.tx{min-width:0;display:flex;flex-direction:column;gap:calc(var(--u)*1.8)}
.t1{font:500 calc(var(--u)*6.4)/1 Inter,sans-serif;color:#B4B8BF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nt.top .t1{font-size:calc(var(--u)*5.4)}
.t2{font:700 calc(var(--u)*11)/1 Inter,sans-serif;color:#fff;letter-spacing:-.02em;white-space:nowrap;font-variant-numeric:tabular-nums}
.t2.r{color:#FF3B46}
.t3{font:400 calc(var(--u)*5)/1.1 Inter,sans-serif;color:#9A9EA6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.yh{position:absolute;top:calc(var(--u)*23);left:0;right:0;text-align:center;font:500 calc(var(--u)*5)/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8D929B}
.yb{position:absolute;top:calc(var(--u)*32);left:0;right:0;text-align:center;font:700 calc(var(--u)*15)/1 Inter,sans-serif;letter-spacing:-.035em;color:#fff;font-variant-numeric:tabular-nums}
.yt{position:absolute;top:calc(var(--u)*51);left:0;right:0;text-align:center;font:500 calc(var(--u)*5.8)/1 Inter,sans-serif;color:#9A9EA6}
.yt b{color:#FF3B46;font-weight:600;font-variant-numeric:tabular-nums}
.yb,.yt{transition:opacity .4s}
.ph.n .yb,.ph.n .yt{opacity:0}
.yl{position:absolute;top:calc(var(--u)*62);left:calc(var(--u)*6);right:calc(var(--u)*6);display:flex;flex-direction:column}
.row{display:flex;align-items:center;gap:calc(var(--u)*3);height:calc(var(--u)*20);flex:none;border-top:1px solid rgba(255,255,255,.07);overflow:hidden;padding:0 calc(var(--u)*2);border-radius:calc(var(--u)*3);transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background 1.6s}
.row.new{height:0;opacity:0}
.row.hl{background:rgba(231,19,27,.2);transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background .2s}
.row .av{width:calc(var(--u)*12);height:calc(var(--u)*12);box-shadow:none}
.row .ini{font-size:calc(var(--u)*4.4)}
.rt{min-width:0;flex:1;display:flex;flex-direction:column;gap:calc(var(--u)*1.3)}
.r1{font:600 calc(var(--u)*5.6)/1.1 Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r2{font:400 calc(var(--u)*4.7)/1.1 Inter,sans-serif;color:#8D929B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ra{font:700 calc(var(--u)*6.4)/1 Inter,sans-serif;color:#FF3B46;font-variant-numeric:tabular-nums}
.ybars{position:absolute;left:calc(var(--u)*9);right:calc(var(--u)*9);bottom:calc(var(--u)*12);height:calc(var(--u)*24);display:flex;align-items:flex-end;gap:calc(var(--u)*1.6)}
.ybars i{flex:1;background:rgba(255,255,255,.16);border-radius:calc(var(--u)*.8);transition:height .9s cubic-bezier(.2,.8,.2,1)}
.ybars i:last-child{background:#E7131B}
.ycap{position:absolute;left:calc(var(--u)*9);bottom:calc(var(--u)*39);font:500 calc(var(--u)*4.4)/1 Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6E737B}
.ls{position:absolute;inset:0;overflow:hidden}
.lsd{position:absolute;left:0;right:0;top:calc(var(--u)*19);text-align:center;font:500 calc(var(--u)*5.2)/1 Inter,sans-serif;color:rgba(255,255,255,.82);white-space:nowrap}
.lst{position:absolute;left:0;right:0;top:calc(var(--u)*25);text-align:center;font:600 calc(var(--u)*27)/1 Inter,sans-serif;letter-spacing:-.02em;color:rgba(255,255,255,.94)}
.wdg{position:absolute;left:50%;top:calc(var(--u)*57);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.4);padding:calc(var(--u)*2.4) calc(var(--u)*5);border-radius:calc(var(--u)*5);background:rgba(255,255,255,.1);white-space:nowrap}
.wk{font:500 calc(var(--u)*3.8)/1 Inter,sans-serif;color:rgba(255,255,255,.7)}
.wv{font:700 calc(var(--u)*7)/1 Inter,sans-serif;color:#fff;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.nl{position:absolute;left:calc(var(--u)*4.5);right:calc(var(--u)*4.5);top:calc(var(--u)*68);display:flex;flex-direction:column;gap:calc(var(--u)*2.2)}
.hw .nl{top:calc(var(--u)*84)}
.sm .nl{left:calc(var(--u)*3.4);right:calc(var(--u)*3.4);top:calc(var(--u)*64);gap:calc(var(--u)*2.6)}
.sm .nf{gap:calc(var(--u)*3.2);padding:calc(var(--u)*4) calc(var(--u)*4.2);border-radius:calc(var(--u)*7);max-height:calc(var(--u)*44);background:rgba(70,72,80,.72)}
.sm .nic{width:calc(var(--u)*11);height:calc(var(--u)*11);border-radius:calc(var(--u)*3)}
.sm .nb{gap:calc(var(--u)*1.4)}
.sm .ntm{display:none}
.sm .nt1{font-size:calc(var(--u)*8.2);line-height:1.15}
.sm .nt2{font-size:calc(var(--u)*7.6);line-height:1.25;color:#FFFFFF}
.nt2 b{font-weight:700;color:#FF5A64}
.nf{flex:none;display:flex;gap:calc(var(--u)*3);align-items:flex-start;box-sizing:border-box;padding:calc(var(--u)*3.4);border-radius:calc(var(--u)*6);background:rgba(78,80,88,.5);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08);max-height:calc(var(--u)*30);overflow:hidden;transition:max-height .55s cubic-bezier(.2,.8,.2,1),padding .55s cubic-bezier(.2,.8,.2,1),margin .55s cubic-bezier(.2,.8,.2,1),opacity .45s,transform .55s cubic-bezier(.2,.8,.2,1)}
.nf.new{max-height:0;padding-top:0;padding-bottom:0;margin-bottom:calc(var(--u)*-2.2);opacity:0;transform:scale(.94) translateY(calc(var(--u)*-4))}
.nic{flex:none;width:calc(var(--u)*10);height:calc(var(--u)*10);border-radius:calc(var(--u)*2.4);background:#E7131B;display:flex;align-items:center;justify-content:center}
.nic img{width:60%;height:auto;display:block}
.nb{min-width:0;flex:1;display:flex;flex-direction:column;gap:calc(var(--u)*.9)}
.nr{display:flex;align-items:baseline;gap:calc(var(--u)*2)}
.nt1{flex:1;min-width:0;font:600 calc(var(--u)*4.6)/1.2 Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ntm{flex:none;font:400 calc(var(--u)*3.9)/1 Inter,sans-serif;color:rgba(255,255,255,.55);white-space:nowrap}
.nt2{font:400 calc(var(--u)*4.4)/1.3 Inter,sans-serif;color:rgba(255,255,255,.88);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hi{position:absolute;left:50%;bottom:calc(var(--u)*2.6);width:calc(var(--u)*34);height:calc(var(--u)*1.3);margin-left:calc(var(--u)*-17);border-radius:99px;background:rgba(255,255,255,.75)}
.tb .lsd{top:calc(var(--u)*7)}
.tb .lst{top:calc(var(--u)*12);font-size:calc(var(--u)*19)}
.tb .nl{left:50%;right:auto;width:calc(var(--u)*96);margin-left:calc(var(--u)*-48);top:calc(var(--u)*40)}
.tb .hi{width:calc(var(--u)*44);margin-left:calc(var(--u)*-22);bottom:calc(var(--u)*2)}
.cs{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.face,.bevlit,.over{position:absolute;inset:0;pointer-events:none}
.face{opacity:.82}
.bclear{position:absolute;border-radius:34px;box-shadow:inset 0 0 96px 10px rgba(255,255,255,.3),inset 0 0 16px rgba(255,255,255,.5);pointer-events:none}
.csh{position:absolute;left:50px;right:50px;top:70px;bottom:-8px;border-radius:48px;background:rgba(12,12,18,.45);filter:blur(30px);pointer-events:none}
.cfx{position:absolute;inset:0;pointer-events:none}
.cfr{position:absolute;inset:0;background:rgba(255,255,255,.07)}
.ctop{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,0) 20%),linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,0) 12%)}
.cst{position:absolute;top:-30%;bottom:-30%;transform:rotate(24deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.3) 50%,rgba(255,255,255,0));filter:blur(12px)}
.csp{position:absolute;inset:0;background:radial-gradient(55% 45% at 16% 0%,rgba(255,255,255,.2),rgba(255,255,255,0) 70%),radial-gradient(40% 30% at 92% 100%,rgba(255,255,255,.1),rgba(255,255,255,0) 70%)}
.csw{position:absolute;top:-25%;bottom:-25%;left:-320px;width:260px;transform:rotate(22deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.2) 50%,rgba(255,255,255,0));filter:blur(10px);animation:csw 9s cubic-bezier(.45,0,.2,1) infinite}
@keyframes csw{0%{transform:translateX(0) rotate(22deg)}38%,100%{transform:translateX(1740px) rotate(22deg)}}
.csw{will-change:transform}
.crim{position:absolute;border-radius:30px;box-shadow:inset 0 0 28px rgba(255,255,255,.12),inset 0 0 3px rgba(255,255,255,.32)}
.lift .off{opacity:0}
.lift .ls{transition:filter .6s}
.lift:not(.on) .ls{filter:brightness(.62)}
.cgl,.cca{position:absolute;border-radius:50%;pointer-events:none}
.cgl{background:radial-gradient(closest-side,rgba(255,255,255,1),rgba(255,255,255,0))}
.cca{background:radial-gradient(closest-side,rgba(255,44,60,.95),rgba(255,44,60,0))}

.fit.wc{inset:0 0 76px 0}
.ctl{position:absolute;left:0;right:0;bottom:0;height:76px;display:flex;align-items:center;gap:18px;padding:0 14px;box-sizing:border-box;font-family:Inter,Arial,sans-serif}
.pp,.nx{flex:none;width:44px;height:44px;border-radius:50%;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:transform .2s,background .2s}
.pp{background:#0E0E10;color:#FFFFFF}
.pp:hover{background:#2A2C31}
.nx{background:#F1F1F3;color:#0E0E10}
.nx:hover{background:#E6E7EA}
.pp:active,.nx:active{transform:scale(.94)}
.pp .i-play{display:none}
.pp.paused .i-play{display:block}
.pp.paused .i-pause{display:none}
.scn{flex:1;min-width:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;touch-action:none;cursor:pointer;user-select:none}
.tab{display:flex;flex-direction:column;gap:10px;min-width:0}
.tab .hd{display:flex;align-items:baseline;gap:8px;min-width:0}
.tab .n{flex:none;font:500 11px/1 Inter,sans-serif;letter-spacing:.08em;color:#9A9DA4;transition:color .3s}
.tab .l{min-width:0;font:600 14px/1.2 Inter,sans-serif;color:#8A8D94;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .3s}
.tab:hover .l,.tab.cur .l{color:#0E0E10}
.tab.cur .n{color:#E7131B}
.tab .bar{position:relative;display:block;height:3px;border-radius:2px;background:#E6E7EA;overflow:hidden}
.tab .bar b{position:absolute;left:0;top:0;bottom:0;width:0;background:#E7131B;border-radius:2px}
.mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px}
.mid .scn{flex:none}
.cap{display:none;font:600 14px/1.2 Inter,sans-serif;color:#0E0E10;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cap .n{font:500 11px/1 Inter,sans-serif;letter-spacing:.08em;color:#E7131B;margin-right:8px}
:host(.nar) .ctl{gap:12px;padding:0 16px}
:host(.nar) .cap{display:block}
:host(.nar) .tab .l{display:none}
:host(.nar) .scn{gap:8px}
:host(.nar) .tab{gap:7px}
:host(:not(.vis)) .csw{animation-play-state:paused}
:host(.lite) .grain{display:none}
:host(.lite) .emb{mix-blend-mode:normal;background:linear-gradient(90deg,rgba(255,214,190,0),rgba(255,226,210,.22) 50%,rgba(255,214,190,0))}
:host(.lite) .cst,:host(.lite) .csw{filter:none}
@media (prefers-reduced-motion:reduce){.csw{animation:none;opacity:0}}
`;

  const CTLHTML = '<div class="ctl"><button class="pp" aria-label="Pause"><svg class="i-pause" width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor"/></svg><svg class="i-play" width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 3 1.5z" fill="currentColor"/></svg></button><div class="mid"><div class="cap" aria-hidden="true"></div><div class="scn">'
    + [['01', 'Client is active'], ['02', 'Level 2 earns'], ['03', 'Level 1 earns'], ['04', 'You earn']].map(([n, l]) => `<div class="tab"><div class="hd"><span class="n">${n}</span><span class="l">${l}</span></div><i class="bar"><b></b></i></div>`).join('')
    + '</div></div><button class="nx" aria-label="Next scene"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';

  let GRAIN = null;
  const grain = () => GRAIN || (GRAIN = Array.from({ length: 4 }, () => {
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return 'url(' + c.toDataURL() + ')';
  }));

  const ICON = `<img src="${MARK}" alt="">`;
  const nfHTML = (n, isNew) => `<div class="nf${isNew ? ' new' : ''}"><div class="nic">${ICON}</div><div class="nb"><div class="nr"><span class="nt1">${n.t}</span><span class="ntm">${n.tm || 'now'}</span></div><div class="nt2">${n.b}</div></div></div>`;
  const devHTML = (id, d) => {
    const tb = d.k === 'tb';
    let h = '<div class="halo"></div>';
    h += tb ? '<i class="bn" style="top:-2px;right:40px;width:24px;height:3px"></i><i class="bn" style="right:-2px;top:30px;width:3px;height:20px"></i><i class="bn" style="right:-2px;top:54px;width:3px;height:20px"></i>'
      : [['l', 30, 7], ['l', 44, 13], ['l', 60, 13], ['r', 48, 20]].map(([s, t, hh]) => `<i class="bn ${s}" style="top:calc(var(--u)*${t});height:calc(var(--u)*${hh})"></i>`).join('');
    h += `<div class="fr"><div class="sc"><div class="ls" style="background:${d.wall}"><div class="lsd">${DATE}</div><div class="lst">9:41</div>`;
    if (id === 'you') h += `<div class="wdg"><div class="wk">Commissions today</div><div class="wv">+${money(P.you.today)}</div></div>`;
    h += '<div class="nl"></div><div class="hi"></div></div><div class="glow"></div>' + (tb ? '' : '<div class="isl"></div>') + '<div class="bt"></div><div class="off"></div></div><div class="gl"></div></div>';
    return h;
  };

  class NetFlow extends HTMLElement {
    connectedCallback() { if (this._on) return; this._on = true; setTimeout(() => { if (this._on) this._build(); }, 0); }
    disconnectedCallback() { this._on = false; this._stop && this._stop(); }
    _build() {
      this._stop && this._stop();
      const { D, LB } = mk(this.getAttribute('data-dir') || 'up');
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      const CTL = this.hasAttribute('controls');
      /* touch screens: no grain, the glow at the colour's front without blending, the light stripes without blur (the
         blur of the slab's layers repainted every frame was most of a phone's time; the look barely changes) */
      const lite = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
      this.classList.toggle('lite', lite);
      root.innerHTML = `<style>${CSS}</style><div class="fit${CTL ? ' wc' : ''}"><div class="stage"><div class="world">${UNDER}<div class="face" style="clip-path:${FACECP}"><div class="burn" style="background:${BG}"><div class="bclear" style="left:${CX0 + CBV}px;top:${CY0 + CBV}px;width:${CW - 2 * CBV}px;height:${CHH - 2 * CBV}px"></div></div><div class="emb"></div><div class="grain"></div></div><div class="bevlit">${LITSVG}</div><div class="over">${OVER}</div></div></div></div>${CTL ? CTLHTML : ''}`;
      const stage = root.querySelector('.stage'), world = root.querySelector('.world'), burnEl = root.querySelector('.burn'), emb = root.querySelector('.emb'), bevLit = root.querySelector('.bevlit');
      const div = (cls, parent, css) => { const d = document.createElement('div'); d.className = cls; if (css) d.style.cssText = css; parent.appendChild(d); return d; };
      const labV = {};
      LB.forEach(L => { const d = div('lab' + (L.big ? ' big' : ''), burnEl, `left:${L.x}px;top:${L.y}px`); d.innerHTML = `<div class="a" style="color:${L.ink}">${L.k}</div>` + (L.n ? `<div class="n" style="color:${L.ink}">${L.n}</div>` : '') + `<div class="s" style="color:${L.sub}">${L.s}</div>` + (L.v ? `<div class="v" style="color:${L.vc}">${L.v}</div>` : ''); labV[L.id] = d.querySelector('.n'); });

      const dl = div('devs', world), DV = {};
      for (const id in D) {
        const d = D[id], isCl = /^c\d$/.test(id);
        let css = `left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px;--r:${d.r}deg;--u:${d.u.toFixed(3)}px`;
        if (isCl) css += `;z-index:${d.z};transform-origin:50% 100%`;
        const el = div(`dv ${d.k} ${d.fin}` + (isCl ? ' tap lift' : '') + (id === 'you' ? ' hw' : '') + (d.k === 'ph' && d.w < 150 ? ' sm' : ''), dl, css);
        el.innerHTML = devHTML(id, d);
        DV[id] = { el, nl: el.querySelector('.nl'), wv: el.querySelector('.wv') };
        if (isCl) el.addEventListener('click', () => play(+id[1]));
      }
      const emb2 = div('emb', world);
      let today = P.you.today;
      const gr = root.querySelector('.face .grain'), G = grain(); let gi = 0; gr.style.opacity = '.05';

      /* the size (see the top): Ww = how much of the glass's 1280px shows, s = the scale; camX = the window's left edge */
      let Ww = 1280, s = 1, camX = 0;
      const place = () => { const x = Math.max(0, Math.min(1280 - Ww, camX)); stage.style.transform = `translate(${(-x * s).toFixed(2)}px,0) scale(${s.toFixed(5)})`; };
      const doFit = () => {
        const w = this.clientWidth || 1280;
        Ww = Math.min(1280, Math.max(520, w / (w < 600 ? 0.75 : 0.7))); s = w / Ww;
        const h = Math.round(720 * s) + (CTL ? 76 : 0);
        if (this._h !== h) { this._h = h; this.style.height = h + 'px'; }
        this.classList.toggle('nar', w < 600);
        place();
      };
      const ro = new ResizeObserver(doFit); ro.observe(this); doFit();

      const BS = 3.5, B = { v: -10, a: -10, b: -10, t: 1, d: 1 };
      const paint = () => {
        const m = `linear-gradient(90deg,#000 ${(B.v - BS).toFixed(2)}%,transparent ${(B.v + BS).toFixed(2)}%)`;
        burnEl.style.webkitMaskImage = m; burnEl.style.maskImage = m; bevLit.style.webkitMaskImage = m; bevLit.style.maskImage = m;
        const md = `linear-gradient(90deg,#000 ${(B.v - 1).toFixed(2)}%,transparent ${(B.v + 2).toFixed(2)}%)`;
        dl.style.webkitMaskImage = md; dl.style.maskImage = md;
        const e = B.t < 1 ? Math.sin(Math.PI * B.t) : 0;
        emb.style.left = emb2.style.left = B.v + '%'; emb.style.opacity = e.toFixed(3); emb2.style.opacity = (e * 0.7).toFixed(3);
      };
      const ign = k => { B.a = B.v; B.b = STOP[k][0]; B.t = 0; B.d = STOP[k][1]; };
      const reset = () => { B.v = B.a = B.b = -10; B.t = 1; burnEl.style.transition = bevLit.style.transition = 'none'; burnEl.style.opacity = bevLit.style.opacity = 1; paint(); };

      const timers = [], later = (ms, f) => timers.push({ at: t + ms / 1000, f });
      const tweens = [], tween = (from, to, dur, set) => tweens.push({ from, to, dur, t: 0, set });
      const resetLists = () => { for (const id in DV) DV[id].nl.innerHTML = (OLD[id] || []).map(n => nfHTML(n)).join(''); };
      const notify = (id, n) => {
        const box = DV[id].nl; box.insertAdjacentHTML('afterbegin', nfHTML(n, true));
        const f = box.firstElementChild; requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('new')));
      };
      const ping = (id, n, cb) => {
        const el = DV[id].el; el.classList.add('on', 'hot'); later(1400, () => el.classList.remove('hot'));
        later(340, () => { notify(id, n); cb && cb(); });
      };
      const plan = k => {
        const c = 'c' + k, nm = P[c].name;
        return {
          end: 11.4,
          ev: [[0, () => { labV.cl.textContent = nm; ign('c'); }], [1.7, () => ign('l2')], [3.5, () => ign('l1')], [5.3, () => ign('you')]],
          hit: [
            [D[c].th, () => ping(c, NOTE.c(nm))],
            [HIT.l2, () => ping('l2', NOTE.l2(nm))],
            [HIT.l1, () => ping('l1', NOTE.l1(nm))],
            [HIT.you, () => ping('you', NOTE.you(nm), () => { const t0 = today; today += 1.2; tween(t0, today, 1.0, x => { DV.you.wv.textContent = '+' + money(x); }); })]
          ]
        };
      };
      const SEQ = [1, 0, 2];
      let cur = null, t = 0, si = 0, gap = 1.0, fired = 0, hf = 0, curK = 1, paused = false, holdAt = null;
      const clearRun = () => {
        for (const id in DV) DV[id].el.classList.remove('on', 'hot');
        B.t = 1; emb.style.opacity = 0; emb2.style.opacity = 0;
        burnEl.style.transition = bevLit.style.transition = 'opacity 1s'; burnEl.style.opacity = bevLit.style.opacity = 0;
        dl.style.transition = 'opacity 1s'; dl.style.opacity = 0;
      };
      const begin = k => { timers.length = 0; tweens.length = 0; for (const id in DV) DV[id].el.classList.remove('on', 'hot'); today = P.you.today; DV.you.wv.textContent = '+' + money(today); curK = k; reset(); resetLists(); dl.style.transition = 'none'; dl.style.opacity = 1; cur = plan(k); t = 0; fired = 0; hf = 0; };
      const play = k => { timers.length = 0; clearRun(); begin(k); };
      const SC = [{ a: 0, b: 1.7, h: 1.65 }, { a: 1.7, b: 3.5, h: 3.45 }, { a: 3.5, b: 5.3, h: 5.25 }, { a: 5.3, b: 11.4, h: 8.2 }];
      const seek = tt => { begin(curK); let n = 0; while (t < tt - 1e-4 && n++ < 1500) frame(Math.min(1 / 30, tt - t)); };
      const sceneAt = () => { if (!cur) return 3; let c = 0; SC.forEach((s, i) => { if (t >= s.a) c = i; }); return c; };
      const go = i => { seek(SC[i].a); holdAt = SC[i].h; paused = false; };
      const nextScene = () => { const c = sceneAt(); if (cur && c < 3) go(c + 1); else { clearRun(); begin(SEQ[si++ % SEQ.length]); holdAt = SC[0].h; paused = false; } };
      let ui = () => {};
      if (CTL) {
        const scEl = root.querySelector('.scn'), tabs = [...root.querySelectorAll('.tab')], fills = tabs.map(x => x.querySelector('.bar b')), pp = root.querySelector('.pp');
        const cap = root.querySelector('.cap'); let capC = -1;   /* narrow: the scene's name above the four bars */
        pp.addEventListener('click', () => { if (paused) { paused = false; holdAt = null; } else paused = true; });
        root.querySelector('.nx').addEventListener('click', nextScene);
        let down = null, moved = false;
        const pos = e => { const r = scEl.getBoundingClientRect(), fi = sat((e.clientX - r.left) / r.width) * 4, i = Math.min(3, Math.floor(fi)); return { i, fr: Math.min(1, fi - i) }; };
        scEl.addEventListener('pointerdown', e => { down = e.clientX; moved = false; scEl.setPointerCapture(e.pointerId); });
        scEl.addEventListener('pointermove', e => { if (down == null) return; if (Math.abs(e.clientX - down) > 4) moved = true; if (moved) { const { i, fr } = pos(e); seek(SC[i].a + fr * (SC[i].b - SC[i].a)); paused = true; holdAt = null; } });
        scEl.addEventListener('pointerup', e => { if (down != null && !moved) go(pos(e).i); down = null; });
        ui = () => {
          const c = sceneAt();
          if (c !== capC) { capC = c; cap.innerHTML = tabs[c].querySelector('.hd').innerHTML; }
          tabs.forEach((tb, i) => { const s = SC[i], f = !cur ? 1 : sat((t - s.a) / (s.b - s.a)); fills[i].style.width = (f * 100).toFixed(1) + '%'; tb.classList.toggle('cur', i === c); });
          pp.classList.toggle('paused', paused); pp.setAttribute('aria-label', paused ? 'Play' : 'Pause');
        };
      }
      let gt = 0;
      const frame = dt => {
        if (!lite) gt += dt; if (gt > 0.083) { gt = 0; gr.style.backgroundImage = G[gi = (gi + 1) % G.length]; }
        for (let i = tweens.length - 1; i >= 0; i--) { const tw = tweens[i]; tw.t += dt; const q = sat(tw.t / tw.dur); tw.set(tw.from + (tw.to - tw.from) * eo(q)); if (q >= 1) tweens.splice(i, 1); }
        if (B.t < 1) { B.t = Math.min(1, B.t + dt / B.d); B.v = B.a + (B.b - B.a) * eio(B.t); paint(); }
        /* the window follows the colour's front, keeping it a little right of its middle */
        if (Ww < 1280) { const tg = Math.max(0, Math.min(1280 - Ww, B.v * 12.8 - Ww * 0.62)); camX += (tg - camX) * (1 - Math.exp(-dt * 3.2)); place(); }
        if (!cur) { gap -= dt; if (gap <= 0) begin(SEQ[si++ % SEQ.length]); return; }
        t += dt;
        if (timers.length) { const due = timers.filter(x => t >= x.at); due.forEach(x => timers.splice(timers.indexOf(x), 1)); due.forEach(x => x.f()); }
        while (fired < cur.ev.length && t >= cur.ev[fired][0]) { cur.ev[fired][1](); fired++; }
        while (hf < cur.hit.length && B.v >= cur.hit[hf][0]) { cur.hit[hf][1](); hf++; }
        if (t >= cur.end) { clearRun(); cur = null; gap = 1.4; }
      };
      reset(); resetLists();
      /* reduce motion: one still picture, the last scene (every tier paid); the scenes can still be picked */
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { begin(1); seek(SC[3].h); paused = true; }
      let raf = 0, last = 0, running = false;
      const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) frame(dt); if (holdAt != null && cur && t >= holdAt) { paused = true; holdAt = null; } ui(); };
      const run = on => { if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); };
      const io = new IntersectionObserver(es => { const v = es[0].isIntersecting; this.classList.toggle('vis', v); run(v); }, { threshold: 0 }); io.observe(this);
      this._advance = sec => { for (let i = 0; i < sec * 30; i++) frame(1 / 30); };
      this.play = play; this._state = () => ({ t: +t.toFixed(3), paused, holdAt, cur: !!cur, sc: sceneAt(), B: +B.v.toFixed(1), hf, fired, q: timers.length });
      this._stop = () => { run(false); io.disconnect(); ro.disconnect(); };
    }
  }
  customElements.define('net-flow', NetFlow);
})();

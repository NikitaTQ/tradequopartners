/* Partner Network: "Your next partners are already out there." (owner's design "partner radar", 14 December 2026).
 *
 * The picture is the owner's own (tools/network/radar-src/design.webp), cut into layers by tools/network/radar_scene.py
 * (site/assets/network/radar/): the dial without its sweep, pins and cards (base), the sweep seen from above (the beam
 * and its red glow, as a red light), the YOU hub. Here the sweep is laid back into the picture's perspective (the
 * dial's plane: matrix3d of H, the plane-to-picture map the cutter found from the rim's long red ticks) and turned
 * round the hub, one turn in 10 s. The six pins stand where the picture has them (their dots and rings drawn on the
 * plane, their lines and cards on the picture); when the beam passes one, that partner is found: its card opens
 * ("PARTNER FOUND", the kind's channels), red corners close on it and on its pin, its pin pulses, and the count at
 * the foot ("PARTNERS FOUND n / 6") moves on. The first frame is the picture's own: the beam just past the channel
 * owners, found, 1 / 6. The educators' pin is dark, as in the picture, until it is found.
 *
 * Wide screens: the design's 1499 x 1049 stage (its top, the heading's room, left to the page's heading above), as
 * wide as the screen allows. Narrower than 900px: the dial alone, the found card at its own size over it, the foot
 * under it. <net-radar data-c0="Title|channel|channel" ... data-c5 data-found data-scan data-count>: the kinds (c0 the
 * educators, c1 channel owners, c2 finance creators, c3 IBs at other brokers, c4 strategy providers, c5 top clients)
 * and the words, in the page's language. Off screen it stands still; with reduced motion, the picture's own frame. */
(() => {
  if (customElements.get('net-radar')) return;
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const ROOT = SRC.replace(/js\/net-radar\.js.*$/, '');
  const AV = '?v=20261214';                     /* the layers' version (/assets/ is cached for a year): bump with them */
  const IMG = (n) => ROOT + 'network/radar/' + n + '.webp' + AV;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* from radar.json (the cutter) */
  const SW = 1499, SH = 1049;
  const H = [[1.4149877017434325, -0.2640844740489048, 740.3409566503448], [0.02044830366887617, 0.43793950877888177, 599.5], [3.4108930223313044e-05, -0.00035567103527743056, 1.0]];
  const SWEEP = { box: [-4.0, -391.5, 351.0, 543.5], angle: 35.9 };
  const HUB = [667, 524, 139, 127];
  /* the pins, in the order the beam meets them from the picture's frame on: [kind (data-c<k>), icon, dot (picture px),
     plane (u, v), angle, card box in the picture (x0, y0, x1, y1)] */
  const PINS = [
    [1, 'radio', [944.0, 424.0], [162.82, -299.75], 28.51, [805, 251, 1143, 341]],
    [2, 'play', [1181.5, 603.2], [320.26, 5.73], 91.03, [1088, 437, 1372, 502]],
    [3, 'case', [953.5, 760.0], [141.83, 227.71], 148.08, [835, 619, 1137, 684]],
    [4, 'sliders', [502.0, 734.0], [-158.79, 191.37], 219.68, [352, 607, 641, 672]],
    [5, 'users', [266.0, 576.5], [-341.65, -35.35], 275.91, [128, 420, 388, 485]],
    [0, 'cap', [497.5, 443.0], [-189.98, -261.1], 323.96, [354, 286, 642, 351]]
  ];
  const DARK = 5;                                /* the educators' pin: dark until found (as in the picture) */
  const PERIOD = 10;                             /* one turn, seconds */
  /* the stage's part shown on wide screens: the cards' and the foot's box (from the found card's corners down); its width
     follows the screen's height, then 80% of that (owner's wish, 14 December 2026: the block at 80% of its size), so
     717-896px */
  const WIDE = { x0: 96, x1: 1404, y0: 200, y1: 1040, min: 717, max: 896, k: 0.8 };   /* y0: room for the found card's corners at its larger words */
  const NARROW = { x0: 140, x1: 1360, y0: 338, y1: 985 };

  const M = (() => {
    const T = [[1, 0, -500], [0, 1, -500], [0, 0, 1]];
    const m = H.map((r) => [0, 1, 2].map((j) => r[0] * T[0][j] + r[1] * T[1][j] + r[2] * T[2][j]));
    return 'matrix3d(' + [m[0][0], m[1][0], 0, m[2][0], m[0][1], m[1][1], 0, m[2][1], 0, 0, 1, 0, m[0][2], m[1][2], 0, m[2][2]].map((v) => +v.toFixed(10)).join(',') + ')';
  })();

  const ICON = {
    cap: '<path d="M2 9.2 12 4.5l10 4.7-10 4.7z"/><path d="M6.2 11.3v4.6c0 1.5 2.6 3 5.8 3s5.8-1.5 5.8-3v-4.6"/>',
    users: '<circle cx="9" cy="8.2" r="3.3"/><path d="M3.2 19.2c.6-3.3 2.9-5.2 5.8-5.2s5.2 1.9 5.8 5.2"/><path d="M15.4 5.2a3 3 0 0 1 0 6"/><path d="M17.4 14.3c2 .5 3.2 2.2 3.5 4.9"/>',
    radio: '<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M8.5 8.5a5 5 0 0 0 0 7"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    play: '<rect x="2.8" y="5" width="18.4" height="14" rx="3.4"/><path d="M10.3 9.4v5.2l4.4-2.6z"/>',
    sliders: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="#fff"/><circle cx="15" cy="12" r="2" fill="#fff"/><circle cx="8.5" cy="17" r="2" fill="#fff"/>',
    case: '<rect x="3" y="7.2" width="18" height="12.3" rx="2.6"/><path d="M9 7.2V5.6c0-.9.6-1.5 1.5-1.5h3c.9 0 1.5.6 1.5 1.5v1.6"/><path d="M3 12.4h18"/>'
  };

  const CSS = `:host{display:block;position:relative;font-family:'TQ Exo',system-ui,sans-serif;color:#0B0B0D;-webkit-user-select:none;user-select:none}
.fit{position:relative;width:100%;overflow:hidden}
.stage{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;transform-origin:0 0}
.pic{position:absolute;inset:0;opacity:0;transition:opacity .5s ease}
.fade{position:absolute;pointer-events:none}
.on .pic{opacity:1}
.base{position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;display:block}
.plane{position:absolute;left:0;top:0;width:1000px;height:1000px;transform-origin:0 0;pointer-events:none}
.sw{position:absolute;left:500px;top:500px;width:0;height:0;will-change:transform}
.bm{position:absolute;left:-1.4px;top:-381px;width:2.8px;height:317px;border-radius:2px;transform-origin:1.4px 381px;transform:rotate(${SWEEP.angle}deg);
 background:linear-gradient(180deg,#fff8f8 0,#ffd3d5 6%,#ff9ca0 45%,#ff7d82 100%);box-shadow:0 0 2px .5px rgba(255,120,125,.9),0 0 8px 2.5px rgba(255,50,58,.55),0 0 22px 7px rgba(231,19,27,.18)}
.sw img{position:absolute;left:${SWEEP.box[0]}px;top:${SWEEP.box[1]}px;width:${SWEEP.box[2]}px;height:${SWEEP.box[3]}px;display:block}
.hub{position:absolute;left:${HUB[0]}px;top:${HUB[1]}px;width:${HUB[2]}px;height:${HUB[3]}px;display:block}
.p{position:absolute;width:0;height:0;--c:#E7131B;--cr:231,19,27}
.p.dark:not(.found){--c:#151517;--cr:21,21,23}
.p i{position:absolute;border-radius:50%;transform:translate(-50%,-50%);left:0;top:0}
.p .g{width:96px;height:96px;background:radial-gradient(closest-side,rgba(var(--cr),.2),rgba(var(--cr),.07) 60%,rgba(var(--cr),0));transition:opacity .4s}
.p.dark:not(.found) .g{opacity:.35}
.p .r1{width:38px;height:38px;border:1.6px solid rgba(var(--cr),.62)}
.p .r2{width:62px;height:62px;border:1.2px solid rgba(var(--cr),.3)}
.p .r3{width:84px;height:84px;border:1px solid rgba(var(--cr),.22);opacity:0;transition:opacity .4s}
.p.found .r3{opacity:1}
.p.found .g{background:radial-gradient(closest-side,rgba(var(--cr),.34),rgba(var(--cr),.12) 60%,rgba(var(--cr),0))}
.dot{position:absolute;width:13px;height:10px;margin:-5px 0 0 -6.5px;border-radius:50%;background:radial-gradient(60% 60% at 40% 35%,#ff5a60,#E7131B 55%,#b80d14);box-shadow:0 0 0 2.4px #fff,0 1px 2px 2.6px rgba(0,0,0,.14),0 0 10px 3px rgba(231,19,27,.25);transition:background .35s,box-shadow .35s}
.dot.dark:not(.found){background:radial-gradient(60% 60% at 40% 35%,#4a4a4f,#151517 60%);box-shadow:0 0 0 2.4px #fff,0 1px 2px 2.6px rgba(0,0,0,.16)}
.dot.found{box-shadow:0 0 0 2.4px #fff,0 1px 2px 2.6px rgba(0,0,0,.14),0 0 16px 6px rgba(231,19,27,.45)}
.p .pu{width:100px;height:100px;border:1.6px solid rgba(var(--cr),.7);opacity:0;transform:translate(-50%,-50%) scale(.16)}
.p.found .pu{animation:pu 1.6s cubic-bezier(.2,.7,.3,1) infinite}
@keyframes pu{0%{transform:translate(-50%,-50%) scale(.16);opacity:.8}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}
.ln{position:absolute;width:2px;margin-left:-1px;background:#E7131B;transition:background .35s}
.ln.dark:not(.found){background:#151517}
.ln::before{content:'';position:absolute;left:-2px;top:-3px;width:6px;height:6px;border-radius:50%;background:inherit}
.pb{position:absolute;width:66px;height:48px;margin:-24px 0 0 -33px;opacity:0;transform:scale(1.25);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.pb.on{opacity:1;transform:none}
.k{position:absolute;width:10px;height:10px;border:0 solid #E7131B}
.k.tl{left:0;top:0;border-width:2px 0 0 2px}.k.tr{right:0;top:0;border-width:2px 2px 0 0}.k.bl{left:0;bottom:0;border-width:0 0 2px 2px}.k.br{right:0;bottom:0;border-width:0 2px 2px 0}
.card{position:absolute;box-sizing:border-box;display:flex;align-items:center;height:calc(65px * var(--tk,1));padding:0 22px 0 18px;border-radius:16px;white-space:nowrap;
 background:rgba(255,255,255,.95);
 border:1.5px solid rgba(255,255,255,.95);box-shadow:0 14px 30px -16px rgba(20,24,32,.32),0 2px 6px rgba(20,24,32,.05);
 transition:height .4s cubic-bezier(.2,.8,.2,1),border-color .35s,box-shadow .35s,padding .4s}
.nt .card,.nt .card *{transition:none!important}
.card svg{flex:none;width:34px;height:34px;fill:none;stroke:#111;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:#111;transition:width .4s,height .4s,stroke .35s}
.card .sep{flex:none;width:1px;height:34px;margin:0 16px 0 18px;background:rgba(17,17,17,.13);transition:height .4s,margin .4s}
.card .tx{display:flex;flex-direction:column;justify-content:center}
.card .e,.card .s{max-height:0;opacity:0;overflow:hidden;transition:max-height .4s cubic-bezier(.2,.8,.2,1),opacity .3s}
.card .e{font-size:calc(13px * var(--tk,1));font-weight:700;letter-spacing:.22em;line-height:1.3;color:#E7131B}
.card .t{font-size:calc(22px * var(--tk,1));font-weight:700;line-height:1.2;letter-spacing:-.012em;color:#0B0B0D;transition:font-size .4s}
.card .s{font-size:calc(17px * var(--tk,1));line-height:1.35;color:#4B4E55}
.card.found{height:calc(90px * var(--tk,1));padding:0 26px 0 22px;border-color:#E7131B;box-shadow:0 16px 36px -16px rgba(231,19,27,.5),0 0 0 4px rgba(231,19,27,.06)}
.card.found svg{width:44px;height:44px;stroke:#E7131B;color:#E7131B}
.card.found .sep{height:50px;margin:0 16px 0 20px}
.card.found .e,.card.found .s{max-height:calc(24px * var(--tk,1));opacity:1}
.card.found .t{font-size:calc(23px * var(--tk,1))}
.card .cb{position:absolute;inset:-9px;opacity:0;transform:scale(1.06);transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.card.found .cb{opacity:1;transform:none}
.card .cb .k{width:17px;height:17px;border-width:0}
.card .cb .k.tl{border-width:3px 0 0 3px}.card .cb .k.tr{border-width:3px 3px 0 0}.card .cb .k.bl{border-width:0 0 3px 3px}.card .cb .k.br{border-width:0 3px 3px 0}
.foot{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;pointer-events:none}
.foot .sc,.foot .ct{display:flex;align-items:center;gap:14px;font-size:calc(15px * var(--tk,1));font-weight:500;letter-spacing:.3em;color:#26272B;text-transform:uppercase}
.foot .sc b{width:12px;height:12px;border-radius:50%;background:#E7131B;box-shadow:0 0 10px rgba(231,19,27,.6);animation:bl 1.4s ease-in-out infinite}
@keyframes bl{50%{opacity:.25}}
.foot .ct em{font-style:normal;font-size:calc(30px * var(--tk,1));font-weight:600;letter-spacing:.06em;color:#E7131B;font-variant-numeric:tabular-nums}
.narrow .card:not(.found),.narrow .ln{display:none}
.narrow .foot{flex-direction:column;justify-content:flex-end;gap:4px}
.narrow .foot .sc,.narrow .foot .ct{font-size:11px;letter-spacing:.18em;gap:8px}
.narrow .foot .sc b{width:8px;height:8px}
.narrow .foot .ct em{font-size:20px;color:#C90F18}
@media (prefers-reduced-motion: reduce){.p.found .pu,.foot .sc b{animation:none}.card,.card *,.pb,.ln{transition:none!important}}`;

  class NetRadar extends HTMLElement {
    connectedCallback() {
      if (this._root) return;
      const R = this._root = this.attachShadow({ mode: 'open' });
      const kinds = [0, 1, 2, 3, 4, 5].map((i) => (this.getAttribute('data-c' + i) || '').split('|'));
      const found = this.getAttribute('data-found') || 'PARTNER FOUND';
      const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const pins = PINS.map(([k, ic, dot, uv], i) => '<div class="p' + (i === DARK ? ' dark' : '') + '" style="left:' + (500 + uv[0]) + 'px;top:' + (500 + uv[1]) + 'px"><i class="g"></i><i class="r3"></i><i class="r2"></i><i class="r1"></i><i class="pu"></i></div>').join('');
      const dots = PINS.map(([k, ic, dot], i) => '<i class="dot' + (i === DARK ? ' dark' : '') + '" style="left:' + dot[0] + 'px;top:' + dot[1] + 'px"></i>').join('');
      const lines = PINS.map(([k, ic, dot, uv, a, box], i) => '<div class="ln' + (i === DARK ? ' dark' : '') + '" style="left:' + dot[0] + 'px;top:' + box[3] + 'px;height:' + (dot[1] - 4 - box[3]) + 'px"></div>').join('');
      const cards = PINS.map(([k, ic, dot, uv, a, box]) => {
        const [t, ...subs] = kinds[k];
        const ratio = (dot[0] - box[0]) / (box[2] - box[0]);
        return '<div class="card" data-l="' + dot[0] + '" data-b="' + (SH - box[3]) + '" data-tf="translateX(' + (-ratio * 100).toFixed(2) + '%)" style="left:' + dot[0] + 'px;bottom:' + (SH - box[3]) + 'px;transform:translateX(' + (-ratio * 100).toFixed(2) + '%)">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[ic] + '</svg><span class="sep"></span><span class="tx"><span class="e">' + esc(found) + '</span><span class="t">' + esc(t || '') + '</span><span class="s">' + subs.map(esc).join(' · ') + '</span></span>' +
          '<span class="cb" aria-hidden="true"><i class="k tl"></i><i class="k tr"></i><i class="k bl"></i><i class="k br"></i></span></div>';
      }).join('');
      R.innerHTML = '<style>' + CSS + '</style><div class="fit"><div class="stage">' +
        '<div class="pic"><img class="base" alt="" decoding="async"><div class="plane" style="transform:' + M + '"><div class="sw"><img alt="" decoding="async"><i class="bm"></i></div>' + pins + '</div><img class="hub" alt="" decoding="async"></div>' +
        '<i class="fade fl"></i><i class="fade fr"></i><i class="fade ft"></i><i class="fade fb"></i><i class="fade fe"></i>' + lines + dots + '<div class="pb"><i class="k tl"></i><i class="k tr"></i><i class="k bl"></i><i class="k br"></i></div>' + cards +
        '</div><div class="foot"><span class="sc"><b></b>' + esc(this.getAttribute('data-scan') || 'SCANNING FOR PARTNERS') + '</span><span class="ct">' + esc(this.getAttribute('data-count') || 'PARTNERS FOUND') + ' <em>1 / 6</em></span></div></div>';
      const $ = (s) => R.querySelector(s), $$ = (s) => [...R.querySelectorAll(s)];
      this.fit = $('.fit'); this.stage = $('.stage'); this.pic = $('.pic'); this.foot = $('.foot'); this.num = $('.foot em');
      this.sw = $('.sw'); this.pb = $('.pb');
      this.pinEls = $$('.p'); this.lineEls = $$('.ln'); this.cardEls = $$('.card'); this.dotEls = $$('.dot');
      this.cur = -1; this.T = 0;
      this.setFound(0);
      this.frame(0);
      new ResizeObserver(() => this.layout()).observe(this);
      let rq = 0;
      addEventListener('resize', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; this.layout(); }); });   /* its size follows the screen's height too */
      this.layout();
      if (document.fonts) document.fonts.ready.then(() => this.layout());   /* the cards' widths in their own face */
      const load = () => {
        if (this._loaded) return; this._loaded = true;
        const ims = [[$('.base'), 'base'], [$('.sw img'), 'sweep'], [$('.hub'), 'hub']];
        Promise.all(ims.map(([el, n]) => new Promise((ok) => { el.onload = el.onerror = ok; el.src = IMG(n); })))
          .then(() => { this.fit.classList.add('on'); this.live = true; this.kick(); });
      };
      /* the layers come when the block is 600px away; it turns only while it is on screen */
      this.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(); }), { rootMargin: '600px 0px' });
      this.io2 = new IntersectionObserver((es) => es.forEach((e) => { this.vis = e.isIntersecting; if (this.vis) this.kick(); }));
      this.io.observe(this); this.io2.observe(this);
      this.onVis = () => this.kick();
      document.addEventListener('visibilitychange', this.onVis);
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.io) { this.io.disconnect(); this.io2.disconnect(); } document.removeEventListener('visibilitychange', this.onVis); }

    /* partner i (in the beam's order) found: its card opens, the corners close on it and on its pin, the count moves on */
    setFound(i) {
      if (i === this.cur) return;
      this.cur = i;
      this.pinEls.forEach((el, j) => el.classList.toggle('found', j === i));
      this.lineEls.forEach((el, j) => el.classList.toggle('found', j === i));
      this.dotEls.forEach((el, j) => el.classList.toggle('found', j === i));
      this.cardEls.forEach((el, j) => el.classList.toggle('found', j === i));
      const dot = PINS[i][2];
      this.pb.classList.remove('on');
      this.pb.style.left = dot[0] + 'px'; this.pb.style.top = dot[1] + 'px';
      void this.pb.offsetWidth;
      this.pb.classList.add('on');
      this.num.textContent = (i + 1) + ' / 6';
      if (this.narrow) this.placeNarrowCard();
    }
    kick() {
      if (this.raf || REDUCE || !this.live || !this.vis || document.hidden) return;
      this.last = performance.now();
      const loop = (now) => {
        if (!this.vis || document.hidden) { this.raf = 0; return; }
        const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
        this.frame(dt);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
    /* the beam's angle; the found partner is the last one it has passed */
    frame(dt) {
      this.T += dt;
      const th = (SWEEP.angle + 360 * this.T / PERIOD) % 360;
      this.sw.style.transform = 'rotate(' + (th - SWEEP.angle).toFixed(2) + 'deg)';
      let f = PINS.length - 1;
      for (let j = 0; j < PINS.length; j++) {
        const a = PINS[j][4], b = PINS[(j + 1) % PINS.length][4];
        const inside = a < b ? th >= a && th < b : th >= a || th < b;
        if (inside) { f = j; break; }
      }
      this.setFound(f);
    }
    layout() {
      const W = this.clientWidth; if (!W) return;
      this.narrow = W < 900;
      this.fit.classList.add('nt');   /* the words take their size at once, so the cards are measured at it */
      this.fit.classList.toggle('narrow', this.narrow);
      if (!this.narrow) {
        const cw = WIDE.x1 - WIDE.x0, ch = WIDE.y1 - WIDE.y0;
        const wv = Math.min(W, Math.max(WIDE.min, Math.min(WIDE.max, (innerHeight - 300) * cw / ch * WIDE.k)));
        const s = wv / cw, x = -WIDE.x0 * s;
        this.s = s;
        /* the cards' and the foot's words stay readable on the smaller box: up to 1.3 times the design's size */
        this.fit.style.setProperty('--tk', Math.min(1.3, Math.max(1, 0.75 / s)).toFixed(3));
        Object.assign(this.fit.style, { width: wv.toFixed(1) + 'px', margin: '0 auto', height: (ch * s).toFixed(1) + 'px' });   /* the box clips the picture */
        this.stage.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (-WIDE.y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
        /* and an oval round the dial, so the box's corners do not show (owner, 25 Dec 2026) */
        Object.assign(this._root.querySelector('.fe').style, { display: '', left: WIDE.x0 - 2 + 'px', top: '226px', width: WIDE.x1 - WIDE.x0 + 4 + 'px', height: WIDE.y1 - 224 + 'px', background: 'radial-gradient(closest-side,rgba(233,234,236,0) 84%,rgba(233,234,236,.35) 92%,#E9EAEC 103%)' });
        this.fades(WIDE.x0, WIDE.x1, 228, WIDE.y1, 110, 44, 30);   /* (the picture's own words end at 215: covered) */
        /* the foot: at the design's height, along the box's edges, on the stage's scale */
        Object.assign(this.foot.style, { left: (x + (WIDE.x0 + 26) * s).toFixed(1) + 'px', right: 'auto', top: ((1003 - WIDE.y0) * s).toFixed(1) + 'px', bottom: 'auto', transform: 'translateY(-50%) scale(' + s.toFixed(5) + ')', transformOrigin: '0 50%', width: (cw - 52) + 'px', padding: '0' });
        this.cardEls.forEach((el) => this.home(el));
      } else {
        const s = W / (NARROW.x1 - NARROW.x0), top = 104, x = -NARROW.x0 * s;
        this.s = s;
        Object.assign(this.fit.style, { width: '100%', margin: '0' });
        this.fit.style.setProperty('--tk', '1');
        const dialH = (NARROW.y1 - NARROW.y0) * s;
        this.fit.style.height = (top + dialH + 62).toFixed(1) + 'px';
        this.stage.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (top - NARROW.y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
        this._root.querySelector('.fe').style.display = 'none';
        this.fades(NARROW.x0, NARROW.x1, NARROW.y0 - 30, SH, 30, 120, 150);   /* phones: longer fades top and foot (owner, 24 Dec 2026: the picture showed its edges) */
        Object.assign(this.foot.style, { left: '16px', right: '16px', top: 'auto', bottom: '8px', transform: 'none', width: 'auto' });
        this.narrowTop = top;
        this.placeNarrowCard();
      }
      void this.fit.offsetWidth; this.fit.classList.remove('nt');
    }
    /* the picture's edges fade into the section's grey (#E9EAEC): bands of it over the picture, under the cards */
    fades(x0, x1, y0, y1, fx, fy, fb) {
      const g = (dir) => 'linear-gradient(' + dir + ',#E9EAEC,rgba(233,234,236,0))';
      const set = (el, l, t, w, h, dir) => Object.assign(el.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', background: g(dir) });
      const R = this._root;
      set(R.querySelector('.fl'), x0 - 2, y0 - 2, fx, y1 - y0 + 4, 'to right');
      set(R.querySelector('.fr'), x1 - fx + 2, y0 - 2, fx, y1 - y0 + 4, 'to left');
      /* the top band also covers all above the box (on phones the room over the dial for the card: the picture's own
         heading must not show there) */
      set(R.querySelector('.ft'), x0 - 2, -2, x1 - x0 + 4, y0 + fy, 'to bottom');
      R.querySelector('.ft').style.background = 'linear-gradient(to bottom,#E9EAEC ' + (y0 + 2) + 'px,rgba(233,234,236,0))';
      set(R.querySelector('.fb'), x0 - 2, y1 - fb + 2, x1 - x0 + 4, Math.max(fb, 0), 'to top');
    }
    /* narrow screens: the found card at its own size over the dial, centred */
    placeNarrowCard() {
      const s = this.s;
      this.cardEls.forEach((el) => {
        if (!el.classList.contains('found')) return;
        /* the card lives on the stage (scaled): undo its scale, centre it on the screen over the dial */
        const W = this.clientWidth;
        el.style.transform = 'translateX(-50%) scale(' + (0.84 / s).toFixed(4) + ')';
        el.style.transformOrigin = '50% 100%';
        el.style.left = ((W / 2 + NARROW.x0 * s) / s).toFixed(1) + 'px';
        el.style.bottom = (SH - (NARROW.y0 - 14 / s)) + 'px';
      });
      this.cardEls.forEach((el) => { if (!el.classList.contains('found')) this.home(el); });
    }
    /* a card where the picture has it */
    home(el) {
      /* on the wide box its words are larger than the picture's: a card that would pass the box's edge moves in
         (with room for the found card, 33px wider, and its corners) */
      const l = +el.dataset.l, w = el.offsetWidth + (el.classList.contains('found') ? 0 : 33), x = l + parseFloat(el.dataset.tf.slice(11)) / 100 * w;
      const dx = this.narrow ? 0 : Math.max(0, WIDE.x0 + 14 - x) - Math.max(0, x + w - WIDE.x1 + 14);
      el.style.left = l + dx + 'px'; el.style.bottom = el.dataset.b + 'px';
      el.style.transform = el.dataset.tf; el.style.transformOrigin = '';
    }
  }
  customElements.define('net-radar', NetRadar);
})();

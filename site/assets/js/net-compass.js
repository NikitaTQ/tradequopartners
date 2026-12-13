/* Partner Network: "Your next partners are already out there." (owner's design "Sub-IB Compass", December 2026).
 *
 * The picture is the owner's own (tools/network/compass-src/design.webp), cut into layers by
 * tools/network/compass_scene.py (site/assets/network/compass/): the dial without its blades (base), the six blades seen
 * from above (blade-<k>), the red blade (red), the YOU hub (hub). Here the blades are laid back into the picture's
 * perspective (the dial's plane: matrix3d of H, the plane-to-picture map the cutter found from the rim's red ticks) and
 * turned as in the design's own page (Main.dc.html): a 60-degree step every 2.4 s, 1.05 s eased, the blade at the slot
 * (30 degrees, where the pin stands) turning red; the card over the pin names the kind of partner the red blade points
 * at, changing halfway through a turn; a tap on the dial turns it at once. Until the layers are in, the still picture
 * (still.webp: the picture itself without its words) stands in their place.
 *
 * Wide screens: the design's 1440 x 900 stage (its top, the words' room, left to the page's own heading above), scaled to
 * the width. Narrower than 900px: the dial alone, as wide as the screen allows, the card at its own size over it.
 * <net-compass data-c0="Title|sub|sub" ... data-c5="..." data-next="label">: the six kinds, in the page's language.
 * Reduced motion: no turning by itself; a tap shows the next kind at once. Off screen it stands still. */
(() => {
  if (customElements.get('net-compass')) return;
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const ROOT = SRC.replace(/js\/net-compass\.js.*$/, '');
  const AV = '?v=20261213';                      /* the layers' version (/assets/ is cached for a year): bump with them */
  const IMG = (n) => ROOT + 'network/compass/' + n + '.webp' + AV;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the dial's plane (u, v: the design's units round the hub) -> the 1440 x 900 stage (compass.json, from the cutter) */
  const H = [[1.102084254, -0.146527262, 719.099310458], [0.013933095, 0.41065039, 550.214375788], [0.000025323, -0.000201314, 1]];
  const HUB = [646.46, 483.93, 142.55, 99.87];   /* the hub's picture box on the stage */
  const DOT = [921.6, 383.6];                    /* the pin's dot, at the slot's blade tip */
  const SLOT = 30, HOLD = 2.4, TURN = 1.05;
  const ANGLES = [30, 90, 150, 210, 270, 330];   /* where each blade stands in the picture (its sprite turned up from there) */
  const WIDE = { x0: 0, x1: 1440, y0: 232 };     /* the stage's part shown on wide screens */
  const NARROW = { x0: 215, x1: 1215 };          /* on narrow ones: the dial's width, its rim's sparkle in */

  /* the plane's element is 1000 x 1000 px, (500, 500) at the hub: local px -> plane (u, v) -> stage, as a CSS matrix3d */
  const M = (() => {
    const T = [[1, 0, -500], [0, 1, -500], [0, 0, 1]];
    const m = H.map((r) => [0, 1, 2].map((j) => r[0] * T[0][j] + r[1] * T[1][j] + r[2] * T[2][j]));
    return 'matrix3d(' + [m[0][0], m[1][0], 0, m[2][0], m[0][1], m[1][1], 0, m[2][1], 0, 0, 1, 0, m[0][2], m[1][2], 0, m[2][2]].map((v) => +v.toFixed(9)).join(',') + ')';
  })();

  const ICONS = [
    '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
    '<circle cx="12" cy="12" r="1.8" fill="#E7131B"/><path d="M8.6 8.6a4.8 4.8 0 0 0 0 6.8"/><path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8"/><path d="M5.5 5.5a9.2 9.2 0 0 0 0 13"/><path d="M18.5 5.5a9.2 9.2 0 0 1 0 13"/>',
    '<rect x="2.5" y="5" width="19" height="14" rx="3.5"/><path d="M10 9.4v5.2l4.4-2.6z"/>',
    '<circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="18" r="2.4"/><path d="M10.8 7.1L6.2 15.9M13.2 7.1l4.6 8.8M7.4 18h9.2"/>',
    '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    '<path d="M12 3.2l2.7 5.5 6 .9-4.35 4.2 1 6L12 17l-5.35 2.8 1-6L3.3 9.6l6-.9z"/>'
  ];

  const CSS = `:host{display:block;position:relative;font-family:'Inter',system-ui,sans-serif;color:#0A0A0A}
.fit{position:relative;width:100%;overflow:hidden}
.stage{position:absolute;left:0;top:0;width:1440px;height:900px;transform-origin:0 0;--y0:232px;--x0:0px;--x1:1440px;--fx:216px;
 -webkit-mask-image:linear-gradient(90deg,transparent var(--x0),#000 calc(var(--x0) + var(--fx)),#000 calc(var(--x1) - var(--fx)),transparent var(--x1)),linear-gradient(180deg,transparent var(--y0),#000 calc(var(--y0) + 70px),#000 862px,transparent 900px);
 mask-image:linear-gradient(90deg,transparent var(--x0),#000 calc(var(--x0) + var(--fx)),#000 calc(var(--x1) - var(--fx)),transparent var(--x1)),linear-gradient(180deg,transparent var(--y0),#000 calc(var(--y0) + 70px),#000 862px,transparent 900px);
 -webkit-mask-composite:source-in;mask-composite:intersect}
.still,.base{position:absolute;left:0;top:0;width:1440px;height:900px;display:block;user-select:none;pointer-events:none}
.base,.plane,.hub{opacity:0;transition:opacity .4s ease}
.on .base,.on .plane,.on .hub{opacity:1}
.on .still{opacity:0;transition:opacity .4s ease .1s}
.plane{position:absolute;left:0;top:0;width:1000px;height:1000px;transform-origin:0 0;pointer-events:none}
.b{position:absolute;left:500px;top:500px;width:0;height:0}
.b img{position:absolute;left:-120px;top:-410px;width:240px;height:392px;display:block}
.b img.r{opacity:0}
.hub{position:absolute;display:block;pointer-events:none}
.pin{position:absolute;width:0;height:0;pointer-events:none}
.pin i{position:absolute;left:-1px;bottom:0;width:2px;background:#E7131B}
.pin b{position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:50%;background:#E7131B;box-shadow:0 0 0 3px rgba(255,255,255,.9),0 0 16px 4px rgba(231,19,27,.55)}
.card{position:absolute;box-sizing:border-box;display:flex;align-items:center;gap:18px;padding:18px 30px 18px 22px;white-space:nowrap;border-radius:22px;
 background:rgba(255,255,255,.84);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.95),0 0 0 1px rgba(20,24,32,.06),0 22px 40px -24px rgba(20,24,32,.4);pointer-events:none}
.card svg{width:36px;height:36px;flex:none}
.card .sep{width:1px;height:52px;background:rgba(20,24,32,.14);flex:none}
.card .tx{display:flex;flex-direction:column;gap:4px}
.card .t{font-weight:700;font-size:24px;line-height:1.15;letter-spacing:-.01em;color:#0A0A0A}
.card .s{display:flex;align-items:center;gap:10px;font-size:19px;line-height:1.2;color:#2A2B30}
.card .s i{width:6px;height:6px;border-radius:50%;background:#E7131B;flex:none}
.narrow .card{gap:12px;padding:12px 18px 12px 14px;border-radius:16px}
.narrow .card svg{width:26px;height:26px}
.narrow .card .sep{height:38px}
.narrow .card .t{font-size:17px}
.narrow .card .s{font-size:14px;gap:8px}
.narrow .card .s i{width:5px;height:5px}
button.dial{position:absolute;z-index:1;-webkit-tap-highlight-color:transparent;appearance:none;border:0;padding:0;margin:0;background:transparent;cursor:pointer;border-radius:50%}
button.dial:focus-visible{outline:2px solid #E7131B;outline-offset:6px}`;

  class NetCompass extends HTMLElement {
    connectedCallback() {
      if (this._root) return;
      const R = this._root = this.attachShadow({ mode: 'open' });
      this.cats = [0, 1, 2, 3, 4, 5].map((i) => (this.getAttribute('data-c' + i) || '').split('|'));
      R.innerHTML = '<style>' + CSS + '</style><div class="fit"><div class="stage">' +
        '<img class="still" alt="" decoding="async">' +
        '<img class="base" alt="" decoding="async">' +
        '<div class="plane" style="transform:' + M + '">' +
        ANGLES.map((a, k) => '<div class="b" data-k="' + k + '"><img class="n" alt="" decoding="async"><img class="r" alt="" decoding="async"></div>').join('') +
        '</div>' +
        '<img class="hub" alt="" decoding="async" style="left:' + HUB[0] + 'px;top:' + HUB[1] + 'px;width:' + HUB[2] + 'px;height:' + HUB[3] + 'px">' +
        '</div><button class="dial" type="button"></button><div class="pin"><i></i><b></b></div>' +
        '<div class="card" aria-live="polite"><svg viewBox="0 0 24 24" fill="none" stroke="#E7131B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg><span class="sep"></span><span class="tx"><span class="t"></span><span class="s"></span></span></div></div>';
      const $ = (s) => R.querySelector(s);
      this.fit = $('.fit'); this.stage = $('.stage'); this.card = $('.card'); this.pin = $('.pin'); this.btn = $('button.dial');
      this.blades = [...R.querySelectorAll('.b')].map((el, k) => ({ el, k, n: el.querySelector('.n'), red: el.querySelector('.r') }));
      const btn = $('button.dial');
      btn.setAttribute('aria-label', this.getAttribute('data-next') || 'Next');
      btn.addEventListener('click', () => this.next());
      this.T = 0; this.steps = 0; this.turn = -1; this.nextAt = HOLD; this.cat = -1;
      this.show(1);
      this.frame(0);
      new ResizeObserver(() => this.layout()).observe(this);
      this.layout();
      /* the layers come when the block is near; the still picture first */
      const load = () => {
        if (this._loaded) return; this._loaded = true;
        $('.still').src = IMG('still');
        const imgs = [[$('.base'), 'base'], [$('.hub'), 'hub']].concat(this.blades.map((b) => [b.el.querySelector('.n'), 'blade-' + (b.k === 0 ? 4 : b.k)]), this.blades.map((b) => [b.red, 'red']));
        Promise.all(imgs.map(([el, n]) => new Promise((ok) => { el.onload = el.onerror = ok; el.src = IMG(n); })))
          .then(() => { this.fit.classList.add('on'); this.live = true; this.kick(); });
      };
      this.io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) load();
        this.vis = e.intersectionRatio > 0 && e.isIntersecting;
        if (this.vis) this.kick();
      }), { rootMargin: '600px 0px' });
      this.io.observe(this);
      document.addEventListener('visibilitychange', () => this.kick());
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.io) this.io.disconnect(); }

    /* the card names kind c */
    show(c) {
      if (c === this.cat) return; this.cat = c;
      const [t, ...subs] = this.cats[c] || [''];
      this.card.querySelector('svg').innerHTML = ICONS[c];
      this.card.querySelector('.t').textContent = t || '';
      this.card.querySelector('.s').innerHTML = subs.map((s, i) => (i ? '<i></i>' : '') + '<span></span>').join('');
      [...this.card.querySelectorAll('.s span')].forEach((el, i) => { el.textContent = subs[i]; });
      if (this.narrow) this.placeCard();
    }
    next() {
      if (this.turn >= 0) return;
      this.turn = this.T;
      if (REDUCE) { this.turn = -1; this.steps++; this.frame(0); return; }
      this.kick();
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
    /* the design's own frame: the turn, the red at the slot, the card (fades out and back, its words change halfway) */
    frame(dt) {
      this.T += dt;
      const ez = (v) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2), cl = (v) => Math.max(0, Math.min(1, v));
      if (this.turn < 0 && !REDUCE && this.T >= this.nextAt) this.turn = this.T;
      let f = 0;
      if (this.turn >= 0) { f = cl((this.T - this.turn) / TURN); if (f >= 1) { this.steps++; this.turn = -1; this.nextAt = this.T + HOLD; f = 0; } }
      const Rt = (this.steps + ez(f)) * 60;
      this.blades.forEach((b) => {
        const phi = SLOT + 60 * b.k + Rt, d = (((phi - SLOT) % 360) + 540) % 360 - 180;
        b.el.style.transform = 'rotate(' + phi.toFixed(2) + 'deg)';
        const r = Math.pow(cl(1 - Math.abs(d) / 34), 1.5);
        /* the red blade is the picture's own, its outline not quite the silver or glass one's under it: that one gives way
           as the red comes (squared, so the two together stay nearly opaque on the way) */
        b.red.style.opacity = r.toFixed(3);
        b.n.style.opacity = (1 - r * r).toFixed(3);
      });
      const o = Math.abs(1 - 2 * f);
      this.card.style.opacity = o.toFixed(3);
      this.card.style.translate = '0 ' + ((1 - o) * 10).toFixed(1) + 'px';
      this.show((1 + this.steps + (f >= 0.5 ? 1 : 0)) % 6);
    }
    layout() {
      const W = this.clientWidth; if (!W) return;
      this.layoutStage(W);
      /* the dial's button: the design's own box over the dial (255, 316, 930 x 460 on the stage) */
      const b = this.btn.style, s = this.s;
      b.left = (this.ox + 255 * s).toFixed(1) + 'px'; b.top = ((316 - this.y0) * s).toFixed(1) + 'px';
      b.width = (930 * s).toFixed(1) + 'px'; b.height = (460 * s).toFixed(1) + 'px';
    }
    layoutStage(W) {
      this.narrow = W < 900;
      this.fit.classList.toggle('narrow', this.narrow);
      if (!this.narrow) {
        const s = Math.min(1, W / 1440), x = (W - 1440 * s) / 2;
        this.s = s; this.ox = x; this.y0 = WIDE.y0;
        this.fit.style.height = ((900 - WIDE.y0) * s).toFixed(1) + 'px';
        this.stage.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (-WIDE.y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
        this.mask(WIDE.y0, 0, 1440, 216);
        /* the card and the pin on the stage's scale, where the design has them: the pin 58 px up from its dot, the card's
           left 150 px before it (its foot on the pin, whatever its height) */
        this.card.style.transformOrigin = '0 100%';
        this.card.style.transform = 'scale(' + s.toFixed(5) + ')';
        this.pinLen = 58 * s;
        this.placePin(Math.max(.6, s));
        this.card.style.left = (x + (DOT[0] - 150) * s).toFixed(1) + 'px';
      } else {
        const s = Math.min(1, W / (NARROW.x1 - NARROW.x0)), x = (W - (NARROW.x1 - NARROW.x0) * s) / 2 - NARROW.x0 * s;
        this.s = s; this.ox = x;
        this.card.style.transform = 'none';
        const pinLen = 30, room = this.card.offsetHeight + pinLen + 12;
        const y0 = Math.min(330, DOT[1] - room / s);
        this.y0 = y0;
        this.fit.style.height = ((900 - y0) * s).toFixed(1) + 'px';
        this.stage.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (-y0 * s).toFixed(1) + 'px) scale(' + s.toFixed(5) + ')';
        this.mask(y0, NARROW.x0, NARROW.x1, 24);
        this.pinLen = pinLen;
        this.placeCard();
      }
    }
    /* the picture's edges fade into the section's grey: from the top of what is shown, and at its sides */
    mask(y0, x0, x1, fx) {
      const st = this.stage.style;
      st.setProperty('--y0', y0.toFixed(1) + 'px'); st.setProperty('--x0', x0 + 'px'); st.setProperty('--x1', x1 + 'px'); st.setProperty('--fx', fx + 'px');
    }
    /* the pin's dot at the slot's blade tip, its line up to the card's foot */
    placePin(k) {
      const dx = this.ox + DOT[0] * this.s, dy = (DOT[1] - this.y0) * this.s, H = (900 - this.y0) * this.s;
      this.pin.style.left = dx.toFixed(1) + 'px'; this.pin.style.top = dy.toFixed(1) + 'px';
      this.pin.firstChild.style.height = this.pinLen.toFixed(1) + 'px';
      this.pin.lastChild.style.transform = 'scale(' + k.toFixed(3) + ')';
      this.card.style.top = 'auto';
      this.card.style.bottom = (H - dy + this.pinLen).toFixed(1) + 'px';
      return dx;
    }
    /* narrow screens: the card at its own size, over the pin, kept 16 px from the screen's edges */
    placeCard() {
      const W = this.clientWidth, g = 16, dx = this.placePin(.75), cw = this.card.offsetWidth;
      this.card.style.left = Math.max(g, Math.min(W - g - cw, dx - cw * 0.45)).toFixed(1) + 'px';
    }
  }
  customElements.define('net-compass', NetCompass);
})();

/* Partner Network hero (owner's design "TradeQuo Partners Hero", logo zoom-out, 29 November 2026): <logo-zoom
 * data-src="…logo-mark.webp">. A canvas: a close-up of one Sub-IB tree (YOU, three Sub-IBs, their partners, a red
 * pulse running up the red branch), the camera pulls out and the trees multiply until they are the whole TradeQuo
 * mark (each a tiny network, black, its dot red), the mark turns glossy, a shine sweeps it, and back in, round and
 * round. The design's component (tools/network/logo-zoom-design.js) with: the mark from the site's file; the design's
 * Exo 2 the site's heading face (--h2f), its DM Sans TQ Exo; on narrow screens (under 820px) the scene's room the
 * largest free band between the block's words (phones: between the heading and the button) and the canvas cleared
 * above and below it; under reduced motion one still frame (the whole glossy mark). Draws only while on screen and
 * the tab is shown; touch screens a lower resolution (as the design does) and a lighter drawing (LITE, below). */
(function () {
  /* the page's words for this script (the page's <script type="application/json" id="tq-t">, its language; English
     where it has none) */
  const TQT = (() => { try { return JSON.parse(document.getElementById('tq-t').textContent) || {}; } catch (e) { return {}; } })();
  const tt = (k, en, v) => { let s = TQT[k] || en; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
  if (customElements.get('logo-zoom')) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const eob = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  let seed = 5;
  const srand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const LW = 806, LH = 645, CELL = 20, TS = 1.35, DOT = { x: 720, y: 560, r: 81 };
  const PH = { hold: 1.2, out: 6.5, logo: 3.4, in: 2.6 };
  const LOOP = PH.hold + PH.out + PH.logo + PH.in, INTRO = 1.3;
  const GREY = [170, 171, 178], REDC = [231, 19, 27], BLK = [14, 14, 16], WHT = [226, 227, 232];
  const CS = 1.3, PAD = 12;          // cached far-view: px per logo unit, padding in units
  const GS = 1.4, GPAD = 50;         // baked glossy mark
  const COARSE = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
  const REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* touch screens (phones): a lighter zoom-out, as smooth as a phone can draw it: glossy spheres only where they are
     large, and once the trees are small the whole network a picture baked in both its colour states (MR px per unit),
     cross-faded and scaled, not thousands of dots and lines a frame; and every frame drawn (the design's 30 fps cap on
     touch screens made the fast middle of the zoom-out step) */
  const LITE = COARSE, MR = 2.4;
  let hf = '';   /* the headings' face, read once (not a style lookup a frame) */
  const HF = () => hf || (hf = (getComputedStyle(document.documentElement).getPropertyValue('--h2f').trim() || 'TQ H2 Exo') + ', TQ Exo, sans-serif');
  const mix = (a, b, t) => 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';

  const HERO = [
    { x: 0, y: -5, r: 1.25, kind: 'you', name: tt('net.js.hz.you', 'YOU'), lv: 0, p: -1, t: 0 },
    { x: -4.8, y: -1.2, r: 0.95, kind: 'red', name: 'Northline', lv: 1, p: 0, t: 0.5 },
    { x: 0, y: -1.2, r: 0.95, kind: 'w', name: 'Meridian', lv: 1, p: 0, t: 0.7 },
    { x: 4.8, y: -1.2, r: 0.95, kind: 'w', name: 'Harbor FX', lv: 1, p: 0, t: 0.9 },
    { x: -6.3, y: 2.6, r: 0.8, kind: 'w', name: 'K. Ortiz', lv: 2, p: 1, t: 1.2 },
    { x: -3.5, y: 2.6, r: 0.8, kind: 'w', name: 'Bluefin', lv: 2, p: 1, t: 1.35 },
    { x: -0.7, y: 2.6, r: 0.8, kind: 'w', name: 'Atlas', lv: 2, p: 2, t: 1.5 },
    { x: 2.1, y: 2.6, r: 0.8, kind: 'w', name: 'S. Kumar', lv: 2, p: 2, t: 1.65 },
    { x: -6.3, y: 5.8, r: 0.7, kind: 'w', name: 'E. Varga', lv: 3, p: 4, t: 1.9 }
  ];
  const genTree = () => {
    const n = [{ x: 0, y: -4.6, r: 1.0, kind: 'you', p: -1, lv: 0 }];
    const k1 = srand() < 0.5 ? 3 : 2, xs = k1 === 3 ? [-3.8, 0, 3.8] : [-2.4, 2.4], w = k1 === 3 ? 1.1 : 1.4;
    xs.forEach(x => {
      const i = n.length; n.push({ x: x + (srand() - 0.5) * 0.6, y: -0.9, r: 0.78, kind: 'w', p: 0, lv: 1 });
      const k2 = srand() < 0.22 ? 0 : (srand() < 0.6 ? 2 : 1);
      for (let j = 0; j < k2; j++) {
        const cx = n[i].x + (k2 === 1 ? 0 : (j ? w : -w)), ci = n.length;
        n.push({ x: cx, y: 2.7, r: 0.62, kind: 'w', p: i, lv: 2 });
        if (srand() < 0.3) n.push({ x: cx, y: 5.4, r: 0.5, kind: 'w', p: ci, lv: 3 });
      }
    });
    const l1 = n.filter(q => q.lv === 1); l1[Math.floor(srand() * l1.length)].kind = 'red';
    return n;
  };

  class LogoZoom extends HTMLElement {
    static get observedAttributes() { return ['speed', 'you-pin']; }
    constructor() { super(); this._speed = 'normal'; this._pin = false; }
    set speed(v) { this._speed = String(v == null ? 'normal' : v).toLowerCase(); }
    get speed() { return this._speed; }
    set youPin(v) { this._pin = !(v === false || v === 'false'); }
    get youPin() { return this._pin; }
    attributeChangedCallback(n, o, v) { if (n === 'speed') this.speed = v; else this.youPin = v; }
    connectedCallback() {
      if (this._on) return;
      this._on = true; this._dead = false;
      Object.assign(this.style, { display: 'block', position: 'absolute', inset: '0', overflow: 'hidden' });
      this.innerHTML = '';
      const cv = document.createElement('canvas');
      Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', display: 'block' });
      this.append(cv);
      const img = new Image();
      img.onload = () => { if (!this._dead) this._init(img, cv); };
      img.src = this.getAttribute('data-src');
    }
    disconnectedCallback() {
      this._dead = true; this._on = false;
      cancelAnimationFrame(this._raf);
      if (this._ro) this._ro.disconnect();
      if (this._io) this._io.disconnect();
    }

    _init(img, cv) {
      const el = this, ctx = cv.getContext('2d');
      const mc = document.createElement('canvas'); mc.width = LW; mc.height = LH;
      const mx = mc.getContext('2d', { willReadFrequently: true }); mx.drawImage(img, 0, 0, LW, LH);
      const md = mx.getImageData(0, 0, LW, LH).data;
      const inside = (x, y) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= LW || y >= LH) return false; return md[(y * LW + x) * 4 + 3] > 150; };
      const isRed = (x, y) => { const o = ((y | 0) * LW + (x | 0)) * 4; return md[o] > 150 && md[o + 1] < 110; };

      seed = 5;
      const cells = [];
      for (let j = -28; j <= 4; j++) for (let i = -36; i <= 4; i++) {
        const cx = DOT.x + i * CELL, cy = DOT.y + j * CELL;
        if (cx < 0 || cx > LW || cy < 0 || cy > LH) continue;
        const hero = i === 0 && j === 0;
        let cnt = 0;
        for (const [dx, dy] of [[0, 0], [-6, -5], [6, -5], [-6, 5], [6, 5]]) if (inside(cx + dx, cy + dy)) cnt++;
        if (!hero && cnt < 3) continue;
        const sc = hero ? 1 : TS, loc = hero ? HERO : genTree();
        let nodes = loc.map(n => Object.assign({}, n, { wx: cx + n.x * sc, wy: cy + n.y * sc, r: n.r * sc }));
        if (!hero) {
          // prune anything that would poke outside the mark (node, its rim, or the edge to its parent)
          const keep = nodes.map(() => true);
          nodes.forEach((n, i) => {
            if (n.p >= 0 && !keep[n.p]) { keep[i] = false; return; }
            const r = n.r + 0.6;
            let ok = inside(n.wx, n.wy) && inside(n.wx - r, n.wy) && inside(n.wx + r, n.wy) && inside(n.wx, n.wy - r) && inside(n.wx, n.wy + r);
            if (ok && n.p >= 0) { const q = nodes[n.p]; ok = inside((q.wx + n.wx) / 2, (q.wy + n.wy) / 2) && inside(n.wx, q.wy + q.r) && inside(q.wx, n.wy - n.r); }
            keep[i] = ok;
          });
          if (!keep[0]) continue;
          const map = []; let m = 0; keep.forEach((k, i) => { map[i] = k ? m++ : -1; });
          nodes = nodes.filter((n, i) => keep[i]).map(n => Object.assign(n, { p: n.p >= 0 ? map[n.p] : -1 }));
        }
        cells.push({ cx, cy, hero, reg: isRed(cx, cy) ? 'r' : 'k', nodes, seen: null, a: 0 });
      }
      const heroCell = cells.find(c => c.hero);
      const bez = (path, p, n) => {
        const y0 = p.wy + p.r, y1 = n.wy - n.r, dy = y1 - y0;
        path.moveTo(p.wx, y0); path.bezierCurveTo(p.wx, y0 + dy * 0.55, n.wx, y1 - dy * 0.55, n.wx, y1);
      };
      const seg = (path, p, n) => { path.moveTo(p.wx, p.wy + p.r); path.lineTo(n.wx, n.wy - n.r); };

      // sprites (only used when zoomed in, where few cells are on screen)
      const mkSprite = (stops, hl, glowC, rim) => {
        const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.scale(1.5, 1.5);
        const sg = g.createRadialGradient(64, 113, 0, 64, 113, 36); sg.addColorStop(0, 'rgba(14,14,22,0.2)'); sg.addColorStop(1, 'rgba(14,14,22,0)');
        g.save(); g.translate(64, 113); g.scale(1, 0.22); g.translate(-64, -113); g.fillStyle = sg; g.beginPath(); g.arc(64, 113, 36, 0, Math.PI * 2); g.fill(); g.restore();
        const gr = g.createRadialGradient(50, 40, 4, 64, 58, 54); stops.forEach(([o, s]) => gr.addColorStop(o, s));
        g.fillStyle = gr; g.beginPath(); g.arc(64, 58, 52, 0, Math.PI * 2); g.fill();
        const bg = g.createRadialGradient(64, 98, 0, 64, 98, 32); bg.addColorStop(0, glowC); bg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = bg; g.beginPath(); g.arc(64, 58, 52, 0, Math.PI * 2); g.fill();
        g.lineWidth = 2; g.strokeStyle = rim; g.beginPath(); g.arc(64, 58, 51, 0, Math.PI * 2); g.stroke();
        g.save(); g.translate(46, 34); g.rotate(-0.55); g.fillStyle = hl; g.beginPath(); g.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2); g.fill(); g.restore();
        g.fillStyle = hl; g.beginPath(); g.arc(79, 30, 3.2, 0, Math.PI * 2); g.fill();
        return c;
      };
      const SPR = {
        w: mkSprite([[0, '#ffffff'], [0.5, '#f1f1f4'], [0.85, '#d3d4da'], [1, '#bfc0c7']], 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0.9)'),
        you: mkSprite([[0, '#6a6a70'], [0.45, '#232326'], [1, '#050506']], 'rgba(255,255,255,0.85)', 'rgba(130,130,140,0.35)', 'rgba(255,255,255,0.22)'),
        red: mkSprite([[0, '#ffb3b6'], [0.4, '#f2525a'], [0.85, '#d41019'], [1, '#a80b12']], 'rgba(255,255,255,0.92)', 'rgba(255,200,200,0.5)', 'rgba(255,255,255,0.5)')
      };

      // baked: far view of the network-logo (final colours) and the glossy mark with shadow + engraving
      let far = null, gloss = null, midA = null, midB = null;
      const bake = () => {
        far = document.createElement('canvas'); far.width = Math.round((LW + PAD * 2) * CS); far.height = Math.round((LH + PAD * 2) * CS);
        let g = far.getContext('2d'); g.setTransform(CS, 0, 0, CS, PAD * CS, PAD * CS); g.lineWidth = 0.4; g.lineCap = 'round';
        for (const reg of ['k', 'r']) {
          g.beginPath(); for (const c of cells) if (c.reg === reg) for (const n of c.nodes) if (n.p >= 0) seg(g, c.nodes[n.p], n);
          g.strokeStyle = reg === 'r' ? '#E7131B' : '#0E0E10'; g.stroke();
          g.beginPath(); for (const c of cells) if (c.reg === reg) for (const n of c.nodes) { g.moveTo(n.wx + n.r, n.wy); g.arc(n.wx, n.wy, n.r, 0, Math.PI * 2); }
          g.fillStyle = reg === 'r' ? '#E7131B' : '#0E0E10'; g.fill();
        }
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
        g.drawImage(img, PAD * CS, PAD * CS, LW * CS, LH * CS); g.globalCompositeOperation = 'source-over';
        gloss = document.createElement('canvas'); gloss.width = Math.round((LW + GPAD * 2) * GS); gloss.height = Math.round((LH + GPAD * 2) * GS);
        g = gloss.getContext('2d');
        const mk = document.createElement('canvas'); mk.width = Math.round(LW * GS); mk.height = Math.round(LH * GS);
        const m = mk.getContext('2d'); m.drawImage(img, 0, 0, mk.width, mk.height);
        m.globalCompositeOperation = 'source-atop';
        const lg = m.createLinearGradient(0, 0, 0, mk.height); lg.addColorStop(0, 'rgba(255,255,255,0.26)'); lg.addColorStop(0.42, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.14)');
        m.fillStyle = lg; m.fillRect(0, 0, mk.width, mk.height);
        m.setTransform(GS, 0, 0, GS, 0, 0); m.lineWidth = 0.5; m.strokeStyle = 'rgba(255,255,255,0.2)';
        m.beginPath(); for (const c of cells) for (const n of c.nodes) if (n.p >= 0) bez(m, c.nodes[n.p], n); m.stroke();
        g.shadowColor = 'rgba(14,14,22,0.22)'; g.shadowBlur = 30 * GS; g.shadowOffsetY = 14 * GS;
        g.drawImage(mk, GPAD * GS, GPAD * GS);
        if (LITE) setTimeout(() => { if (!this._dead) { midA = bakeMid(0); midB = bakeMid(1); } }, 200);
      };
      /* the network at colour state t (0: the close-up's grey lines and white, black and red nodes; 1: the mark's black
         and red), its lines .3 units wide, its nodes full size: what the vector drawing shows once nodes are small */
      const bakeMid = (t) => {
        const c = document.createElement('canvas'); c.width = Math.round((LW + PAD * 2) * MR); c.height = Math.round((LH + PAD * 2) * MR);
        const g = c.getContext('2d'); g.setTransform(MR, 0, 0, MR, PAD * MR, PAD * MR); g.lineWidth = 0.3; g.lineCap = 'round';
        for (const [reg, red, col] of [['k', false, mix(GREY, BLK, t)], ['k', true, mix(REDC, BLK, t)], ['r', false, mix(GREY, REDC, t)], ['r', true, 'rgb(231,19,27)']]) {
          g.beginPath(); for (const cl of cells) if (cl.reg === reg) for (const n of cl.nodes) if (n.p >= 0 && (n.kind === 'red') === red) seg(g, cl.nodes[n.p], n);
          g.strokeStyle = col; g.stroke();
        }
        for (const kind of ['w', 'you', 'red']) for (const reg of ['k', 'r']) {
          g.beginPath(); for (const cl of cells) if (cl.reg === reg) for (const n of cl.nodes) if (n.kind === kind) { g.moveTo(n.wx + n.r, n.wy); g.arc(n.wx, n.wy, n.r, 0, Math.PI * 2); }
          g.fillStyle = mix(kind === 'you' ? BLK : kind === 'red' ? REDC : WHT, reg === 'r' ? REDC : BLK, t); g.fill();
        }
        return c;
      };
      // shine: small mask-sized layer, only composited during the 1.5 s sweep
      const sh = document.createElement('canvas'); sh.width = LW; sh.height = LH; const shx = sh.getContext('2d');

      let w = 1, h = 1, dpr = 1, RC = { x: 0, y: 0 }, Z0 = 30, Z1 = 0.6, REG = { x0: 0, x1: 1, y0: 0, y1: 1, wide: true };
      const textRight = () => {
        const sec = el.closest('section'); if (!sec) return 0;
        const er = el.getBoundingClientRect(), rg = document.createRange(); let m = 0;
        sec.querySelectorAll('h1,p,a').forEach(n => { rg.selectNodeContents(n); const rc = n.tagName === 'A' ? n.getBoundingClientRect() : rg.getBoundingClientRect(); if (rc.width) m = Math.max(m, rc.right - er.left); });
        return m;
      };
      const resize = () => {
        w = Math.max(1, el.clientWidth); h = Math.max(1, el.clientHeight);
        dpr = Math.min(window.devicePixelRatio || 1, COARSE ? 1.25 : 1.5);
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        let x0, x1, y0, y1;
        const wide = w >= 820 && !matchMedia('(max-width: 1099.98px) and (orientation: portrait)').matches;   /* an upright tablet: the scene between the words and the button (network.css) */
        if (wide) { const tr = textRight() || (Math.min(96, w * 0.06) + 520); x0 = tr + 48; x1 = w - 48; y0 = h * 0.12; y1 = h * 0.86; }
        else {
          /* the largest band of the block free of its words (phones: between the heading and the button) */
          const er = el.getBoundingClientRect(), sec = el.closest('section'), iv = [];
          if (sec) sec.querySelectorAll('h1,p,a,[data-lz-word]').forEach(n => { const r = n.getBoundingClientRect(); if (r.width && r.height) iv.push([r.top - er.top, r.bottom - er.top]); });
          iv.sort((a, b) => a[0] - b[0]);
          let best = [0, h * 0.5], at = 0;
          const gap = (a, b) => { if (b - a > best[1] - best[0]) best = [a, b]; };
          iv.forEach(([t, b]) => { gap(at, t); at = Math.max(at, b); }); gap(at, h);
          x0 = w > 640 ? w * 0.05 : 24; x1 = w - x0;
          y0 = best[0] > 0 ? best[0] + 18 : h * 0.06; y1 = best[1] < h ? best[1] - 18 : h * 0.94;
        }
        const rw = Math.max(200, x1 - x0), rh = Math.max(200, y1 - y0);
        REG = { x0, x1, y0, y1, wide };
        RC = { x: x0 + rw / 2, y: y0 + rh / 2 };
        Z1 = 0.9 * Math.min(rw / LW, rh / LH);
        Z0 = Math.max(Z1 * 8, Math.min(rw, rh) / 13.5);
        cv.style.webkitMaskImage = ''; cv.style.maskImage = '';
        if (el._after) el._after();   /* reduced motion: the still frame again (a resize clears the canvas) */
      };
      resize();
      this._ro = new ResizeObserver(resize); this._ro.observe(el);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!this._dead) resize(); });
      setTimeout(() => { if (!this._dead) resize(); }, 1200);
      setTimeout(() => { if (!this._dead) bake(); }, 60);
      this._vis = true;
      this._io = new IntersectionObserver(es => { this._vis = es[0].isIntersecting; if (this._vis && !this._raf && !this._dead && this._frame && !REDUCE && !this._hold) this._raf = requestAnimationFrame(this._frame); }); this._io.observe(el);

      const A = { x: DOT.x - 0.75, y: DOT.y + 0.4 }, B = { x: LW / 2, y: LH / 2 };
      const pill = (x, y, text, bgc, al) => {
        ctx.font = '700 11px ' + HF(); if ('letterSpacing' in ctx) ctx.letterSpacing = '1.5px';
        const tw = ctx.measureText(text).width, pw = tw + 24, ph = 28, px = x - pw / 2;
        ctx.globalAlpha = al;
        ctx.beginPath(); ctx.roundRect(px, y - ph / 2, pw, ph, 14);
        ctx.fillStyle = bgc; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, px + 12, y + 1);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.globalAlpha = 1;
      };
      const bezPt = (p, n, t) => {
        const y0 = p.wy + p.r, y1 = n.wy - n.r, dy = y1 - y0, u = 1 - t;
        const P0 = [p.wx, y0], P1 = [p.wx, y0 + dy * 0.55], P2 = [n.wx, y1 - dy * 0.55], P3 = [n.wx, y1];
        return [u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]];
      };
      const minDt = 0;   /* the design held touch screens to 30 fps: the zoom-out stepped visibly; LITE drawing keeps 60 cheap */

      let time = 0, last = performance.now(), lastDraw = 0, loopIdx = -1;
      const frame = (now) => {
        if (this._dead) return;
        if (!this._vis && this._dbgT == null) { this._raf = 0; return; }   /* off screen the loop stops; the observer starts it again */
        this._raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (document.hidden && this._dbgT == null) return;
        time = this._dbgT != null ? this._dbgT : time + dt * 1.15 * (this._speed === 'slow' ? 0.75 : 1);
        if (minDt && (now - lastDraw) / 1000 < minDt) return;
        lastDraw = now;

        let phase = 'intro', k = 0, e = 0;
        if (time >= INTRO) {
          const t2 = time - INTRO, li = Math.floor(t2 / LOOP), lt = t2 % LOOP;
          if (li !== loopIdx) { loopIdx = li; for (const c of cells) c.seen = null; }
          if (lt < PH.hold) { phase = 'hold'; k = lt / PH.hold; }
          else if (lt < PH.hold + PH.out) { phase = 'out'; k = (lt - PH.hold) / PH.out; e = eio(k); }
          else if (lt < PH.hold + PH.out + PH.logo) { phase = 'logo'; k = (lt - PH.hold - PH.out) / PH.logo; e = 1; }
          else { phase = 'in'; k = (lt - PH.hold - PH.out - PH.logo) / PH.in; e = 1 - eio(k); }
        }
        const Z = Z0 * Math.pow(Z1 / Z0, e);
        const cx = A.x - (A.x - B.x) * Z1 * e / Z, cy = A.y - (A.y - B.y) * Z1 * e / Z;
        const ox = RC.x - cx * Z, oy = RC.y - cy * Z;
        const zr = Math.log(Z / Z1) / Math.log(Z0 / Z1);           // 1 = opening close-up, 0 = whole mark
        const T = 1 - ss(0.2, 0.55, zr);                            // colour shift finishes before the cached view takes over
        const useFar = far && zr <= 0.19;
        const F = phase === 'out' ? ss(0.9, 1, e) : phase === 'logo' ? 1 : phase === 'in' ? 1 - ss(0, 0.3, k) : 0;
        const labA = (phase === 'intro' || phase === 'hold') ? 1 : ss(0.8, 0.97, Z / Z0);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (useFar) {
          if (F < 0.999) ctx.drawImage(far, ox - PAD * Z, oy - PAD * Z, (LW + PAD * 2) * Z, (LH + PAD * 2) * Z);
          for (const c of cells) c.a = 1;
        } else if (LITE && midB && Z * dpr <= MR && phase !== 'intro' && phase !== 'hold') {
          const X = ox - PAD * Z, Y = oy - PAD * Z, MW = (LW + PAD * 2) * Z, MH = (LH + PAD * 2) * Z;
          if (T < 0.99) { ctx.globalAlpha = 1; ctx.drawImage(midA, X, Y, MW, MH); }
          if (T > 0.01) { ctx.globalAlpha = T < 0.99 ? T : 1; ctx.drawImage(midB, X, Y, MW, MH); }
          ctx.globalAlpha = 1;
          for (const c of cells) c.a = 1;
        } else {
          const wx0 = (REG.wide ? REG.x0 - 100 - ox : -ox) / Z - 8, wx1 = (w - ox) / Z + 8;
          const wy0 = ((REG.wide ? 0 : REG.y0 - 40) - oy) / Z - 8, wy1 = ((REG.wide ? h : REG.y1 + 40) - oy) / Z + 8;
          const vis = [];
          for (const c of cells) {
            if (c.cx < wx0 || c.cx > wx1 || c.cy < wy0 || c.cy > wy1) continue;
            if (phase === 'intro' || phase === 'hold') c.a = c.hero ? 1 : 0;
            else if (phase === 'in' || phase === 'logo') c.a = 1;
            else { if (c.seen === null) c.seen = time; c.a = clamp((time - c.seen) / 0.55, 0, 1); }
            if (c.a > 0) vis.push(c);
          }
          const nodeK = (c, n) => c.hero ? (phase === 'intro' ? clamp((time - n.t * 0.5) / 0.3, 0, 1) : 1) : clamp(c.a * 1.8 - n.lv * 0.3, 0, 1);
          const curvy = Z >= 6;

          ctx.setTransform(dpr * Z, 0, 0, dpr * Z, dpr * ox, dpr * oy);
          ctx.lineWidth = clamp(0.11 * Z, 0.45, 2.2) / Z; ctx.lineCap = 'round';
          const batches = [['k', false, mix(GREY, BLK, T)], ['k', true, mix(REDC, BLK, T)], ['r', false, mix(GREY, REDC, T)], ['r', true, 'rgb(231,19,27)']];
          for (const [reg, red, col] of batches) {
            ctx.beginPath(); let any = false;
            for (const c of vis) {
              if (c.reg !== reg) continue;
              for (const n of c.nodes) if (n.p >= 0 && (n.kind === 'red') === red && nodeK(c, n) > 0.3) { (curvy ? bez : seg)(ctx, c.nodes[n.p], n); any = true; }
            }
            if (any) { ctx.strokeStyle = col; ctx.stroke(); }
          }
          if (labA > 0.01 && T < 1) {
            ctx.setLineDash([0.18, 0.32]); ctx.strokeStyle = 'rgba(150,150,158,' + (0.8 * labA * (1 - T)) + ')';
            ctx.beginPath();
            heroCell.nodes.forEach((n, i) => {
              if (n.lv < 1 || heroCell.nodes.some(q => q.p === i) || nodeK(heroCell, n) < 1) return;
              ctx.moveTo(n.wx, n.wy + n.r + 1.4); ctx.lineTo(n.wx, n.wy + n.r + 2.9);
            });
            ctx.stroke(); ctx.setLineDash([]);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          /* a partner's own lines start under its name, not through it (owner, 25 Dec 2026) */
          const lfs = Math.min(15, 0.42 * Z);
          if (labA > 0.01 && lfs >= 8) {
            ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
            heroCell.nodes.forEach((n, i) => {
              if (n.lv < 1 || !heroCell.nodes.some(q => q.p === i)) return;
              ctx.globalAlpha = labA * clamp(nodeK(heroCell, n) * 1.5 - 0.3, 0, 1);
              ctx.fillRect(ox + n.wx * Z - lfs * 3.4, oy + (n.wy + n.r) * Z, lfs * 6.8, lfs * 2.75);
            });
            ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
          }

          const rects = {};
          for (const c of vis) {
            const tgt = c.reg === 'r' ? 'red' : 'you';
            for (const n of c.nodes) {
              const nk = nodeK(c, n); if (nk <= 0) continue;
              const sx = ox + n.wx * Z, sy = oy + n.wy * Z, rp = n.r * Z * eob(nk);
              if (n.r * Z >= (LITE && !c.hero ? 9 : 3)) {
                const s = rp / 52, X = sx - 64 * s, Y = sy - 58 * s, S = 128 * s;
                if (n.kind === tgt || T <= 0.02) { ctx.globalAlpha = 1; ctx.drawImage(T > 0.98 ? SPR[tgt] : SPR[n.kind], X, Y, S, S); }
                else if (T >= 0.98) { ctx.globalAlpha = 1; ctx.drawImage(SPR[tgt], X, Y, S, S); }
                else { ctx.globalAlpha = 1 - T; ctx.drawImage(SPR[n.kind], X, Y, S, S); ctx.globalAlpha = T; ctx.drawImage(SPR[tgt], X, Y, S, S); }
              } else {
                const key = n.kind + c.reg; (rects[key] || (rects[key] = [])).push(sx, sy, Math.max(0.6, rp));
              }
            }
          }
          ctx.globalAlpha = 1;
          for (const key in rects) {
            const kind = key.slice(0, -1), reg = key.slice(-1);
            ctx.fillStyle = mix(kind === 'you' ? BLK : kind === 'red' ? REDC : WHT, reg === 'r' ? REDC : BLK, T);
            const a = rects[key];
            ctx.beginPath();
            for (let i = 0; i < a.length; i += 3) { ctx.moveTo(a[i] + a[i + 2], a[i + 1]); ctx.arc(a[i], a[i + 1], a[i + 2], 0, 6.2832); }
            ctx.fill();
          }

          if (labA > 0.01) {
            ctx.textAlign = 'center';
            for (const n of heroCell.nodes) {
              const nk = nodeK(heroCell, n); if (nk <= 0) continue;
              const sx = ox + n.wx * Z, sy = oy + n.wy * Z, rp = n.r * Z;
              const al = labA * clamp(nk * 1.5 - 0.3, 0, 1);
              if (n.kind === 'you') {
                ctx.globalAlpha = al * (1 - T);
                ctx.font = '700 ' + Math.max(8, rp * 0.42) + 'px ' + HF(); ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle';
                ctx.fillText(tt('net.js.hz.you', 'YOU'), sx, sy + 1);
              } else {
                const fs = Math.min(15, 0.42 * Z);
                if (fs < 8) continue;
                ctx.globalAlpha = al;
                ctx.font = '700 ' + fs + 'px TQ Exo, sans-serif'; ctx.textBaseline = 'top'; ctx.fillStyle = '#0E0E10';
                ctx.fillText(n.name, sx, sy + rp + fs * 0.45);
                ctx.font = '500 ' + (fs * 0.86) + 'px TQ Exo, sans-serif'; ctx.fillStyle = n.kind === 'red' ? '#E7131B' : '#6E6E78';
                ctx.fillText(fs >= 11 ? tt('net.js.hz.lv', 'Sub-IB · L{n}', { n: n.lv }) : tt('net.js.hz.lvs', 'L{n}', { n: n.lv }), sx, sy + rp + fs * 1.62);
              }
            }
            ctx.globalAlpha = 1;
            const nl = heroCell.nodes[1];
            if (nodeK(heroCell, nl) >= 1 && T < 0.5) {
              const q = (time % 1.3) / 1.3, [px, py] = bezPt(heroCell.nodes[0], nl, 1 - q);
              const sx = ox + px * Z, sy = oy + py * Z, rr = clamp(0.2 * Z, 3, 7);
              ctx.globalAlpha = labA * (1 - T * 2);
              ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx, sy, rr + 2, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#E7131B'; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }

        if (F > 0.001 && gloss) {
          ctx.globalAlpha = F;
          ctx.drawImage(gloss, ox - GPAD * Z, oy - GPAD * Z, (LW + GPAD * 2) * Z, (LH + GPAD * 2) * Z);
          ctx.globalAlpha = 1;
          if (phase === 'logo' && k > 0.1 && k < 0.55) {
            const p = (k - 0.1) / 0.45, bx = -250 + p * (LW + 500);
            shx.globalCompositeOperation = 'source-over'; shx.clearRect(0, 0, LW, LH); shx.drawImage(img, 0, 0, LW, LH);
            shx.globalCompositeOperation = 'source-in';
            const g = shx.createLinearGradient(bx - 110, LH / 2 - 80, bx + 110, LH / 2 + 80);
            g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
            shx.fillStyle = g; shx.fillRect(0, 0, LW, LH);
            ctx.drawImage(sh, ox, oy, LW * Z, LH * Z);
          }
          if (this._pin) {
            const pa = phase === 'logo' ? ss(0.15, 0.4, k) : phase === 'in' ? 1 - ss(0, 0.2, k) : 0;
            if (pa > 0.01) {
              const dx = ox + DOT.x * Z, dy = oy + DOT.y * Z, py = dy + DOT.r * Z + 34;
              ctx.globalAlpha = pa; ctx.strokeStyle = 'rgba(14,14,16,0.5)'; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(dx, dy + DOT.r * Z * 0.55); ctx.lineTo(dx, py - 14); ctx.stroke();
              ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(dx, dy + DOT.r * Z * 0.55, 3, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = 1;
              pill(dx, py, tt('net.js.hz.you', 'YOU'), '#0E0E10', pa);
            }
          }
        }
        // clear the copy column in-canvas (one cheap gradient fill; CSS masks on a live canvas can flash)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'destination-out';
        if (REG.wide) {
          const fg = ctx.createLinearGradient(REG.x0 - 90, 0, REG.x0 + 10, 0);
          fg.addColorStop(0, '#000'); fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg; ctx.fillRect(0, 0, REG.x0 + 10, h);
        } else {
          const fg = ctx.createLinearGradient(0, REG.y1 + 40, 0, REG.y1 - 30);
          fg.addColorStop(0, '#000'); fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg; ctx.fillRect(0, REG.y1 - 30, w, h);
          if (REG.y0 > 40) {   /* and above it, when there are words there */
            const ft = ctx.createLinearGradient(0, REG.y0 - 6, 0, REG.y0 + 30);
            ft.addColorStop(0, '#000'); ft.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = ft; ctx.fillRect(0, 0, w, REG.y0 + 30);
          }
        }
        ctx.globalCompositeOperation = 'source-over';
      };
      this._frame = frame;
      if (REDUCE) {
        const still = () => { if (this._dead || !gloss) return; this._dbgT = INTRO + PH.hold + PH.out + PH.logo * 0.8; this._vis = true; frame(performance.now()); cancelAnimationFrame(this._raf); };
        this._after = () => setTimeout(still, 0);
        setTimeout(still, 120);
        return;
      }
      /* touch screens: the first frame now, the motion once the page has loaded and the browser is idle, so the drawing
         does not compete with the page's first seconds (audit, 24.12.2026; 60 fps kept: at 30 the zoom-out stepped) */
      if (COARSE && document.readyState !== 'complete') {
        this._hold = true;
        requestAnimationFrame(now => { if (this._dead) return; frame(now); cancelAnimationFrame(this._raf); this._raf = 0; });
        const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1200 }) : f => setTimeout(f, 250);
        addEventListener('load', () => idle(() => { this._hold = false; if (!this._dead && !this._raf && this._vis) this._raf = requestAnimationFrame(frame); }), { once: true });
        return;
      }
      this._raf = requestAnimationFrame(frame);
    }
  }
  customElements.define('logo-zoom', LogoZoom);
})();

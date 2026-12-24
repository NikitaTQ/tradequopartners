/* /for-influencers/: "Creators on platforms" (owner's design "Creator Platforms Scene", ported from its component).
 * Three pictures, one per platform; a tab plays the change: a flash and two shock rings from the planet, the new
 * picture opening out from the planet in a ring of its colour while the old one drifts off tinted and blurred, the
 * orbit drawn again in the new tint, the platform's icon and title coming in, a light across each creator's plate.
 * The design's second version: under the picture the card carries the scene on (a strip per platform, inside each
 * platform's group, so it opens with the reveal too) and the switch is a small bar of liquid glass: its white lens
 * slides to the chosen tab (--tab), its tint follows the section's data-pal, and in Chromium the bar and the lens
 * bend what is behind them, through displacement maps built here for their size (rebuilt when the bar resizes).
 * A comet runs the orbit while the block is on screen (paused off it). Reduced motion: a plain cross-fade, no comet. */
(function () {
  'use strict';
  const sec = document.querySelector('[data-orbit]');
  if (!sec) return;
  const r = sec.querySelector('[data-orbit-root]');
  const tabs = [...sec.querySelectorAll('[data-tab]')];
  const NAMES = ['Instagram', 'Telegram', 'YouTube'];   // YouTube in TikTok's place since November 2026
  const TINT = ['#E08AA0', '#8EB2DC', '#F07A80'];
  /* touch devices: the change without its blurs (the old picture tints and grows but stays sharp, the icon comes in
     from bright, not blurred): blurring the whole picture every frame was the heaviest part of it for a phone */
  const LIGHT = window.matchMedia('(pointer: coarse)').matches;
  const B = (px) => (LIGHT ? 0 : px);
  const OUT_FILTER = [
    'hue-rotate(-150deg) saturate(1.25) brightness(1.15) blur(' + B(4) + 'px)',
    'hue-rotate(150deg) saturate(1.25) brightness(1.15) blur(' + B(4) + 'px)',
    'sepia(.85) hue-rotate(-30deg) saturate(3.2) brightness(.7) blur(' + B(4) + 'px)',   // to YouTube: the old picture going red
  ];
  /* the scene's geometry: wider screens the design's (its group reaches over the strip under the picture, so the planet
     is at 61.54% of the group's height); phones the tall card's (tools/influencers/portrait.py: the picture's x 418..1281
     at 1.2 times, on a card of 1036 x 1340) */
  const PHONE = window.matchMedia('(max-width: 640px)');
  const GEO = {
    wide: { hole: 'ellipse 25% 27% at 49.9% 16%', planet: [0.4791, 0.6764], reveal: '47.91% 61.54%', reach: 1.0992,
      title: ['inset(24.2% 64.5% 68.8% 35.5%)', 'inset(24.2% 35.7% 68.8% 35.5%)'], streak: ['35.5%', '64.3%'] },
    phone: { hole: 'ellipse 51.37% 21.45% at 54.12% 12.71%', planet: [0.5004, 0.5373], reveal: '50.04% 53.73%', reach: 1,
      title: ['inset(19.22% 75.47% 75.22% 24.53%)', 'inset(19.22% 16.29% 75.22% 24.53%)'], streak: ['24.53%', '83.71%'] },
  };
  const geo = () => (PHONE.matches ? GEO.phone : GEO.wide);
  /* the orbit overlay follows: the card's part of the picture, and in its mask the creators' places on the card */
  const svg = sec.querySelector('.inf-orbit__svg'), hide = sec.querySelector('[data-hide]');
  const frame = () => {
    svg.setAttribute('viewBox', PHONE.matches ? svg.dataset.viewM : '0 0 1774 887');
    hide.setAttribute('mask', PHONE.matches ? 'url(#tqHideM)' : 'url(#tqHide)');
  };
  frame();
  if (PHONE.addEventListener) PHONE.addEventListener('change', frame);
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = (n) => r.querySelector('[data-fx="' + n + '"]');
  const G = (i) => r.querySelector('[data-group="' + i + '"]');
  const L = (g, n) => g.querySelector('[data-l="' + n + '"]');
  const mask = (el, v) => { el.style.webkitMaskImage = v; el.style.maskImage = v; };
  let active = 0, busy = false;

  /* the comet: a light and its trail running the orbit (9 s a lap), only while the block is on screen, drawn on one
     canvas (one layer: animating the SVG line's dashes repainted the whole card every frame, and 21 moving dots meant 21
     layers each clipped by the card's rounded corners, which Safari masks one by one). The orbit's points are worked out
     once per size; the comet goes out of sight where a creator stands (the orbit's mask for the current layout) and at
     the orbit's two open ends. Touch devices draw it 30 times a second (a 9-second lap still glides), drawing at 1.5x. */
  const orbitPath = sec.querySelector('#tqOrbit');
  const cv = sec.querySelector('[data-comet]');
  const ctx = cv && cv.getContext && cv.getContext('2d');
  const COARSE = window.matchMedia('(pointer: coarse)').matches;
  const LAP = 9000, N = 600, TRAIL = 0.12, HEAD0 = 0.117;   // a lap; points on it; the trail's length and the head's start (of a lap)
  let pts = null, vis = null, built = '', playing = false, raf = 0, t0 = 0, pausedAt = 0, prevT = 0, hiddenNow = false;
  const hideShapes = () => {
    const m = sec.querySelector(PHONE.matches ? '#tqHideM' : '#tqHide');
    const n = (e, a) => +e.getAttribute(a);
    return {
      c: [...m.querySelectorAll('g circle')].map((e) => [n(e, 'cx'), n(e, 'cy'), n(e, 'r')]),
      r: [...m.querySelectorAll('g rect')].map((e) => [n(e, 'x'), n(e, 'y'), n(e, 'width'), n(e, 'height')]),
    };
  };
  const buildComet = () => {
    if (still() || !orbitPath || !ctx || !orbitPath.getTotalLength) return;
    const W = r.clientWidth, H = r.clientHeight, vb = svg.viewBox.baseVal;
    const key = W + 'x' + H + ':' + vb.x + ',' + vb.width;
    if (!W || key === built) return;
    built = key;
    const dpr = Math.min(window.devicePixelRatio || 1, COARSE ? 1.5 : 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sx = W / vb.width, sy = H / vb.height, total = orbitPath.getTotalLength();
    const hs = hideShapes();
    const hidden = (x, y) => hs.c.some(([cx, cy, rr]) => Math.hypot(x - cx, y - cy) < rr)
      || hs.r.some(([rx, ry, rw, rh]) => x > rx && x < rx + rw && y > ry && y < ry + rh);
    pts = new Float32Array((N + 1) * 2); vis = new Float32Array(N + 1);
    for (let k = 0; k <= N; k++) {
      const p = orbitPath.getPointAtLength(total * k / N), u = k / N;
      pts[k * 2] = (p.x - vb.x) * sx; pts[k * 2 + 1] = (p.y - vb.y) * sy;
      vis[k] = hidden(p.x, p.y) ? 0 : Math.max(0, Math.min(1, u / 0.015, (1 - u) / 0.015));
    }
    for (let pass = 0; pass < 3; pass++) for (let k = 1; k < N; k++) vis[k] = Math.min(vis[k], (vis[k - 1] + vis[k] * 2 + vis[k + 1]) / 4 + .25);   // soft edges where it hides
    draw(prevT);
  };
  const at = (u) => {   // a point on the lap at u (0..1), with its visibility
    const f = u * N, k = Math.min(N - 1, Math.floor(f)), a = f - k;
    return [pts[k * 2] + (pts[k * 2 + 2] - pts[k * 2]) * a, pts[k * 2 + 1] + (pts[k * 2 + 3] - pts[k * 2 + 1]) * a, vis[k] + (vis[k + 1] - vis[k]) * a];
  };
  const draw = (t) => {
    if (!pts) return;
    /* each frame from a clean canvas: no transform, no blending left over, the whole of it cleared */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(cv.width / (cv.clientWidth || cv.width), 0, 0, cv.height / (cv.clientHeight || cv.height), 0, 0);
    if (hiddenNow) return;
    const head = (HEAD0 + t / LAP) % 1;
    /* the trail: a thin line fading behind the head (owner's wish: one neat thin line, no beads, no thick glow). Drawn
       as nested runs from the head back, each one continuous (one path, butt ends, round joins: nothing overlaps
       inside it), the shorter ones on top: their faint alphas add up toward the head. Where the orbit hides (a
       creator, its open ends) a run stops. */
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 1.6;
    const RUNS = 14, STEP = TRAIL / 48;
    for (let k = RUNS; k >= 1; k--) {
      const len = TRAIL * k / RUNS;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.95 / RUNS * 1.6).toFixed(3) + ')';
      ctx.beginPath();
      let open = false, last = null;
      for (let d = 0; d <= len + 1e-6; d += STEP) {
        let u = head - d; if (u < 0) u += 1;
        const p = at(u);
        const jump = last && Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 80;
        if (p[2] < 0.5 || jump) { open = false; last = p; continue; }
        if (open) ctx.lineTo(p[0], p[1]); else { ctx.moveTo(p[0], p[1]); open = true; }
        last = p;
      }
      ctx.stroke();
    }
    // the head: a small soft light
    const h = at(head);
    if (h[2] > 0.01) {
      const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 8);
      g.addColorStop(0, 'rgba(255,255,255,' + h[2] + ')'); g.addColorStop(.3, 'rgba(255,255,255,' + (.7 * h[2]) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], 8, 0, Math.PI * 2); ctx.fill();
    }
  };
  let lastDraw = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (COARSE && now - lastDraw < 31) return;   // touch devices: 30 a second
    lastDraw = now;
    prevT = now - t0;
    draw(prevT);
  };
  const pauseComet = () => { playing = false; if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } };
  const playComet = () => {
    if (still()) return;
    playing = true; buildComet();
    if (!raf && !hiddenNow) { const now = performance.now(); t0 = pausedAt ? t0 + (now - pausedAt) : now; pausedAt = 0; raf = requestAnimationFrame(loop); }
  };
  const holdComet = (on) => {   /* out of sight (and not drawn) while a platform change plays */
    hiddenNow = on;
    if (on) { if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } if (pts) ctx.clearRect(0, 0, cv.width, cv.height); }
    else if (playing) playComet();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? playComet() : pauseComet())), { rootMargin: '100px 0px' }).observe(r);
  } else playComet();
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (built) buildComet(); }).observe(r);
  if (PHONE.addEventListener) PHONE.addEventListener('change', () => { if (built) buildComet(); });   /* after frame(): the new view is set */

  const select = (i) => {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    r.setAttribute('aria-label', (r.dataset.aria || 'Creators on') + ' ' + NAMES[i]);
    sec.dataset.pal = String(i);
    if (bar) bar.style.setProperty('--tab', String(i));
  };

  /* ---- the liquid glass (Chromium): a displacement map for a pill of w x h, its edge band bending inwards (and, for
     the lens, a slight magnification), as in the design */
  const bar = sec.querySelector('[data-bar]');
  const glassMap = (w, h, band, magnify) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
    const rr = h / 2, cx = w / 2, cy = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + .5, py = y + .5;
      const qx = Math.abs(px - cx) - (cx - rr), qy = Math.abs(py - cy) - (cy - rr);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const dist = -(Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rr);
      let nx, ny;
      if (qx > 0) { const l = Math.hypot(ox, oy) || 1; nx = ox / l; ny = oy / l; } else { nx = 0; ny = 1; }
      nx *= Math.sign(px - cx) || 1; ny *= Math.sign(py - cy) || 1;
      const t = Math.max(0, Math.min(1, 1 - dist / band)), m = t * t;
      let dx = -nx * m, dy = -ny * m;
      if (magnify) { dx -= (px - cx) / cx * magnify; dy -= (py - cy) / cy * magnify; }
      dx = Math.max(-1, Math.min(1, dx)); dy = Math.max(-1, Math.min(1, dy));
      const k = (y * w + x) * 4;
      d[k] = 128 + dx * 127; d[k + 1] = 128 + dy * 127; d[k + 2] = 128; d[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  };
  const setMap = (name, url, w, h, scale) => {
    const fe = document.querySelector('[data-map="' + name + '"]');
    if (!fe) return;
    fe.setAttribute('href', url); fe.setAttribute('width', w); fe.setAttribute('height', h);
    [1, 1.1, 1.2].forEach((f, k) => {
      const dm = document.querySelector('[data-s="' + name + (k + 1) + '"]');
      if (dm) dm.setAttribute('scale', Math.round(scale * (name === 'lens' ? [1, 1.12, 1.24][k] : f)));
    });
  };
  let gW = 0, gH = 0;
  const buildGlass = () => {
    const w = Math.round(bar.offsetWidth), h = Math.round(bar.offsetHeight);
    if (!w || !h || (w === gW && h === gH)) return;
    gW = w; gH = h;
    const lw = Math.round((w - 6) / 3), lh = h - 6;
    setMap('bar', glassMap(w, h, h * 0.42, 0), w, h, h * 0.9);
    setMap('lens', glassMap(lw, lh, lh * 0.5, 0.22), lw, lh, lh * 0.8);
    bar.classList.add('is-liquid');
  };
  if (bar && /Chrome\//.test(navigator.userAgent) && 'ResizeObserver' in window) {
    new ResizeObserver(buildGlass).observe(bar);
  }

  async function play(fi, ti) {
    const from = G(fi), to = G(ti);
    to.removeAttribute('data-off');
    to.style.visibility = 'visible'; to.style.zIndex = 2; from.style.zIndex = 1;

    if (still()) {
      await to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }).finished;
      from.style.visibility = 'hidden';
      return;
    }

    const rr = r.getBoundingClientRect(), rz = r.currentCSSZoom || 1, rect = { width: rr.width / rz, height: rr.height / rz };   /* in its own pixels inside a zoomed block (site.css) */
    const g = geo();
    const cx = rect.width * g.planet[0], cy = rect.height * g.planet[1];
    const R = Math.max(...[[0, 0], [rect.width, 0], [0, rect.height * g.reach], [rect.width, rect.height * g.reach]].map(([x, y]) => Math.hypot(x - cx, y - cy))) + 260;   /* to the far corners (and the strip's) */
    const REVEAL = 'radial-gradient(circle at ' + g.reveal + ',#000 calc(var(--r) - 240px),transparent var(--r))';
    const HOLE = 'radial-gradient(' + g.hole + ',transparent 72%,#000 100%)';
    const tint = TINT[ti];
    mask(to, REVEAL);
    to.classList.add('is-playing');
    /* the comet steps aside while the change plays */
    holdComet(true);
    const bg = L(to, 'bg'), sky = L(to, 'sky');
    mask(bg, HOLE);
    sky.style.opacity = 1;
    ['shock1', 'shock2', 'draw'].forEach((n) => F(n).setAttribute('stroke', tint));
    F('streak').style.boxShadow = '0 0 18px 6px ' + tint;

    const ease = 'cubic-bezier(.6,.02,.22,1)', wipe = 'cubic-bezier(.65,0,.25,1)';
    const anims = [];
    const A = (el, kf, o) => { const a = el.animate(kf, Object.assign({ fill: 'both' }, o)); anims.push(a); return a; };

    A(F('flash'), [{ opacity: 0 }, { opacity: 0.9, offset: 0.18 }, { opacity: 0 }], { duration: 1000, easing: 'ease-out' });
    A(F('shock1'), [{ transform: 'scale(.02)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.15,.6,.25,1)' });
    A(F('shock2'), [{ transform: 'scale(.02)', opacity: 0.8 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 1500, delay: 180, easing: 'cubic-bezier(.15,.6,.25,1)' });
    A(to, [{ '--r': '0px' }, { '--r': R + 'px' }], { duration: 1800, easing: ease });
    A(L(to, 'edge'), [{ opacity: 0 }, { opacity: 0.9, offset: 0.12 }, { opacity: 0.75, offset: 0.75 }, { opacity: 0 }], { duration: 1800 });
    A(from, [
      { transform: 'scale(1)', filter: 'hue-rotate(0deg) saturate(1) brightness(1) blur(0px)' },
      { transform: 'scale(1.07)', filter: OUT_FILTER[ti] },
    ], { duration: 1800, easing: ease });
    A(L(to, 'drift'), [{ transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 2600, easing: 'cubic-bezier(.16,.8,.2,1)' });
    A(L(to, 'planet'), [
      { opacity: 1, filter: 'brightness(1)', transform: 'scale(1)' },
      { opacity: 1, filter: 'brightness(2.4)', transform: 'scale(1.06)', offset: 0.3 },
      { opacity: 1, filter: 'brightness(1)', transform: 'scale(1)' },
    ], { duration: 1400, easing: 'ease-out' });
    A(L(to, 'icon'), [{ opacity: 0, filter: 'blur(' + B(20) + 'px) brightness(3)' }, { opacity: 1, filter: 'blur(0px) brightness(1)' }], { duration: 1400, delay: 750, easing: 'cubic-bezier(.3,0,.2,1)' });
    A(L(to, 'title'), [
      { opacity: 1, clipPath: g.title[0], filter: 'brightness(2.6)' },
      { opacity: 1, clipPath: g.title[1], filter: 'brightness(1)' },
    ], { duration: 1000, delay: 1000, easing: wipe });
    A(F('streak'), [{ left: g.streak[0], opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { left: g.streak[1], opacity: 0 }], { duration: 1000, delay: 1000, easing: wipe });
    A(F('draw'), [{ strokeDashoffset: 1000, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.75 }, { strokeDashoffset: 0, opacity: 0 }], { duration: 2100, delay: 250, easing: 'cubic-bezier(.5,0,.3,1)' });
    A(F('ftrail'), [{ strokeDashoffset: 0, opacity: 0.8 }, { opacity: 0.8, offset: 0.9 }, { strokeDashoffset: -1000, opacity: 0 }], { duration: 1700, delay: 200, easing: 'cubic-bezier(.4,0,.3,1)' });
    A(F('fhead'), [{ strokeDashoffset: -214, opacity: 1 }, { opacity: 1, offset: 0.9 }, { strokeDashoffset: -1214, opacity: 0 }], { duration: 1700, delay: 200, easing: 'cubic-bezier(.4,0,.3,1)' });
    r.querySelectorAll('[data-sheen]').forEach((el, i) =>
      A(el, [{ transform: 'translateX(-130%)' }, { transform: 'translateX(130%)' }], { duration: 800, delay: 1500 + i * 110, easing: 'cubic-bezier(.5,0,.3,1)' }));

    await Promise.all(anims.map((a) => a.finished.catch(() => {})));
    from.style.visibility = 'hidden';
    mask(to, 'none'); mask(bg, 'none');
    to.classList.remove('is-playing');
    holdComet(false);
    sky.style.opacity = 0;
    anims.forEach((a) => a.cancel());
  }

  const go = (to) => {
    const from = active;
    if (busy || to === from) return;
    busy = true;
    active = to;
    select(to);
    play(from, to).finally(() => { busy = false; });
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => go(i));
    t.addEventListener('keydown', (e) => {   /* arrows move along the tabs */
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const n = (i + d + tabs.length) % tabs.length;
      tabs[n].focus();
      go(n);
    });
  });
  select(0);
})();

/* /for-influencers/: "Incentive trips" (owner's design "Incentive Trips", 7d). The water in its "ON US." drifts (a CSS
 * animation, influencers.css .inf-trip__water) only while the block is on screen: off it the animation is paused, so
 * the page does not paint it for nothing. */
(function () {
  'use strict';
  const sec = document.querySelector('[data-trip]');
  if (!sec || !('IntersectionObserver' in window)) { if (sec) sec.classList.add('is-on'); return; }
  new IntersectionObserver((es) => es.forEach((e) => sec.classList.toggle('is-on', e.isIntersecting)), { rootMargin: '80px 0px' }).observe(sec);
})();

/* /for-influencers/: "Three numbers" rows (influencers.css .inf-nums__row). A row opens (grows, its line comes in) while
 * pointed at or focused, by CSS; on touch screens a tap opens it (and closes the one open before); a second tap on it,
 * or a tap anywhere else on the page, closes it. aria-expanded follows what shows. */
(function () {
  'use strict';
  const rows = [...document.querySelectorAll('[data-nums-row]')];
  if (!rows.length) return;
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const set = (r, on) => { r.classList.toggle('is-open', on); r.setAttribute('aria-expanded', on ? 'true' : 'false'); };
  rows.forEach((r) => {
    r.addEventListener('click', () => { if (hover.matches) return; const on = !r.classList.contains('is-open'); rows.forEach((x) => set(x, x === r && on)); });
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const on = !r.classList.contains('is-open'); rows.forEach((x) => set(x, x === r && on)); } });
    r.addEventListener('mouseenter', () => { if (hover.matches) r.setAttribute('aria-expanded', 'true'); });
    r.addEventListener('mouseleave', () => { if (hover.matches && !r.classList.contains('is-open')) r.setAttribute('aria-expanded', 'false'); });
    r.addEventListener('focus', () => r.setAttribute('aria-expanded', 'true'));
    r.addEventListener('blur', () => set(r, false));
  });
  /* a tap anywhere else on the page closes the open row (touch screens) */
  document.addEventListener('click', (e) => {
    if (hover.matches || e.target.closest('[data-nums-row]')) return;
    rows.forEach((x) => { if (x.classList.contains('is-open')) { set(x, false); x.blur(); } });
  });
})();

/* /for-influencers/: the earnings calculator (influencers.css .inf-calc). The home page's own sum: clients × lots a
 * client takes a month × $7.50 a lot; a day is a thirtieth of the month, a year twelve months. The counter's drums
 * roll to the clients' number, the slider's filled part follows the knob, the estimate counts to its new value. */
(function () {
  'use strict';
  const RATE = 7.5, LOTS = 130;   /* $ a lot; lots per client a month (the home calculator's starting value) */
  const PER = { day: 1 / 30, month: 1, year: 12 };
  /* the calculators (the briefcase; on phones the glass case instead): each its controls; the notes on its floor. While its lid is shut no notes: they drop in
     once it has opened */
  document.querySelectorAll('[data-calc-case]').forEach((box) => {
    const lid = box.hasAttribute('data-case2') && 'IntersectionObserver' in window;
    if (lid) box.classList.add('is-armed');
    let open = !lid;
    const range = box.querySelector('[data-calc-range]'), sum = box.querySelector('[data-calc-sum]'), per = box.querySelector('[data-calc-per]');
    const reels = [...box.querySelectorAll('[data-calc-reel]')], tabs = [...box.querySelectorAll('[data-calc-p]')];
    const track = range.parentNode;
    const stacks = [...box.querySelectorAll('[data-calc-stack]')];
    let lit = 0;
    const per1 = Number(box.dataset.stackClients) || 66.7;   /* clients a stack: the phones' glass case its own (90.5) */
    /* the notes on the case's floor: one stack per ~67 clients (3 at the design's 181), up to 15 (the floor first, then a second layer, then a third in front); new ones drop in one
       after another, ones taken away go together */
    const showStacks = (c) => {
      if (!open) return;
      const n = Math.min(stacks.length, Math.max(1, Math.ceil(c / per1)));
      stacks.forEach((el, i) => { const on = i < n; if (on && !el.classList.contains('is-on')) { el.style.transitionDelay = Math.max(0, i - lit) * 90 + 'ms'; el.classList.add('is-on'); } else if (!on) { el.style.transitionDelay = '0ms'; el.classList.remove('is-on'); } });
      lit = n;
    };
    let p = 'year', shown = null, raf = 0;
    const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
    const fit = (txt) => { const n = txt.length; sum.parentNode.style.setProperty('--sf', n <= 7 ? 64 : n <= 9 ? 56 : n <= 11 ? 46 : 38); };
    const tween = (to) => {
      cancelAnimationFrame(raf);
      const from = shown == null ? to : shown, t0 = performance.now(), D = 600;
      const step = (now) => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; const t = money(shown); fit(money(to)); sum.textContent = t; if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    const render = () => {
      const c = Number(range.value), d = String(c).padStart(4, '0');
      reels.forEach((r, i) => { r.style.transform = 'translateY(' + (-Number(d[i]) * 10) + '%)'; });
      track.style.setProperty('--p', ((c - Number(range.min)) / (Number(range.max) - Number(range.min)) * 100).toFixed(2) + '%');
      tween(c * LOTS * RATE * PER[p]);
      showStacks(c);
    };
    range.addEventListener('input', render);
    tabs.forEach((t) => t.addEventListener('click', () => {
      p = t.dataset.calcP;
      tabs.forEach((x) => x.setAttribute('aria-selected', x === t ? 'true' : 'false'));
      if (per.dataset[p]) per.textContent = per.dataset[p];
      render();
    }));
    render();
    /* the lid: shut until the block is well on screen, then it lifts, once (influencers.css), and the notes drop in */
    if (lid) {
      const io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        requestAnimationFrame(() => box.classList.add('is-open'));
        setTimeout(() => { open = true; showStacks(Number(range.value)); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 950);
      }, { threshold: .55 });
      io.observe(box.querySelector('.inf-case2__scene'));
    }
  });
})();

/* /for-influencers/: "Next star", the last block: its night sky's stars, drawn once on one canvas (again when its size
 * changes): small faint ones, a few brighter with a soft halo. They fade in and out with the band (a CSS mask). */
document.querySelectorAll('[data-star-sky]').forEach((cv) => {   /* the top one, and on desktops one over the way out at the foot */
  const ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  const foot = cv.dataset.starSky === 'foot';
  let built = '';
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight, key = w + 'x' + h;
    if (!w || !h || key === built) return;
    built = key;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    let seed = foot ? 13 : 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   /* the same sky every time */
    if (matchMedia('(min-width: 641px)').matches) {
      /* desktops: the canvas lies over the light-to-night ramp above the picture (influencers.css): stars ink from the
         home FAQ's grey on the light to white on the night, the brightest as small four-point sparks (as on the home) */
      const n = Math.round(w * h / 5200);
      for (let i = 0; i < n; i++) {
        const x = rnd() * w, y = (.08 + rnd() * .84) * h, b = rnd(), k = foot ? 1 - y / h : y / h, e = k * k * (3 - 2 * k);   /* white on the night, grey on the light */
        ctx.fillStyle = 'rgb(' + Math.round(132 + 123 * e) + ',' + Math.round(138 + 117 * e) + ',' + Math.round(147 + 108 * e) + ')';
        ctx.globalAlpha = .3 + b * .6;
        if (b > .9) {
          const L = 3 + (b - .9) * 40, d = .8;
          ctx.beginPath();
          ctx.moveTo(x, y - L); ctx.lineTo(x + d, y); ctx.lineTo(x, y + L); ctx.lineTo(x - d, y); ctx.closePath();
          ctx.moveTo(x - L, y); ctx.lineTo(x, y - d); ctx.lineTo(x + L, y); ctx.lineTo(x, y + d); ctx.closePath();
          ctx.fill();
        } else { const s = .8 + b * 1.3; ctx.fillRect(x - s / 2, y - s / 2, s, s); }
      }
      ctx.globalAlpha = 1;
      return;
    }
    const n = Math.round(w * h / 2600);
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, b = rnd(), r = .35 + b * b * 1.1;
      ctx.fillStyle = 'rgba(' + (200 + rnd() * 55 | 0) + ',' + (215 + rnd() * 40 | 0) + ',255,' + (.25 + b * .65).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (b > .93) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
        g.addColorStop(0, 'rgba(190,215,255,.35)'); g.addColorStop(1, 'rgba(190,215,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 6, 0, Math.PI * 2); ctx.fill();
      }
    }
  };
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(cv);
  else window.addEventListener('resize', draw, { passive: true });
});

/* /for-influencers/: "How it works" (owner's "How It Works · DM v2"). The chat plays the four steps, 3.6 s each: a
 * typing bubble; at 0.7 s the step's card comes in (its capsule lit, its fill and its story bar running across over
 * the step, a line from the card to the capsule); at 62% its chip says "done" and the capsule's tick pops; then the
 * next. After the fourth the "commission paid" note, then all again. A capsule clicked jumps to its step. It plays
 * only while on screen (and starts over there). The block is scaled as one (zoom, --dmz) to its column and the
 * screen. Reduced motion: the finished chat, no line. */
(() => {
  const sec = document.querySelector('[data-how]');
  const dm = sec && sec.querySelector('[data-dm]');
  if (!dm) return;
  const S = 3600;
  const $$ = (q) => [...dm.querySelectorAll(q)];
  const rows = $$('[data-dm-row]'), cards = $$('[data-dm-card]'), bars = $$('[data-dm-bar]'), fills = $$('[data-dm-fill]');
  const intro = $$('[data-dm-intro]'), typingEl = dm.querySelector('[data-dm-typing]'), push = dm.querySelector('[data-dm-push]');
  const statusEl = dm.querySelector('[data-dm-status]'), stepEl = dm.querySelector('[data-dm-step]');
  const svg = dm.querySelector('[data-dm-svg]'), path = dm.querySelector('[data-dm-path]'), dA = dm.querySelector('[data-dm-a]'), dB = dm.querySelector('[data-dm-b]');
  const pulse = dm.querySelector('[data-dm-pulse]'), grad = dm.querySelector('[data-dm-grad]');
  const PHONE = window.matchMedia('(max-width: 640px)');
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = -1, phase = 0, pre = false, timers = [], raf = 0, lastI = -1, t0 = 0, on = false;

  /* the scale: the design's width (1160, phones 400) to the column, and (wider screens) its height to the screen and the
     whole block to the site's heading + picture standard (as tall as the black hole of /ib-tools/: site.css --cb-h, half
     the gap above and under it included; owner's wish, November 2026; from 901px), at least 0.6 there so the steps stay legible */
  const probe = document.createElement('i');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;left:0;top:0;width:var(--tq-gap,0px);height:var(--cb-h,0px);visibility:hidden;pointer-events:none';
  sec.appendChild(probe);
  const fit = () => {
    dm.style.setProperty('--dmz', '1');
    const pe = dm.parentElement, cs = getComputedStyle(pe), col = pe.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    let z;
    if (PHONE.matches) z = Math.min(1, col / 400);
    else if (innerWidth > 900) {
      const sz = sec.currentCSSZoom || 1, ss = getComputedStyle(sec), d = dm.getBoundingClientRect().height / sz, rest = sec.getBoundingClientRect().height / sz - d;
      const std = probe.offsetHeight ? (probe.offsetHeight + parseFloat(ss.paddingTop) + parseFloat(ss.paddingBottom) - probe.offsetWidth - rest) / Math.max(1, d) : 1;
      z = Math.max(.55, Math.min(1, col / 1160, (window.innerHeight - 250) / Math.max(1, dm.offsetHeight), Math.max(.6, std)));
    } else z = Math.max(.55, Math.min(1, col / 1160, (window.innerHeight - 250) / Math.max(1, dm.offsetHeight)));
    dm.style.setProperty('--dmz', z.toFixed(4));
  };

  const render = () => {
    rows.forEach((r, i) => {
      const done = step > i, act = step === i;
      r.classList.toggle('is-act', act); r.classList.toggle('is-done', done); r.classList.toggle('is-dim', step >= 0 && !act);
      r.classList.toggle('is-tick', done || (act && phase === 2));
      const w = done || (act && !pre) ? '100%' : '0%', tr = act && !pre ? 'width ' + S + 'ms linear' : 'width .35s ease';
      fills[i].style.transition = tr + ', opacity .6s ease'; fills[i].style.width = w;
      bars[i].style.transition = tr; bars[i].style.width = w;
    });
    cards.forEach((c, i) => {
      const show = step > i || (step === i && phase >= 1), done = step > i || (step === i && phase === 2);
      c.hidden = !show;
      c.classList.toggle('is-act', step === i); c.classList.toggle('is-done', done); c.classList.toggle('is-past', step > i);
      c.querySelector('[data-dm-mark]').textContent = step > i ? '✓' : String(i + 1);
      const chip = c.querySelector('[data-dm-chip]'); if (chip) chip.textContent = done ? chip.dataset.b : chip.dataset.a;
      const j = c.querySelector('[data-dm-join]'); if (j) j.textContent = done ? j.dataset.b : j.dataset.a;
    });
    const typing = step >= 0 && step <= 3 && phase === 0;
    intro.forEach((e) => { e.hidden = step < 0; });
    typingEl.hidden = !typing;
    push.hidden = step !== 4;
    statusEl.textContent = typing ? statusEl.dataset.b : statusEl.dataset.a;
    statusEl.classList.toggle('is-typing', typing);
    stepEl.textContent = step >= 0 && step <= 3 ? stepEl.dataset.step + ' ' + (step + 1) + '/4' : (step === 4 ? stepEl.dataset.done : '');
  };
  const set = (o) => { if ('step' in o) step = o.step; if ('phase' in o) phase = o.phase; if ('pre' in o) pre = o.pre; render(); };
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const run = (i) => {
    clear();
    if (i > 3) {
      set({ step: 4, phase: 2, pre: false });
      at(4200, () => set({ step: -1, phase: 0 }));
      at(5000, () => run(0));
      return;
    }
    set({ step: i, phase: 0, pre: true });
    requestAnimationFrame(() => requestAnimationFrame(() => set({ pre: false })));
    at(700, () => set({ phase: 1 }));
    at(S * .62, () => set({ phase: 2 }));
    at(S, () => run(i + 1));
  };

  /* the line: from the right edge of the step's card to its capsule's left, a gentle S, drawn in, a dot running on it */
  const line = () => {
    raf = requestAnimationFrame(line);
    const hide = () => { svg.style.opacity = '0'; lastI = -1; };
    const i = step, cap = rows[i], card = cards[i];
    if (PHONE.matches || i < 0 || i > 3 || phase < 1 || !card || card.hidden) return hide();
    const G = dm.getBoundingClientRect(), z = dm.offsetWidth ? G.width / dm.offsetWidth : 1;
    const a = card.getBoundingClientRect(), b = cap.getBoundingClientRect();
    const x1 = (a.right - G.left) / z + 2, y1 = (a.top + a.height / 2 - G.top) / z, x2 = (b.left - G.left) / z - 8, y2 = (b.top + b.height / 2 - G.top) / z;
    if (x2 - x1 < 40) return hide();
    const dx = (x2 - x1) * .5;
    path.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2);
    dA.setAttribute('cx', x1); dA.setAttribute('cy', y1); dB.setAttribute('cx', x2); dB.setAttribute('cy', y2);
    grad.setAttribute('x1', x1); grad.setAttribute('x2', x2); grad.setAttribute('y1', y1); grad.setAttribute('y2', y2);
    const now = performance.now();
    if (i !== lastI) {
      lastI = i; t0 = now;
      path.style.transition = 'none'; path.style.strokeDashoffset = '1'; path.getBoundingClientRect();
      path.style.transition = 'stroke-dashoffset .7s cubic-bezier(.4,0,.2,1)'; path.style.strokeDashoffset = '0';
    }
    const t = ((now - t0) % 1800) / 1800, pt = path.getPointAtLength(path.getTotalLength() * t);
    pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y); pulse.style.opacity = now - t0 > 700 ? String(Math.sin(t * Math.PI)) : '0';
    svg.style.opacity = '1';
  };

  rows.forEach((r, i) => r.addEventListener('click', () => { if (!REDUCE && on) run(i); }));
  fit();
  window.addEventListener('resize', fit, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (REDUCE || !('IntersectionObserver' in window)) { set({ step: 4, phase: 2 }); push.hidden = true; return; }
  render();
  new IntersectionObserver((es) => {
    const vis = es.some((e) => e.isIntersecting);
    if (vis && !on) { on = true; fit(); timers.push(setTimeout(() => run(0), 400)); if (!raf) raf = requestAnimationFrame(line); }
    else if (!vis && on) { on = false; clear(); cancelAnimationFrame(raf); raf = 0; set({ step: -1, phase: 0 }); svg.style.opacity = '0'; lastI = -1; }
  }, { threshold: .3 }).observe(dm);
})();

/* /for-influencers/ on phones: "Wherever your audience is" as the owner's Audience_Space_Mobile (influencers.css
 * «Audience on phones»). The card is the design's 358 x 530, zoomed to the column (at most 1.2x); the platforms take
 * turns every 5 s (YouTube, Telegram, Instagram) while the card is on screen and the tab is shown, never under reduced
 * motion; a tab picks its platform and stops the turns, as in the design. */
(() => {
  const root = document.querySelector('[data-asm]');
  if (!root) return;
  const wrap = root.querySelector('[data-asm-wrap]'), card = root.querySelector('[data-asm-card]');
  const tabs = [...root.querySelectorAll('[data-asm-tab]')];
  const ORDER = ['yt', 'tg', 'ig'];
  const set = (p) => { root.dataset.p = p; tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.asmTab === p))); };
  /* 85% of the column (owner, 24.12.2026: the block 15% smaller on phones) */
  const fit = () => { const w = wrap.clientWidth; if (w) card.style.zoom = (Math.min(1.2, w / 358) * .85).toFixed(4); };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(wrap);
  else window.addEventListener('resize', fit, { passive: true });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let iv = 0, on = false, picked = false;
  const halt = () => { clearInterval(iv); iv = 0; };
  const run = () => {
    if (iv || !on || picked || reduce) return;
    iv = setInterval(() => { if (!document.hidden) set(ORDER[(ORDER.indexOf(root.dataset.p) + 1) % ORDER.length]); }, 5000);
  };
  tabs.forEach((t) => t.addEventListener('click', () => { picked = true; halt(); set(t.dataset.asmTab); }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { on = e.isIntersecting; if (on) run(); else halt(); })).observe(card);
  }
})();

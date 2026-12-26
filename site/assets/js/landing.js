/* TradeQuo Partner Program — landing behaviour.
 * Ported from the Claude Design component (Partner Program v2.dc.html). */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const ref = (name) => $('[data-ref="' + name + '"]');
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const pad = (n) => String(n).padStart(2, '0');
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const MOTION = 0.7; /* design prop motionLevel = 70% */

  /* ---- magnetic CTAs: buttons lean toward the pointer --------------------- */
  function startDock() {
    if (!matchMedia('(hover: hover)').matches || reducedMotion()) return;
    let cur = null;
    const reset = (el) => { el.style.setProperty('--tqx', '0px'); el.style.setProperty('--tqy', '0px'); el.style.removeProperty('--tqmx'); };
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.tq-dock, .tq-launch, .tq-logo, .tq-crys, .tq-rglass');
      if (cur && cur !== el) { reset(cur); cur = null; }
      if (!el) return;
      cur = el;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--tqx', ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px');
      el.style.setProperty('--tqy', ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px');
      if (el.classList.contains('tq-rglass')) el.style.setProperty('--tqmx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');   /* its glare follows */
    }, { passive: true });
  }

  /* ---- the start timer (IB Tools, Sub-IB network: CTA «Start» · Timer) -------------------------------------------
   * 60 ticks round the dial; the red arc runs round with the seconds of a countdown from data-seconds (then from two
   * minutes again, shown as mm:ss), "Live in" shows it; on hover the arc closes the circle. The countdown goes by the clock, and is
   * drawn only while the timer is near the screen. */
  function startStartTimer() {
    $$('[data-start-timer]').forEach((wrap) => {
      const C = 540.35, NS = 'http://www.w3.org/2000/svg', pad = (n) => String(n).padStart(2, '0');
      const a = $('.tq-start', wrap), arc = $('.tq-start__arc', wrap), g = $('.tq-start__ticks', wrap), out = $('.tq-start__time', wrap);
      const t0 = parseInt(wrap.getAttribute('data-seconds'), 10) || 120, full = 120, began = Date.now();   /* a two-minute countdown, round and round */
      let hover = false, iv = 0;
      for (let i = 0; i < 60; i++) {
        const l = document.createElementNS(NS, 'line'), major = i % 5 === 0;
        l.setAttribute('x1', 100); l.setAttribute('x2', 100); l.setAttribute('y1', major ? 2 : 5); l.setAttribute('y2', 9);
        l.setAttribute('stroke', major ? 'rgba(10,10,10,0.55)' : 'rgba(10,10,10,0.22)');
        l.setAttribute('stroke-width', 1.4); l.setAttribute('stroke-linecap', 'round');
        l.setAttribute('transform', 'rotate(' + i * 6 + ' 100 100)');
        g.appendChild(l);
      }
      const render = () => {
        const run = Math.floor((Date.now() - began) / 1000);
        const t = run <= t0 ? t0 - run : full - ((run - t0 - 1) % (full + 1));
        const sec = (60 - (t % 60)) % 60;
        if (!hover) {
          arc.style.transition = sec === 0 || reducedMotion() ? 'none' : '';
          arc.style.strokeDashoffset = C * (1 - sec / 60);
        }
        out.textContent = pad(Math.floor(t / 60)) + ':' + pad(t % 60);
      };
      a.addEventListener('mouseenter', () => { hover = true; a.classList.add('is-hover'); arc.style.transition = ''; arc.style.strokeDashoffset = 0; });
      a.addEventListener('mouseleave', () => { hover = false; a.classList.remove('is-hover'); render(); });
      render();
      whileVisible(wrap, '200px', () => { if (!iv) { render(); iv = setInterval(render, 1000); } }, () => { clearInterval(iv); iv = 0; });
    });
  }

  /* ---- embeds: auto-height + "scroll to section" requests ------------------ */
  function startIframeFit() {
    window.addEventListener('message', (e) => {
      if (e.origin !== location.origin) return;
      const d = e.data;
      if (d && d.tqGo) {
        const t = document.getElementById(d.tqGo);
        if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY, behavior: 'smooth' });
        return;
      }
      if (d && d.tqReady) {
        /* an embed drew its first frame: fade it in over its poster */
        $$('iframe').forEach((f) => {
          if (f.contentWindow !== e.source) return;
          f.style.opacity = '1';
          /* a transparent scene must not show its still underneath: hide the poster */
          const poster = f.parentNode && f.parentNode.querySelector('[data-poster]');
          if (poster) poster.style.opacity = '0';
        });
        return;
      }
      if (!d || typeof d.tqFrameH !== 'number' || d.tqFrameH < 50) return;
      $$('iframe').forEach((f) => {
        if (f.contentWindow === e.source) { f.style.height = Math.ceil(d.tqFrameH) + 'px'; f.style.aspectRatio = 'auto'; }
      });
    });
  }

  /* ---- embeds: warm-up, load on approach, pause off-screen -------------------
   * The embeds are same-origin, so they share the page's main thread: anything
   * they do while out of view costs scroll smoothness. They stop rendering once
   * out of view: they poll window.__tqPaused. `data-covered` marks an embed
   * hidden under other content. A display:none embed (the film on phones) never loads. */
  function setEmbedPaused(f) {
    try { if (f.contentWindow) f.contentWindow.__tqPaused = f.dataset.inview !== '1' || f.hasAttribute('data-covered'); } catch (e) {}
  }
  /* A jump from the page menu (or back to the top) flies past embeds: they don't start on the way,
   * only the ones near where it lands, once the page has stopped (no scroll for 200ms). */
  let embedHold = false, embedSettle = () => {};
  function holdEmbeds() {
    embedHold = true;
    let t = 0;
    const quiet = () => { clearTimeout(t); t = setTimeout(() => { removeEventListener('scroll', quiet); embedHold = false; embedSettle(); }, 200); };
    addEventListener('scroll', quiet, { passive: true });
    quiet();
  }
  function startEmbeds() {
    const frames = $$('iframe[data-embed]');
    const pending = new Set(frames);
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
    const start = (f) => {
      if (!pending.has(f)) return;
      pending.delete(f);
      load.unobserve(f);
      f.src = f.dataset.src;
    };
    /* Two ways an embed starts, whichever comes first:
     * - warm-up: the ones marked data-warm (Infinite Flow), in that order, start a moment after the page has loaded
     *   (or at the visitor's first scroll/touch/key, if sooner), in gaps between frames, without waiting for each
     *   other: their start-up is long, and loading them on approach made a visitor who scrolls straight down wait;
     * - approach: any other embed starts once it is 1.5 screens away (in a gap between frames, at most 400ms
     *   later). One only flown past (a jump from the page menu) stays watched and starts when approached again. */
    /* Touch screens (December 2026: on phones a request took long to send): nothing starts while the request form is
     * on screen or being typed in. A scene's start-up (three.js, its shaders, its geometry) took the phone's main
     * thread for some 6 s, and on phones the page's first scroll or touch, which started them, is the visitor reaching
     * the form and filling it in; the form shares that thread. They start once the form is scrolled away. (The form's
     * card: the page's own fields since 8 December 2026, or the CRM's iframe in it while the CRM is not set up.) */
    /* Since 20 December 2026 the phones' first screen is the steps with a button down to the card under them, so the
     * form is off screen at the first touch (the tap on that button) and the scene started while the page slid to it,
     * the form waiting (1.1 s of the main thread in a test): the whole first section (#signup: the steps and the card)
     * counts as the form here. */
    const fbox = matchMedia('(pointer: coarse)').matches ? ($('#signup') || $('form[data-agreement]')) : null;
    let formOn = !!fbox;
    const atForm = () => formOn || (fbox && fbox.contains(document.activeElement));
    const wake = () => { if (atForm()) return; if (started && !saveData) warm(); embedSettle(); };
    if (fbox) {
      new IntersectionObserver((es) => es.forEach((e) => { formOn = e.isIntersecting; wake(); })).observe(fbox);
      window.addEventListener('focus', () => setTimeout(wake, 0));   /* focus back from the form's frame */
    }
    const near = (f) => {
      if (embedHold || atForm() || !f.getClientRects().length) return false;
      const r = f.getBoundingClientRect();
      return r.bottom > -innerHeight * 1.5 && r.top < innerHeight * 2.5;
    };
    const load = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) idle(() => { if (near(en.target)) start(en.target); }, { timeout: 400 }); });
    }, { rootMargin: '150% 0px' });
    embedSettle = () => { if (started) pending.forEach((f) => { if (near(f)) start(f); }); };
    const warm = () => !atForm() && frames.filter((f) => f.dataset.warm && f.getClientRects().length)
      .sort((a, b) => a.dataset.warm - b.dataset.warm)
      .forEach((f) => start(f));
    /* Nothing heavy starts before the visitor does something: the first screen
     * paints and becomes interactive with the main thread to itself. */
    const saveData = navigator.connection && navigator.connection.saveData;
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'];
    let started = false;
    const first = () => {
      if (started) return;
      started = true;
      events.forEach((ev) => window.removeEventListener(ev, first, { passive: true }));
      frames.forEach((f) => load.observe(f));
      if (!saveData) warm();
    };
    events.forEach((ev) => window.addEventListener(ev, first, { passive: true }));
    if (scrollY > 0) first(); /* reload half-way down the page */
    /* the warm-up also starts by itself right after the page's first paint: Infinite Flow's frame loads its still and its
       film (network only), and three.js is on its way from the page's head; the 3D start-up itself waits in the frame for
       the visitor's first move (embeds/infinite-flow.html, window.__tqGo) and goes in small steps; until the scene is
       ready the film of it plays in its place, and the scene picks up from the film's moment */
    /* ...but not while the request form (the CRM's frame in the first screen) is still loading: on a cold visit the
       scene's three.js (~730 KB), its still and its film took the line from the form, which then took over a second
       (owner, 19 December 2026). The warm-up waits for the form's frame to have loaded (landing.html's loader marks
       it: html[data-ghl-loaded], event tq:ghl), at most 4 s; a scroll or touch before that still starts it (first()). */
    const afterForm = (cb) => {
      let done = false;
      const go = () => { if (!done) { done = true; cb(); } };
      if (!document.querySelector('#signup iframe') || document.documentElement.hasAttribute('data-ghl-loaded')) return go();
      window.addEventListener('tq:ghl', go, { once: true });
      setTimeout(go, 4000);
    };
    if (!saveData) afterForm(() => requestAnimationFrame(() => setTimeout(warm, 0)));   /* right after the form */
    /* frames marked data-eager sit in the first screen and show a matching poster meanwhile (none at
       the moment: the program cards' art is a still image now): they also start on the first mouse movement */
    const eager = frames.filter((f) => f.hasAttribute('data-eager'));
    if (eager.length && !saveData) {
      const go = () => { window.removeEventListener('pointermove', go); idle(() => eager.forEach((f) => { if (f.getClientRects().length) start(f); }), { timeout: 600 }); };
      window.addEventListener('pointermove', go, { passive: true });
      /* touch screens have no pointer to move: the art in view starts once the page has loaded, so it moves
         from the start instead of waiting on its still for the first touch */
      if (matchMedia('(hover: none)').matches) {
        const inView = (f) => { const r = f.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
        const t = () => idle(() => eager.forEach((f) => { if (inView(f)) start(f); }), { timeout: 1200 });
        if (document.readyState === 'complete') t(); else window.addEventListener('load', t, { once: true });
      }
    }
    const view = new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.target.dataset.inview = en.isIntersecting ? '1' : '0'; setEmbedPaused(en.target); });
    }, { rootMargin: '80px 0px' });
    frames.forEach((f) => {
      f.addEventListener('load', () => setEmbedPaused(f));
      view.observe(f);
    });
  }

  /* ---- the partner film: a video (#film) -------------------------------------------------------------------
   * A video plays on the graphics card's decoder: next to nothing for the page, unlike the film it was recorded
   * from (React, three.js and a glass logo drawn every frame). It downloads after the visitor's first scroll/touch/key
   * (in a gap between frames; network only, so it is ready when reached) or once it is 1.5 screens away, plays while
   * on screen and stops off it. Its buttons are the film player's: back / forward 1.5 s, pause / play. "Reduce
   * motion": no autoplay, the film's last scene (23.5 s) stands until play is pressed. Hidden on phones, it never loads. */
  function startFilm() {
    const v = $('video[data-film]');
    if (!v) return;
    const box = v.parentElement, ctl = $('[data-film-ctl]', box), pp = $('[data-film-pp]', box);
    let userPaused = reducedMotion(), inView = false, loaded = false;
    const sync = () => {
      if (loaded && inView && !userPaused && !document.hidden) { const pr = v.play(); if (pr) pr.catch(() => {}); } else if (!v.paused) v.pause();
      ctl.classList.toggle('is-paused', userPaused);
      pp.setAttribute('aria-label', userPaused ? 'Play video' : 'Pause video');
      pp.title = userPaused ? 'Play' : 'Pause';
    };
    const load = () => {
      if (loaded || !v.getClientRects().length) return;
      loaded = true;
      /* the first play starts at 0.4 s, the frame its poster shows (the film opens on 0.4 s of plain white): a visitor who
         flings past sees the film's phone at once, and the video takes over from the same picture */
      v.addEventListener('loadedmetadata', () => { v.currentTime = userPaused ? 23.5 : 0.4; }, { once: true });
      v.preload = 'auto';
      /* H.264, or VP9 where H.264 is missing. 2560x1440 where the film covers more than ~1700 screen pixels across
         (retina, 150% scaling), 1920x1080 below that: a browser shrinks video plainly, and 1440 squeezed into ~1240
         pixels would shimmer on thin lines, while 1080 stretched over 2480 would be soft */
      const hi = box.clientWidth * (window.devicePixelRatio || 1) > 1700;
      $$('source', v).forEach((so) => { so.src = (hi && so.dataset.srcHi) || so.dataset.src; });
      v.load();
      sync();
    };
    /* the film's grain over the video, as the film drew it: its noise tile (the same generator, the same seed) at
     * 256 film px, shifted by (73, 151) tiles-px every 1/24 s, overlay at .07, faded in from 1.7 to 2.2 s (the white
     * opening has none). The layer is a tile larger than the box and moves by transform, so nothing is repainted. */
    const grain = $('[data-film-grain]', box);
    let noise = '', gRaf = 0, gK = -1, gW = 0;
    const grainFrame = () => {
      gRaf = 0;
      const t = v.currentTime, s = Math.min(box.clientWidth / 1920, box.clientHeight / 1080), K = Math.floor(t * 24);
      if (box.clientWidth !== gW) {
        gW = box.clientWidth;
        Object.assign(grain.style, { left: -256 * s + 'px', top: -256 * s + 'px', width: box.clientWidth + 256 * s + 'px', height: box.clientHeight + 256 * s + 'px', backgroundSize: 256 * s + 'px' });
        gK = -1;
      }
      grain.style.opacity = String(0.07 * Math.max(0, Math.min(1, (t - 1.7) / 0.5)));
      if (K !== gK) { gK = K; grain.style.transform = 'translate(' + (K * 73 % 256) * s + 'px,' + (K * 151 % 256) * s + 'px)'; }
      if (!v.paused) gRaf = requestAnimationFrame(grainFrame);
    };
    const grainOn = () => {
      if (!noise) {
        const c = document.createElement('canvas'); c.width = c.height = 256;
        const x = c.getContext('2d'), im = x.createImageData(256, 256);
        let d = 1234567;
        for (let a = 0; a < im.data.length; a += 4) { d = d * 1103515245 + 12345 & 2147483647; const n = d % 256; im.data[a] = im.data[a + 1] = im.data[a + 2] = n; im.data[a + 3] = 255; }
        x.putImageData(im, 0, 0);
        noise = c.toDataURL('image/png');
        grain.style.backgroundImage = 'url(' + noise + ')';
      }
      if (!gRaf) gRaf = requestAnimationFrame(grainFrame);
    };
    ['play', 'seeked', 'loadeddata'].forEach((ev) => v.addEventListener(ev, grainOn));
    window.addEventListener('resize', () => { gW = 0; if (noise && !gRaf) gRaf = requestAnimationFrame(grainFrame); });
    pp.addEventListener('click', () => { userPaused = !userPaused; load(); sync(); });
    $$('[data-film-skip]', box).forEach((b) => b.addEventListener('click', () => {
      load();
      const d = v.duration || 24.2;
      v.currentTime = ((v.currentTime + parseFloat(b.dataset.filmSkip)) % d + d) % d;
    }));
    new IntersectionObserver((es) => { inView = es[es.length - 1].isIntersecting; sync(); }).observe(box);
    new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(box);
    document.addEventListener('visibilitychange', sync);
    if (navigator.connection && navigator.connection.saveData) return;
    const idle = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 200);
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'];
    const first = () => { events.forEach((ev) => window.removeEventListener(ev, first, { passive: true })); idle(load); };
    events.forEach((ev) => window.addEventListener(ev, first, { passive: true }));
    if (scrollY > 0) first();
  }

  /* Run `start`/`stop` as `el` enters/leaves the viewport (± margin). */
  function whileVisible(el, margin, start, stop) {
    new IntersectionObserver((en) => { (en[en.length - 1].isIntersecting ? start : stop)(); }, { rootMargin: margin }).observe(el);
  }

  /* Infinite CSS animations (breathing CTAs, pulses, marquee) idle off-screen. */
  function startAnimationGate() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => en.target.toggleAttribute('data-offscreen', !en.isIntersecting));
    }, { rootMargin: '100px 0px' });
    $$('#signup, #how, #calculator, #reviews, #film, [data-flip-track], #faq, #reach').forEach((el) => io.observe(el));
  }

  /* ---- mobile: tap an offer card to lift it -------------------------------- */
  function startFanTap() {
    document.addEventListener('click', (e) => {
      if (innerWidth > 640) return;
      const c = e.target.closest && e.target.closest('[data-fan-card]');
      $$('[data-fan-card][data-sel]').forEach((n) => { if (n !== c) n.removeAttribute('data-sel'); });
      if (c) c.toggleAttribute('data-sel');
    });
  }

  /* ---- desktop site-map fan ------------------------------------------------ */
  function startFanMenu() {
    const menu = $('[data-fanmenu]'), veil = $('[data-fanveil]'), knob = $('[data-fan-toggle]');
    if (!menu || !knob) return;
    const set = (open) => {
      menu.toggleAttribute('data-open', open);
      if (veil) veil.hidden = !open;
      knob.setAttribute('aria-expanded', String(open));
    };
    knob.addEventListener('click', () => set(!menu.hasAttribute('data-open')));
    if (veil) veil.addEventListener('click', () => set(false));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) set(false); });
  }

  /* ---- landing: partner events in the corner (Partner_Event_Toasts) ---------------------------------------
   * While the first screen is in view on a desktop from 1280px, an event line slides up from the bottom-left
   * corner every 3.2 s; three stand at a time, the oldest fades out. The events are generated as the design
   * does it: a name, one of its forty lines (wording per language in assets/js/toasts/<lang>.js, loaded the first
   * time the stack shows) and a figure in the line's range; the caption under the stack says they are examples.
   * Hovering a line pauses the stream; it also stops while the tab is hidden, and the stack fades out once the
   * first screen has scrolled away. */
  function startToasts() {
    const box = $('[data-toasts]'), hero = document.getElementById('signup');
    const stack = box && $('[data-toasts-stack]', box);
    if (!box || !hero || !stack || box.hidden) return;   /* off for now: the markup carries `hidden` (landing.html) */
    const wide = matchMedia('(min-width: 1280px)');
    const NAMES = ['Jack', 'Nick', 'Amir', 'Sofia', 'Lukas', 'Mei', 'Ravi', 'Omar', 'Elena', 'Kwame', 'Diego', 'Yuki', 'Fatima', 'Tomás', 'Anya', 'Chen', 'Priya', 'Mateo',
      'Leila', 'Hassan', 'Marco', 'Ines', 'Daniel', 'Aisha', 'Viktor', 'Hana', 'Carlos', 'Nadia', 'Samuel', 'Julia', 'Arjun', 'Zara', 'Felix', 'Lina', 'Youssef', 'Emma',
      'Kenji', 'Sara', 'Pavel', 'Grace', 'Adam', 'Maya', 'Ivan', 'Noor', 'Leo', 'Chloe', 'Tariq', 'Rosa', 'Ethan', 'Amina', 'Bruno', 'Olga', 'Kai', 'Selin', 'Hugo',
      'Dina', 'Mohammed', 'Lucia', 'Sami', 'Vera'];
    const SYMS = ['XAUUSD', 'EURUSD', 'GBPJPY', 'USDJPY', 'NAS100', 'EURJPY', 'GBPUSD', 'US30', 'XAGUSD', 'AUDUSD'];
    /* the figure of each of the forty lines, in the design's order: [kind, from, to] */
    const SPEC = [['usd', 800, 12000], ['num', 4, 40], ['usd', 120, 4200], ['usd', 60, 2600], ['usd', 400, 9000], ['usd', 1500, 22000], ['num', 3, 48],
      ['num', 2, 12], [''], ['num', 40, 600], ['usd', 50000, 400000], ['usd', 200, 6000], ['fix', '87%'], ['num', 120, 3800], ['num', 1000, 25000],
      ['usd', 150, 3800], [''], ['num', 8, 90], ['num', 5, 70], ['usd', 90, 2400], [''], ['usd', 10000, 90000], ['num', 10, 160], ['usd', 300, 5000],
      ['usd', 500, 7000], ['usd', 300, 6000], ['usd', 80, 1900], ['num', 6, 60], ['num', 2, 9], ['num', 12, 140], ['num', 8, 95], ['usd', 1200, 9000],
      ['usd', 40, 900], ['usd', 200, 5000], ['num', 100, 999], [''], ['num', 200, 4000], [''], ['usd', 500, 8000], ['usd', 50, 1200]];
    const MAX = 3, GAP = 9, EVERY = 3200;
    const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
    const fmt = (n) => Math.round(n).toLocaleString('en-US');
    let words = null, loading = false, deck = [], timer = 0, inView = false, hover = false;
    const deal = () => {
      const d = [];
      for (let i = 0; i < 120; i++) {
        const k = i % SPEC.length, [kind, a, b] = SPEC[k];
        const v = kind === 'usd' ? '$' + fmt(rnd(a, b)) : kind === 'num' ? fmt(rnd(a, b)) : kind === 'fix' ? a : '';
        d.push({ p: words.t[k], v, money: kind === 'usd', big: kind === 'usd' && parseFloat(v.replace(/[$,]/g, '')) >= 7000, name: pick(NAMES), sym: pick(SYMS) });
      }
      for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
      return d;
    };
    const make = (ev) => {
      const el = document.createElement('div');
      el.className = 'tq-toast' + (ev.big ? ' is-big' : '');
      const dot = document.createElement('i');
      if (ev.money) dot.className = 'is-money';
      const txt = document.createElement('span');
      ev.p.split(/(\{[nvs]\})/).forEach((part) => {
        if (!part) return;
        if (part === '{n}' || part === '{v}') {
          const b = document.createElement('b');
          b.textContent = part === '{n}' ? ev.name : ev.v;
          if (part === '{v}') b.className = 'v';
          txt.appendChild(b);
        } else txt.appendChild(document.createTextNode(part === '{s}' ? ev.sym : part));
      });
      el.append(dot, txt);
      return el;
    };
    /* the newest at the bottom; each one above the next by its own height (a long line may take two) */
    const layout = () => {
      let y = 0;
      [...stack.children].filter((el) => !el.dataset.gone).forEach((el, i) => {
        const out = i >= MAX;
        el.style.transform = 'translate3d(0,' + (-y) + 'px,0) scale(' + (out ? 0.96 : 1) + ')';
        el.style.opacity = out ? '0' : i === MAX - 1 ? '0.72' : '1';
        if (out) { el.dataset.gone = '1'; setTimeout(() => el.remove(), 650); }
        y += el.offsetHeight + GAP;
      });
    };
    const push = () => {
      if (!deck.length) deck = deal();
      const el = make(deck.pop());
      el.style.opacity = '0'; el.style.transform = 'translate3d(0,12px,0)'; el.style.filter = 'blur(4px)';
      el.addEventListener('pointerenter', () => { hover = true; });
      el.addEventListener('pointerleave', () => { hover = false; });
      stack.prepend(el);
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.filter = ''; layout(); }));
    };
    const tick = () => { timer = setTimeout(tick, EVERY); if (!hover && !document.hidden) push(); };
    const update = async () => {
      const on = inView && wide.matches;
      if (on && !words) {
        if (loading) return;
        loading = true;
        try { words = (await import(new URL(box.dataset.src, document.baseURI).href)).default; } catch (e) { return; }   /* from the page's URL, not the script's */
        $('[data-toasts-cap]', box).textContent = words.label;
        return update();
      }
      box.classList.toggle('is-on', on);
      if (on && !timer) timer = setTimeout(tick, 600);
      if (!on && timer) { clearTimeout(timer); timer = 0; }
    };
    /* the first screen: until three quarters of a screen has scrolled by (the form's section runs on far below it) */
    const check = () => { const v = scrollY < innerHeight * 0.75; if (v !== inView) { inView = v; update(); } };
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    if (wide.addEventListener) wide.addEventListener('change', update);
    check();
  }

  /* ---- sticky header: shorter once the page scrolls, out of the way while a full-screen scene holds the screen
   * (the landing's flip track: only where it pins, i.e. position: sticky) ---- */
  function startStickyHead() {
    const head = $('header.tq-head');
    if (!head) return;
    const stages = $$('[data-flip-sticky]');
    let pinned = [], raf = 0;
    const measure = () => { pinned = stages.filter((s) => getComputedStyle(s).position === 'sticky').map((s) => s.parentElement); };
    const update = () => {
      raf = 0;
      head.classList.toggle('is-stuck', scrollY > 4);
      const h = head.offsetHeight;
      head.classList.toggle('is-away', pinned.some((t) => { const r = t.getBoundingClientRect(); return r.top < h && r.bottom > innerHeight * 0.6; }));
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(update); };
    measure();
    addEventListener('scroll', later, { passive: true });
    addEventListener('resize', () => { measure(); later(); });
    update();
  }

  /* ---- the way to the form (owner, 25 Dec 2026: "красиво идёт к форме, а не просто пшик") --------------
   * Every button that leads to this page's form (#join, #demo, the home's #signup) glides there: a soft start, a long
   * settling, longer for a longer way. The form comes to meet it: its heading, then its card rise into place as the page
   * slows down, then a light runs over the glass and the card glows red once (.is-arrived, site.css). The end is
   * measured anew in every frame, so blocks that change height on the way do not spoil it. The visitor's own wheel,
   * touch or key takes over at once. Reduced motion: straight there. (The home's phones have their own glide to the
   * card, in landing.html: it has taken the click by then.) */
  function startFormGlide() {
    let raf = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    ['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, stop, { passive: true }));
    const ease = (t) => { const s = t * t * (3 - 2 * t); return 1 - Math.pow(1 - s, 1.9); };
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = e.target.closest && e.target.closest('a[href="#join"], a[href="#demo"], a[href="#signup"], a[href="#calculator"]');
      const sec = a && document.getElementById(a.getAttribute('href').slice(1));
      if (!sec) return;
      e.preventDefault();
      const home = sec.id === 'signup', head = $('header.tq-head');
      const card = $('.tq-mini', sec) || $('form[data-agreement]', sec) || (sec.id === 'calculator' && sec.firstElementChild);
      const h2 = home || sec.id === 'calculator' ? null : $('h2', sec), sub = h2 && h2.nextElementSibling;
      /* where the heading starts in the section and how tall it is with the card: measured before they start to move */
      const r = card && card.getBoundingClientRect(), st = sec.getBoundingClientRect().top;
      const t0y = r ? Math.min(r.top, h2 ? h2.getBoundingClientRect().top : r.top) : st, from = t0y - st, tall = r ? r.bottom - t0y : 0;
      const end = () => {
        if (home) return 0;
        const bar = head ? head.offsetHeight : 0;
        const y = sec.getBoundingClientRect().top + from + scrollY - bar - Math.max(sec.id === 'calculator' ? 8 : 24, (innerHeight - bar - tall) / 2);   /* heading and card in the middle of the window; too tall: the heading under the header */
        return Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
      };
      const done = () => {
        history.replaceState(null, '', '#' + sec.id);
        sec.setAttribute('tabindex', '-1'); sec.style.outline = 'none'; sec.focus({ preventScroll: true });
      };
      stop();
      if (reducedMotion()) { scrollTo(0, end()); done(); return; }
      holdEmbeds();
      const y0 = scrollY, far = Math.abs(end() - y0), ms = far < 40 ? 0 : Math.min(1400, 800 + far * 0.13);
      const off = r && (r.top > innerHeight * 0.85 || r.bottom < innerHeight * 0.15);
      if (off && card.animate) {
        const rise = (el, dy, s, at, d) => el && el.animate([{ opacity: 0, transform: 'translateY(' + dy + 'px) scale(' + s + ')' }, { opacity: 1, transform: 'none' }],
          { duration: d, delay: ms * at, easing: 'cubic-bezier(.16, .84, .24, 1)', fill: 'backwards' });
        rise(h2, 26, 1, 0.5, 800); rise(sub, 26, 1, 0.55, 800); rise(card, 64, 0.94, 0.58, 1100);
      }
      if (card && !home) {
        card.classList.remove('is-arrived');
        setTimeout(() => { card.classList.add('is-arrived'); setTimeout(() => card.classList.remove('is-arrived'), 1700); }, off ? ms * 0.58 + 620 : ms * 0.8);
      }
      const t0 = performance.now();
      const step = (now) => {
        const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1;
        scrollTo(0, y0 + (end() - y0) * ease(t));
        if (t < 1) raf = requestAnimationFrame(step); else { raf = 0; done(); }
      };
      raf = requestAnimationFrame(step);
    });
  }

  /* ---- this page's table of contents (the fan on desktop, the red menu on phones) --------------------
   * A link scrolls smoothly to its section (and the menu closes); while a menu is open, the section on screen
   * is marked (aria-current="location"). The header's link to the page you are on takes you back to its top. */
  function startToc() {
    const links = $$('[data-toc-link]');
    const secs = [...new Set(links.map((a) => a.getAttribute('href').slice(1)))].map((id) => document.getElementById(id)).filter(Boolean);
    const go = (y) => { holdEmbeds(); window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' }); };
    links.forEach((a) => a.addEventListener('click', (e) => {
      const t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      /* clear of the sticky header: its bar and the darker part of the fade under it (40px); a stop inside a
         full-screen scene goes exactly there, the header steps aside for the scene anyway */
      const head = $('header.tq-head');
      const off = head && !t.closest('[data-flip-track]') ? Math.round(head.offsetHeight + (parseFloat(getComputedStyle(head).top) || 0) + 40) : 0;
      go(t.getBoundingClientRect().top + scrollY - off);
      history.replaceState(null, '', '#' + t.id);
    }));
    $$('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); go(0); }));
    let raf = 0;
    const mark = () => {
      raf = 0;
      let cur = secs[0];
      secs.forEach((s) => { if (s.getBoundingClientRect().top <= innerHeight * 0.4) cur = s; });
      links.forEach((a) => { if (cur && a.getAttribute('href') === '#' + cur.id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    };
    $$('[data-fan-toggle], [data-fab-toggle]').forEach((b) => b.addEventListener('click', () => requestAnimationFrame(mark)));
    window.addEventListener('scroll', () => {
      if (!raf && document.querySelector('[data-fanmenu][data-open], [data-fab][data-open]')) raf = requestAnimationFrame(mark);
    }, { passive: true });
  }

  /* ---- mobile quick menu --------------------------------------------------- */
  function startFab() {
    const fab = $('[data-fab]'), btn = $('[data-fab-toggle]');
    if (!fab || !btn) return;
    const set = (open) => { fab.toggleAttribute('data-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(!fab.hasAttribute('data-open')));
    $$('.tq-fab-link', fab).forEach((a) => a.addEventListener('click', () => set(false)));
    /* a tap anywhere else, or Escape, closes it (Escape hands the focus back to the button) */
    document.addEventListener('pointerdown', (e) => { if (fab.hasAttribute('data-open') && !fab.contains(e.target)) set(false); }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fab.hasAttribute('data-open')) { set(false); btn.focus(); } });
  }

  /* ---- How it works: progress line runs step to step ----------------------- */
  function startHowLine() {
    const sec = document.getElementById('how');
    if (!sec) return;
    const line = $('[data-how-line]', sec), fill = $('[data-how-fill]', sec);
    const dots = $$('[data-how-dot]', sec), steps = $$('[data-how-step]', sec);
    const arrows = $$('[data-how-arrow]', sec).map((a) => ({ fill: $('[data-how-arrow-fill]', a), head: $('[data-how-arrow-head]', a) }));
    const RUN = 6200, HOLD = 1600, FADE = 500, CYCLE = RUN + HOLD + FADE;
    let t0 = performance.now(), state = [];
    const set = (i, on) => {
      if (state[i] === on) return;
      state[i] = on;
      const d = dots[i], st = steps[i];
      if (!d || !st) return;
      d.style.background = on ? '#e7131b' : '#fff';
      d.style.borderColor = on ? '#e7131b' : '#d6d6d9';
      d.style.transform = on ? 'scale(1.18)' : 'scale(1)';
      d.style.boxShadow = on ? '0 0 0 6px rgba(231,19,27,.14)' : 'none';
      const svg = $('svg', d); if (svg) svg.style.stroke = on ? '#fff' : '#b5b5b9';
      st.toggleAttribute('data-on', on);   /* a step not reached: its words grey, its icon faint (site.css), readable */
      st.style.transform = on ? 'translateY(0)' : 'translateY(6px)';
      const ic = $('[data-how-icon]', st); if (ic) ic.style.background = on ? '#fdecec' : 'transparent';
    };
    let raf = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!line || line.offsetParent === null) {
        /* mobile: vertical arrows between stacked steps */
        const k = (now - t0) % CYCLE, T = k / RUN;
        const op = k < RUN + HOLD ? 1 : 1 - (k - RUN - HOLD) / FADE;
        if (k < 40) state = [];
        const marks = [0.03, 0.47, 0.91];
        steps.forEach((_, i) => set(i, op > .5 && T >= marks[i]));
        arrows.forEach((a, j) => {
          const p = clamp01((T - marks[j] - 0.06) / (marks[j + 1] - marks[j] - 0.1));
          if (a.fill) { a.fill.style.height = (p * 100).toFixed(1) + '%'; a.fill.style.opacity = op; }
          if (a.head) a.head.style.stroke = p >= 1 && op > .5 ? '#e7131b' : '#d6d6d9';
        });
        return;
      }
      const lr = line.getBoundingClientRect(), W = lr.width, zl = line.currentCSSZoom || 1;   /* a zoomed block (site.css, 85% on desktops) reports its sizes zoomed */
      const k = (now - t0) % CYCLE;
      let w, op = 1;
      if (k < RUN) { const p = k / RUN; w = W * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); }
      else if (k < RUN + HOLD) w = W;
      else { w = W; op = 1 - (k - RUN - HOLD) / FADE; }
      if (k < 40) state = [];
      /* all layout reads first, then writes — no forced re-layout per dot */
      const rtl = document.documentElement.dir === 'rtl';   /* step 1 sits on the right, the fill grows from there */
      const reached = dots.map((d) => { const dr = d.getBoundingClientRect(); return w >= (rtl ? lr.right - dr.right : dr.left - lr.left); });
      if (fill) { fill.style.width = (w / zl) + 'px'; fill.style.opacity = op; }
      reached.forEach((on, i) => set(i, op > .5 && on));
    };
    /* animate only while the section is on screen; resume the cycle near where it was */
    let pausedAt = 0;
    whileVisible(sec, '0px',
      () => { if (raf) return; if (pausedAt) t0 += performance.now() - pausedAt; pausedAt = 0; raf = requestAnimationFrame(tick); },
      () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); });
  }

  /* ---- Infinite Flow → "What we offer": scroll-driven flip (desktop) -------- */
  function startFlip() {
    const track = $('[data-flip-track]');
    if (!track) return;
    const front = $('[data-flip-front]', track), back = $('[data-flip-back]', track), shade = $('[data-flip-shade]', track);
    if (!front || !back) return;
    const ifr = $('iframe', front), panel = $('[data-flip-panel]', back), grid = $('[data-fan-grid]', back);
    const clamp = clamp01;
    const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    const io3 = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    const io4 = (x) => { x = clamp(x); return x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; };
    const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const kids = () => panel ? [...panel.children] : [];
    let pS = -1, hd = null, Rf = null, apiReset = false, raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      let api = null, doc = null;
      try { api = ifr && ifr.contentWindow && ifr.contentWindow.infiniteFlow; doc = ifr && ifr.contentDocument; } catch (e) {}
      const vh = innerHeight;
      if (innerWidth <= 640) {
        /* mobile: plain stacked layout, undo any inline transforms once */
        if (pS !== -2) {
          pS = -2; apiReset = false;
          front.style.transform = ''; front.style.visibility = '';
          back.style.transform = ''; back.style.opacity = ''; back.style.visibility = ''; back.style.clipPath = '';
          kids().forEach((n) => { n.style.opacity = ''; n.style.transform = ''; });
          if (grid) [...grid.children].forEach((n) => { n.style.opacity = ''; n.style.transform = ''; });
          if (hd) hd.forEach((n) => { n.style.opacity = ''; n.style.transform = ''; });
        }
        if (!apiReset && api && api.setFlip) { api.setFlip({ flip: 0, fill: 0, zoom: 0 }); apiReset = true; }
        return;
      }
      if (pS === -2) pS = -1;
      const r = track.getBoundingClientRect();
      const fh = front.offsetHeight;
      const ir = ifr.getBoundingClientRect(), iw = ifr.offsetWidth, br = back.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) { pS = -1; return; }
      const pT = clamp(-r.top / Math.max(1, r.height - vh));
      pS = pS < 0 ? pT : pS + (pT - pS) * (r.bottom < vh ? 0.3 : 0.06);   /* scrolled past in a fling: the panel is full before the dark tail shows under it */
      if (Math.abs(pT - pS) < 0.0004) pS = pT;
      const p = pS;
      const zoom = io3(p / 0.3);
      const fl = io3((p - 0.22) / 0.36), fi = io3((p - 0.3) / 0.34);
      const ov = ss((p - 0.52) / 0.08), pn = io4((p - 0.56) / 0.3);
      const c1 = out3((p - 0.76) / 0.18), c2 = out3((p - 0.82) / 0.18);
      const s0 = Math.min(1, (vh - 40) / Math.max(1, fh));
      front.style.transform = 'scale(' + s0 + ')';
      if (shade) shade.style.opacity = '0';
      if (api && api.setFlip) api.setFlip({ flip: fl, fill: fi, zoom });
      if (doc) {
        if (!hd) hd = [doc.querySelector('.if-head'), doc.querySelector('.if-metrics')].filter(Boolean);
        const o = Math.max(0, 1 - zoom * 1.6).toFixed(3);
        hd.forEach((n) => { n.style.opacity = o; n.style.transform = 'translateY(' + (-zoom * 14).toFixed(1) + 'px)'; });
      }
      const fr = ov > 0 && api && api.getFaceRect ? api.getFaceRect() : null;
      back.style.transform = 'none';
      if (ov > 0 && fr) {
        /* the dark panel grows out of the 3D card face */
        const k = ir.width / Math.max(1, iw);
        const c = (v) => Math.max(0, v);
        const L = c(ir.left + fr.left * k - br.left), T = c(ir.top + fr.top * k - br.top);
        const Rr = c(br.right - (ir.left + (fr.left + fr.width) * k)), B = c(br.bottom - (ir.top + (fr.top + fr.height) * k));
        if (Rf == null) Rf = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 40;
        const m = 1 - pn, rad = 10 * k + (Rf - 10 * k) * pn, radB = 10 * k * m;
        back.style.clipPath = pn >= 1 ? 'none' : 'inset(' + (T * m).toFixed(1) + 'px ' + (Rr * m).toFixed(1) + 'px ' + (B * m).toFixed(1) + 'px ' + (L * m).toFixed(1) + 'px round ' + rad.toFixed(1) + 'px ' + rad.toFixed(1) + 'px ' + radB.toFixed(1) + 'px ' + radB.toFixed(1) + 'px)';
        back.style.opacity = ov.toFixed(3); back.style.visibility = 'visible';
      } else if (ov > 0) {
        back.style.clipPath = ''; back.style.opacity = (ov * pn).toFixed(3); back.style.visibility = 'visible';
      } else back.style.visibility = 'hidden';
      kids().forEach((n) => { if (n !== grid) n.style.opacity = (0.25 + 0.75 * pn).toFixed(3); });
      if (grid) [...grid.children].forEach((n, i) => {
        const v = i === 0 ? c1 : c2;
        n.style.opacity = v.toFixed(3);
        n.style.transform = i === 0 ? 'translateX(' + ((1 - v) * -24).toFixed(1) + 'px)' : 'translateY(' + ((1 - v) * 36).toFixed(1) + 'px) scale(' + (0.96 + 0.04 * v).toFixed(4) + ')';
      });
      front.style.visibility = pn >= 1 ? 'hidden' : 'visible';
      if ((pn >= 1) !== ifr.hasAttribute('data-covered')) { ifr.toggleAttribute('data-covered', pn >= 1); setEmbedPaused(ifr); }
    };
    whileVisible(track, '50px 0px',
      () => { if (!raf) raf = requestAnimationFrame(tick); },
      () => { if (raf) { cancelAnimationFrame(raf); raf = 0; pS = -1; } });
    /* crossing the mobile breakpoint while the track is off-screen still resets it */
    window.addEventListener('resize', () => {
      if (raf || innerWidth > 640 || pS === -2) return;
      tick(); cancelAnimationFrame(raf); raf = 0;
    }, { passive: true });
  }

  /* ---- starfield behind the FAQ ---------------------------------------------- */
  function startStars() {
    const canvas = ref('star');
    if (!canvas) return;
    const mob = innerWidth <= 640;
    const dpr = mob ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const ctx = canvas.getContext('2d');
    let cw = 0, ch = 0, visible = true;
    const sync = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return false;
      if (cw !== w || ch !== h) {
        cw = w; ch = h;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return true;
    };
    if ('IntersectionObserver' in window) {
      visible = false;
      new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; }, { rootMargin: '120px' }).observe(canvas);
    }
    const level = MOTION;
    const count = Math.round((70 + 110 * level) * (mob ? 1.1 : 2.4) / 1.7);
    const stars = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), tw: Math.random() * Math.PI * 2 }));
    const nodes = Array.from({ length: mob ? 5 : 9 }, () => ({ x: 0.1 + Math.random() * 0.8, y: 0.12 + Math.random() * 0.76, ph: Math.random() * Math.PI * 2 }));
    let shoot = null, colH = -1;
    const t0 = performance.now();
    const frame = (t) => {
      if (!sync()) return;
      const w = cw, h = ch, e = (t - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      /* stars start white on the dark tail and ink in toward grey further down */
      const G = innerWidth <= 640 ? 250 : 400;
      const ink = (y) => { const k = clamp01(y / G); return k * k * (3 - 2 * k); };
      const mix = (k) => 'rgb(' + Math.round(255 + (132 - 255) * k) + ',' + Math.round(255 + (138 - 255) * k) + ',' + Math.round(255 + (147 - 255) * k) + ')';
      const spark = (x, y, L, wd) => {
        ctx.beginPath();
        ctx.moveTo(x, y - L); ctx.lineTo(x + wd, y); ctx.lineTo(x, y + L); ctx.lineTo(x - wd, y); ctx.closePath();
        ctx.moveTo(x - L, y); ctx.lineTo(x, y - wd); ctx.lineTo(x + L, y); ctx.lineTo(x, y + wd); ctx.closePath();
        ctx.fill();
      };
      if (colH !== h) { colH = h; stars.forEach((s) => { s.col = mix(ink(s.y * h)); }); }   /* a star's colour hangs on its height only: worked out once per size, not per frame */
      for (const s of stars) {
        const drift = ((s.x + e * 0.004 * (0.3 + s.z)) % 1 + 1) % 1;
        const tw = 0.45 + 0.55 * Math.sin(s.tw + e * (1 + s.z * 2));
        const x = drift * w, y = s.y * h;
        if (ctx.fillStyle !== s.col) ctx.fillStyle = s.col;
        ctx.globalAlpha = (0.28 + s.z * 0.62) * tw;
        if (s.z > 0.8) spark(x, y, 2.4 + (s.z - 0.8) * 26 * (0.55 + 0.45 * tw), 0.75);
        else { const d = 0.9 + s.z * 1.4; ctx.fillRect(x - d / 2, y - d / 2, d, d); }
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i], ax = a.x * w, ay = a.y * h;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], bx = b.x * w, by = b.y * h;
          const d = Math.hypot(ax - bx, ay - by), lim = Math.min(w, h) * 0.3;
          if (d < lim) {
            ctx.strokeStyle = 'rgba(138,144,152,' + (0.18 * (1 - d / lim)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
        const pulse = 0.5 + 0.5 * Math.sin(a.ph + e * 1.6);
        const g = ctx.createRadialGradient(ax, ay, 0, ax, ay, 14 + pulse * 10);
        g.addColorStop(0, 'rgba(176,182,190,' + (0.12 + 0.12 * pulse).toFixed(2) + ')');
        g.addColorStop(1, 'rgba(176,182,190,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(ax, ay, 14 + pulse * 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ay < G * 0.5 ? '#fff' : '#848a93';
        ctx.globalAlpha = 0.65 + 0.35 * pulse;
        spark(ax, ay, 5 + pulse * 3, 1);
        ctx.globalAlpha = 1;
      }
      if (!shoot && Math.random() < 0.006 * (0.4 + level)) {
        shoot = { x: Math.random() * w * 0.7, y: (innerWidth <= 640 ? 300 : 460) + Math.random() * h * 0.4, l: 0 };
      }
      if (shoot) {
        shoot.l += 9;
        const len = 90;
        const g = ctx.createLinearGradient(shoot.x + shoot.l, shoot.y + shoot.l * 0.4, shoot.x + shoot.l - len, shoot.y + (shoot.l - len) * 0.4);
        g.addColorStop(0, 'rgba(132,138,147,.6)');
        g.addColorStop(1, 'rgba(132,138,147,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shoot.x + shoot.l, shoot.y + shoot.l * 0.4);
        ctx.lineTo(shoot.x + shoot.l - len, shoot.y + (shoot.l - len) * 0.4);
        ctx.stroke();
        if (shoot.l > w) shoot = null;
      }
    };
    const interval = 1000 / 30;
    let prev = 0;
    const step = (t) => {
      requestAnimationFrame(step);
      if (t - prev < interval) return;
      prev = t;
      if (visible && !document.hidden) frame(t);
    };
    requestAnimationFrame(step);
  }

  /* ---- revenue-share calculator + invoice ------------------------------------ */
  function startCalculator() {
    const inv = ref('inv');
    const box = inv && inv.closest('[data-calc]');
    if (!inv || !box) return;
    /* one rate per lot, $7.50, as in the design; the same as partner-terms/ (plan.js) */
    const RATE = 7.5;
    const cfg = { lots: { min: 10, max: 1000 }, clients: { min: 1, max: 300 } };
    const state = { lots: 130, clients: 60 };
    const ranges = {}, sliders = {}, vals = {};
    $$('[data-calc-range]', box).forEach((el) => { ranges[el.dataset.calcRange] = el; });
    $$('[data-calc-slider]', box).forEach((el) => { sliders[el.dataset.calcSlider] = el; });
    $$('[data-calc-val]', box).forEach((el) => { vals[el.dataset.calcVal] = el; });

    const d = new Date();
    const yymm = String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1);
    let numLocale = 'en-US';
    try { numLocale = Intl.NumberFormat.supportedLocalesOf([document.documentElement.lang + '-u-nu-latn'])[0] || 'en-US'; } catch (e) {}
    const setText = (sel, v, root) => { const el = $(sel, root || inv); if (el) el.textContent = v; };
    setText('[data-inv-issued]', pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear());
    /* the receipt covers a day, a month or a year (the Day / Month / Year switch): the amounts, the lot
       count, the PERIOD field and the caption over the total follow it. A day is a thirtieth of the month,
       a year twelve months. */
    const PER = { day: 1 / 30, month: 1, year: 12 };
    let per = 'month';
    /* period in the page language, Western digits (amounts stay $ / en-US everywhere) */
    const PERIOD_FMT = { day: { day: 'numeric', month: 'short', year: 'numeric' }, month: { month: 'short', year: 'numeric' }, year: { year: 'numeric' } };
    const periodText = () => {
      try { return new Intl.DateTimeFormat(document.documentElement.lang + '-u-nu-latn', PERIOD_FMT[per]).format(d); }
      catch (e) { return d.toLocaleString('en-US', PERIOD_FMT[per]); }
    };
    const cap = $('[data-inv-cap]', inv);
    const showPeriod = () => { setText('[data-inv-period]', periodText()); if (cap && cap.dataset[per]) cap.textContent = cap.dataset[per]; };
    showPeriod();

    /* money figures count up/down to the new total */
    const tot = $('[data-inv-total]', inv);
    const totals = tot && tot.closest('[data-inv-totals]');
    /* the big total steps down to fit when a long figure (a year of a big network) would run past the receipt */
    const fit = (v) => {
      if (!tot || !totals) return;
      tot.style.removeProperty('font-size');
      const keep = tot.textContent;
      tot.textContent = money(v);
      const room = totals.clientWidth, need = tot.scrollWidth;
      if (room && need > room) tot.style.setProperty('font-size', Math.floor(parseFloat(getComputedStyle(tot).fontSize) * room / need * 0.98) + 'px');
      tot.textContent = keep;
    };
    let live = null, to = null, raf = 0, colT = 0;
    const write = (v) => $$('[data-inv-money]', inv).forEach((el) => { el.textContent = money(v); });
    const tween = (target) => {
      if (live == null) { live = to = target; fit(target); write(target); return; }
      if (to === target) return;
      to = target;
      const from = live, t0 = performance.now(), DUR = 650;
      fit(Math.max(from, target));
      if (tot) tot.style.color = target >= from ? '#0f9a52' : '#0a0a0a';   /* money up: green */
      cancelAnimationFrame(raf);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
        live = from + (target - from) * e;
        write(live);
        if (p < 1) raf = requestAnimationFrame(step);
        else { fit(target); clearTimeout(colT); colT = setTimeout(() => { if (tot) tot.style.color = '#0a0a0a'; }, 260); }
      };
      raf = requestAnimationFrame(step);
    };
    let fitT = 0;
    addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { if (to != null) fit(to); }, 120); });

    const render = () => {
      const { lots, clients } = state;
      for (const key of ['lots', 'clients']) {
        const c = cfg[key], s = sliders[key];
        const pct = ((state[key] - c.min) / (c.max - c.min) * 100).toFixed(2) + '%';
        if (s) { $('[data-calc-fill]', s).style.width = pct; $('[data-calc-knob]', s).style.left = pct; }
        if (vals[key]) vals[key].textContent = state[key].toLocaleString(numLocale);
      }
      /* lot count in local style (a day can be a fraction of a lot); $ amounts stay en-US */
      setText('[data-inv-lots]', (lots * clients * PER[per]).toLocaleString(numLocale, { maximumFractionDigits: 1 }));
      const no = String(clients).padStart(3, '0');
      setText('[data-inv-no]', 'TQ-' + yymm + '-' + no);
      setText('[data-inv-code]', 'TQ ' + yymm + ' ' + no);
      setText('[data-inv-rate]', '$' + RATE.toFixed(2));
      tween(lots * clients * RATE * PER[per]);
    };

    const perBox = $('[data-inv-per]', box);
    if (perBox) {
      const btns = $$('button[data-per]', perBox);
      btns.forEach((b, i) => b.addEventListener('click', () => {
        if (per === b.dataset.per) return;
        per = b.dataset.per;
        btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        perBox.style.setProperty('--i', String(i));
        showPeriod();
        render();
      }));
    }

    for (const key of ['lots', 'clients']) {
      const r = ranges[key];
      if (!r) continue;
      state[key] = Number(r.value) || state[key];
      r.addEventListener('input', () => { state[key] = Number(r.value); render(); });
    }
    render();
  }

  /* ---- language switcher ------------------------------------------------------ */
  function startLang() {
    const box = $('[data-lang]');
    if (!box) return;
    const btn = $('.tq-lang__btn', box), menu = $('.tq-lang__menu', box);
    const set = (open) => {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) { const cur = $('[aria-current="true"]', menu); if (cur) cur.scrollIntoView({ block: 'nearest' }); }
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden); });
    document.addEventListener('click', (e) => { if (!menu.hidden && !box.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });

    /* Browser auto-translate is allowed by default; a visitor who reads the page in its own
     * language can switch it off. The <head> script applies the choice (translate="no",
     * <meta name="google" content="notranslate">) before the browser looks at the page,
     * so changing it reloads: that also undoes a translation already on screen. */
    startTranslateSwitch();
  }

  /* ---- the header's "Programs" (desktops): a click opens and closes its panel; a mouse also opens it by coming over
   * "Programs" and closes it a moment after leaving both. Escape, a click elsewhere, or the focus going out close it. */
  function startProgMenu() {
    const box = $('[data-pm]');
    if (!box) return;
    const btn = $('.tq-pm__b', box);
    let open = false, over = false, t = 0;   /* over: opened by the mouse coming over, not by a click */
    const set = (on) => {
      clearTimeout(t);
      if (on === open) return;
      open = on; over = false;
      box.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', String(on));
    };
    /* a click on a panel the mouse opened by coming over keeps it open; the next one closes it */
    btn.addEventListener('click', () => { if (over) over = false; else set(!open); });
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !open) { set(true); over = true; } else clearTimeout(t); });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => set(false), 220); } });
    box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', (e) => { if (!box.contains(e.target) || e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); if (box.contains(document.activeElement)) btn.focus(); } });
  }

  /* the auto-translate switches (the header's language menu, the phones' language sheet): one setting */
  function startTranslateSwitch() {
    const sw = $$('[data-translate-toggle]');
    if (!sw.length) return;
    let off = false;
    try { off = !!localStorage.getItem('tqNoTranslate'); } catch (e) {}
    sw.forEach((tr) => {
      tr.setAttribute('aria-checked', String(!off));
      tr.addEventListener('click', () => {
        try {
          if (off) localStorage.removeItem('tqNoTranslate');
          else localStorage.setItem('tqNoTranslate', '1');
        } catch (e) { return; }
        sw.forEach((t) => t.setAttribute('aria-checked', String(off)));
        setTimeout(() => location.reload(), 180);
      });
    });
  }

  /* ---- phones: the menu (the header's ☰) and the language sheet (the globe bottom right, the menu's language button)
   * Each shows at once and fades / slides in (is-open on the next frame), and goes the same way. While either is open
   * the page under it does not scroll (tq-locked); while the menu is open the header stays in view (tq-mnav-on) and the
   * menu starts under it. The sheet: Escape, the veil, × or a pull down on its head close it; the search keeps the
   * languages whose name (in itself or in English) or code holds what is typed; Enter opens the first. */
  function startPhoneNav() {
    const root = document.documentElement, head = $('header.tq-head');
    const nav = $('[data-mnav]'), burger = $('[data-mnav-toggle]'), sheet = $('[data-lsheet]');
    const phone = matchMedia('(max-width: 640px)');
    let navOpen = false, sheetOpen = false;
    const lock = () => root.classList.toggle('tq-locked', navOpen || sheetOpen);
    const reveal = (el, open) => {
      clearTimeout(el.tqHide);
      if (open) {
        el.hidden = false;
        el.getBoundingClientRect();
        el.classList.add('is-open');
      } else {
        el.classList.remove('is-open');
        el.tqHide = setTimeout(() => { el.hidden = true; }, reducedMotion() ? 0 : 420);
      }
    };
    const setNav = (open) => {
      if (!nav || !burger || open === navOpen) return;
      navOpen = open;
      if (open && head) nav.style.setProperty('--top', Math.round(Math.max(0, head.getBoundingClientRect().bottom)) + 'px');
      root.classList.toggle('tq-mnav-on', open);
      burger.setAttribute('aria-expanded', String(open));
      reveal(nav, open);
      lock();
    };
    let opener = null, filter = () => {};
    const box = sheet && $('.tq-lsheet__box', sheet), q = sheet && $('[data-lsheet-q]', sheet);
    const setSheet = (open) => {
      if (!sheet || open === sheetOpen) return;
      sheetOpen = open;
      $$('[data-lsheet-open]').forEach((b) => b.setAttribute('aria-expanded', String(open)));
      reveal(sheet, open);
      lock();
      if (open) {
        opener = document.activeElement;
        box.focus({ preventScroll: true });
        const cur = $('[aria-current="true"]', sheet);
        if (cur) cur.scrollIntoView({ block: 'nearest' });
      } else {
        if (q && q.value) { q.value = ''; filter(); }
        if (opener && opener.focus) opener.focus({ preventScroll: true });
      }
    };

    if (nav && burger) {
      burger.addEventListener('click', () => setNav(!navOpen));
      $$('a', nav).forEach((a) => a.addEventListener('click', () => setNav(false)));
      const grp = $('[data-mnav-grp]', nav);
      if (grp) grp.addEventListener('click', () => grp.setAttribute('aria-expanded', String(grp.getAttribute('aria-expanded') !== 'true')));
    }
    if (sheet) {
      $$('[data-lsheet-open]').forEach((b) => b.addEventListener('click', () => setSheet(true)));
      $$('[data-lsheet-close]', sheet).forEach((b) => b.addEventListener('click', () => setSheet(false)));
      const items = $$('.tq-lsheet__list li', sheet), none = $('.tq-lsheet__none', sheet);
      const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      filter = () => {
        const v = norm(q.value.trim());
        let n = 0;
        items.forEach((li) => { const hit = !v || norm(li.dataset.k || '').includes(v); li.hidden = !hit; if (hit) n++; });
        if (none) none.hidden = n > 0;
      };
      if (q) {
        q.addEventListener('input', filter);
        q.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter') return;
          const first = items.find((li) => !li.hidden);
          if (first) { e.preventDefault(); $('a', first).click(); }
        });
      }
      /* pull the sheet down by its head: it follows the finger; let go past 90px and it closes */
      const drag = $('.tq-lsheet__drag', sheet);
      let y0 = null, dy = 0;
      drag.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        y0 = e.clientY; dy = 0; box.style.transition = 'none';
        try { drag.setPointerCapture(e.pointerId); } catch (err) {}
      });
      drag.addEventListener('pointermove', (e) => {
        if (y0 === null) return;
        dy = Math.max(0, e.clientY - y0);
        box.style.transform = 'translateY(' + dy + 'px)';
      });
      const letGo = () => {
        if (y0 === null) return;
        y0 = null; box.style.transition = ''; box.style.transform = '';
        if (dy > 90) setSheet(false);
      };
      drag.addEventListener('pointerup', letGo);
      drag.addEventListener('pointercancel', letGo);
      /* Tab stays inside the sheet */
      sheet.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const f = $$('button, input, a[href]', box).filter((el) => el.getClientRects().length);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (sheetOpen) setSheet(false);
      else if (navOpen) { setNav(false); burger.focus(); }
    });
    const wide = () => { if (!phone.matches) { setSheet(false); setNav(false); } };
    if (phone.addEventListener) phone.addEventListener('change', wide);
  }

  function startFaq() {
    const cards = $$('[data-faq-card]');
    const set = (card, open) => {
      $('[data-faq-toggle]', card).setAttribute('aria-expanded', String(open));
      $('[data-faq-panel]', card).style.gridTemplateRows = open ? '1fr' : '0fr';
      $('[data-faq-chev]', card).style.transform = 'rotate(' + (open ? 180 : 0) + 'deg)';
      $('[data-faq-edge]', card).style.opacity = open ? '1' : '0';
    };
    cards.forEach((card) => {
      $('[data-faq-toggle]', card).addEventListener('click', () => {
        const open = $('[data-faq-toggle]', card).getAttribute('aria-expanded') !== 'true';
        cards.forEach((c) => set(c, c === card && open));
      });
    });
  }

  /* 3D call-to-action buttons on /programs/ (CTA_Ionic_Capital, CTA_Pedestal, CTA_Trust_Dome):
   * hover or keyboard focus eases --ch to 1, the button leans toward the pointer
   * (--ctx/--cty) and dips on press (--cd); the CSS does the rest. The Ionic volutes are
   * drawn in the button's own coordinates, so they are refitted to the label's width. */
  /* Liquid glass (Glass_Card_Grid_Liquid design). The refraction is an SVG filter used from
   * backdrop-filter, which only Chromium draws: there the filter goes into the page and html gets
   * .tq-liquid; other browsers keep the plain blur. The highlight follows the mouse; on touch the
   * glass simply rests. */
  function startGlass() {
    if (!$$('.tq-glass').length) return;
    if (navigator.userAgentData && $$('.tq-glass').length && !document.getElementById('tq-liquid')) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      svg.innerHTML = '<filter id="tq-liquid" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">'
        + '<feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="2" seed="11" result="n"/>'
        + '<feGaussianBlur in="n" stdDeviation="3" result="nb"/>'
        + '<feDisplacementMap in="SourceGraphic" in2="nb" scale="46" xChannelSelector="R" yChannelSelector="G"/></filter>';
      document.body.appendChild(svg);
      document.documentElement.classList.add('tq-liquid');
    }
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.tq-glass').forEach((el) => {
      const set = (k, v) => el.style.setProperty(k, v);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        set('--tqgx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        set('--tqgy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
        set('--tqgh', '1');
      });
      el.addEventListener('pointerleave', () => { set('--tqgx', '30%'); set('--tqgy', '0%'); set('--tqgh', '0'); });
    });
  }

  /* ---- captions under headings: always two lines -----------------------------------------
   * Each caption's box is narrowed (in rem) to a little over half of its one-line width, so it breaks
   * into two lines at any screen size and in any language; text-wrap: balance evens the two lines.
   * Where the column is narrower than that half (tablets, side columns) the caption's type steps down,
   * at most to 65% of its size (never below its size before the
   * headings grew 1.6x), until two lines fit; if even that is not enough (phones, long copy)
   * it keeps its size and wraps with the column. A caption split by hand (a visible <br>) keeps its
   * own break. Measured again on resize, since the caption sizes follow the viewport. */
  function startTwoLine() {
    const els = $$('[data-sub2], .tp-sub, .tp-final__sub, .tp-dome-copy__sub');
    if (!els.length) return;
    const lines = (el) => { const lh = parseFloat(getComputedStyle(el).lineHeight); return lh ? Math.round(el.offsetHeight / lh) : 0; };
    const put = (el, k, v) => { if (v) el.style.setProperty(k, v, 'important'); else el.style.removeProperty(k); };
    const fitOne = (el, rem) => {
      if (el.dataset.mw0 == null) el.dataset.mw0 = el.style.maxWidth || '';
      if (el.dataset.fs0 == null) el.dataset.fs0 = el.style.fontSize || '';
      el.style.maxWidth = el.dataset.mw0; el.style.fontSize = el.dataset.fs0;
      if (!el.offsetParent) return;                                     /* hidden, e.g. the hero lead on phones */
      const split = [...el.querySelectorAll('br')].some((b) => getComputedStyle(b).display !== 'none');
      let base = parseFloat(getComputedStyle(el).fontSize);
      const z = zoomAt(el);                                             /* a block zoomed to 85% on desktops (site.css) */
      if (z < 1 && base * z < 13.95) { base = 14 / z; put(el, 'font-size', base.toFixed(2) + 'px'); }   /* the floor of small words (startTextFloor), zoomed blocks only */
      put(el, 'max-width', 'none');
      const room = el.offsetWidth;                                      /* the widest the column lets it be */
      for (const k of [1, .95, .9, .85, .8, .75, .7, .65]) {
        if (base * k < 15 || base * k * z < 13.95) break;              /* never under 15px, nor 14px on screen: more lines instead */
        if (k < 1) put(el, 'font-size', (base * k).toFixed(1) + 'px');
        if (!split) {                                                   /* split by hand: the <br> makes the two lines */
          el.style.whiteSpace = 'nowrap'; el.style.width = 'max-content'; put(el, 'max-width', 'none');
          const one = el.offsetWidth;                                   /* layout width: transforms don't count */
          el.style.whiteSpace = ''; el.style.width = '';
          let w = Math.min(one / 2 + 8, room);
          put(el, 'max-width', (w / rem).toFixed(2) + 'rem');
          /* a long word at the break can push a third line: widen a little while the column allows */
          for (let i = 0; i < 12 && lines(el) > 2 && w < room; i++) { w = Math.min(room, w + one * 0.03); put(el, 'max-width', (w / rem).toFixed(2) + 'rem'); }
        }
        if (lines(el) <= 2) return;
      }
      el.style.removeProperty('font-size'); if (el.dataset.fs0) el.style.fontSize = el.dataset.fs0;   /* two lines can't be had here: keep the size */
      el.style.removeProperty('max-width'); if (el.dataset.mw0) el.style.maxWidth = el.dataset.mw0;
    };
    const fit = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      els.forEach((el) => fitOne(el, rem));
    };
    fit();
    /* again as the text's own face arrives, before it is painted: waiting for every face, the caption stood on three lines
       for a moment and moved the page (Programs, a shift of 0.069; audit, 25 Dec 2026) */
    if (document.fonts && document.fonts.load) document.fonts.load("16px 'TQ Exo'", els.map((e) => e.textContent).join('')).then(fit, () => {});
    afterFonts(fit);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
  }

  /* ---- processes that light up step by step: partner-terms/ "Paid every day" (Paid_Daily_Silver; Marketing Tools'
   * "From your portal to your audience" used it too, until that page was removed) ------------------------------
   * [data-stepper] holds [data-step] items. Every data-every ms the next step gets .is-on and the ones before it
   * .is-done; --k (0…1) on the stepper sizes its rail; after the last step it starts over. It runs only while on
   * screen (.is-live then, which also lets the CSS loops play) and starts from the first step each time it comes in.
   * Reduced motion: the last step lit, the rail full, still. */
  function startSteppers() {
    $$('[data-stepper]').forEach((box) => {
      const steps = $$('[data-step]', box), n = steps.length;
      if (!n) return;
      let on = 0, iv = 0;
      /* phones: the rail runs down the balls (partner.css): from the first ball's centre to the last's, the fill to the
         current one; measured, as the steps' heights vary with their words */
      const track = $('.tp-pds__track', box), base = $('.tp-pds__base', box), phone = matchMedia('(max-width: 560px)');
      const rail = () => {
        if (!track || !base || !phone.matches) return;
        const t = track.getBoundingClientRect();
        const c = steps.map((s) => { const o = ($('.tp-pds__orb', s) || s).getBoundingClientRect(); return [o.left + o.width / 2 - t.left, o.top + o.height / 2 - t.top]; });
        box.style.setProperty('--rx', c[0][0].toFixed(1) + 'px');
        box.style.setProperty('--rt', c[0][1].toFixed(1) + 'px');
        box.style.setProperty('--rh', (c[n - 1][1] - c[0][1]).toFixed(1) + 'px');
        box.style.setProperty('--rf', (c[on][1] - c[0][1]).toFixed(1) + 'px');
      };
      if (track && 'ResizeObserver' in window) new ResizeObserver(() => rail()).observe(track);
      const set = (k) => {
        on = k;
        steps.forEach((s, i) => { s.classList.toggle('is-on', i === k); s.classList.toggle('is-done', i < k); });
        box.style.setProperty('--k', n > 1 ? (k / (n - 1)).toFixed(3) : '1');
        rail();
      };
      if (reducedMotion()) { set(n - 1); return; }
      set(0);
      whileVisible(box, '0px', () => {
        if (iv) return;
        box.classList.add('is-live'); set(0);
        iv = setInterval(() => set((on + 1) % n), +box.dataset.every || 1600);
      }, () => { box.classList.remove('is-live'); clearInterval(iv); iv = 0; });
    });
  }

  /* ---- home, phones: the Partner perks cards' captions in at most two lines ---------------------------------
   * One size for all six (12.5px down to 10px, the largest at which every caption takes two lines); a language whose
   * captions need three even at 10px keeps the usual 12px rather than small print. Measured again on resize and once
   * the fonts are in. */
  function startPerkCaptions() {
    const ds = $$('[data-fan-card] > span:nth-child(2)');
    if (!ds.length) return;
    const phone = matchMedia('(max-width: 640px)');
    const two = () => ds.every((d) => d.getBoundingClientRect().height / (parseFloat(getComputedStyle(d).lineHeight) || 1) < 2.5);
    const fit = () => {
      ds.forEach((d) => d.style.removeProperty('font-size'));
      if (!phone.matches) return;
      for (let f = 12.5; f >= 10; f -= 0.25) {
        ds.forEach((d) => d.style.setProperty('font-size', f + 'px', 'important'));
        if (two()) return;
      }
      ds.forEach((d) => d.style.removeProperty('font-size'));
    };
    fit();
    afterFonts(fit);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
  }

  /* ---- /programs/: a program card's big figure ("87%", "∞ tiers", "Yours.") keeps one line ------
   * It is set large (partner.css .tp-pc__big); where a language's wording is wider than its card, the
   * type steps down to fit, at most to 40%. Measured again once the fonts are in and on resize. */
  function startFitWide() {
    const els = $$('[data-fitw]');
    if (!els.length) return;
    const fit = () => els.forEach((el) => {
      el.style.fontSize = '';
      const fs0 = parseFloat(getComputedStyle(el).fontSize);
      for (let i = 0; i < 4; i++) {           /* a wrapped name may re-break as it shrinks: measure again */
        const room = el.clientWidth, w = el.scrollWidth;
        if (!room || w <= room + 1) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = Math.max(fs0 * 0.4, fs * room / w - 0.5).toFixed(1) + 'px';
      }
    });
    const all = () => { fit(); if (window.tqCutCards) window.tqCutCards(); };
    all();
    afterFonts(all);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(all, 150); });
  }

  /* ---- home: the numbers button (the design's glass pill, site.css .tq-ncta) keeps its shape ------------
   * It is sized in design px (--u); where a language's label makes it wider than its column (small phones), --u
   * steps down so the whole pill fits, cap and "%" end included. Measured again once the fonts are in and on resize. */
  function startNumbersCta() {
    const el = $('.tq-ncta');
    if (!el) return;
    const fit = () => {
      el.style.removeProperty('--u');
      el.style.maxWidth = 'none';
      const room = el.parentElement.clientWidth, w = el.offsetWidth;
      if (room && w > room) el.style.setProperty('--u', (el.offsetHeight / 167 * room / w - 0.002).toFixed(4) + 'px');
      el.style.maxWidth = '';
    };
    fit();
    afterFonts(fit);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
  }

  /* ---- /programs/ on phones: the three program cards swipe sideways -------------------------
   * The row is a native scroller with snap points (partner.css); this only keeps the dots under it
   * in step with the card in the middle and lets a dot bring its card in. */
  function startProgSwiper() {
    const rail = $('[data-progs]'), dots = $$('[data-progdots] button');
    if (!rail || !dots.length) return;
    const cards = [...rail.children];
    const mid = (el) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
    let raf = 0;
    const sync = () => {
      raf = 0;
      const c = mid(rail);
      let on = 0, best = Infinity;
      cards.forEach((card, i) => { const d = Math.abs(mid(card) - c); if (d < best) { best = d; on = i; } });
      dots.forEach((b, i) => { if (i === on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    rail.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });
    dots.forEach((b, i) => b.addEventListener('click', () => {
      /* scrollTo, not scrollBy: a relative scroll stops at every card on the way */
      rail.scrollTo({ left: rail.scrollLeft + mid(cards[i]) - mid(rail), behavior: reducedMotion() ? 'auto' : 'smooth' });
    }));
  }

  /* ---- reviews: a row that stands still -----------------------------------------------------------
   * Wide screens show all five cards (CSS grid) and this does nothing. Narrower, the row scrolls sideways:
   * touch swipes and trackpads scroll it natively (CSS snaps card by card); a mouse drags it here, and on
   * release it glides to the nearest card (one further on a flick). */
  function startReviewsRow() {
    const view = $('[data-rep-viewport]');
    if (!view) return;
    const cards = $$('[data-rep-card]', view);
    const canScroll = () => view.scrollWidth > view.clientWidth + 2;
    view.setAttribute('data-rep-live', '');
    let drag = null, swallow = false, glide = 0;
    /* the glide is drawn here and the snapping stays off (.is-drag) until it lands: switched back on halfway, the
       browser would snap to whichever card is nearest at that moment */
    const settle = (vx) => {
      const pad = parseFloat(getComputedStyle(view).scrollPaddingLeft) || 0;
      const aim = view.scrollLeft - vx * 0.18;
      let best = 0, d = Infinity;
      cards.forEach((c) => { const x = c.offsetLeft - pad; if (Math.abs(x - aim) < d) { d = Math.abs(x - aim); best = x; } });
      const from = view.scrollLeft, to = Math.max(0, Math.min(best, view.scrollWidth - view.clientWidth));
      const ms = reducedMotion() ? 0 : Math.min(420, 160 + Math.abs(to - from) * 0.6), t0 = performance.now();
      const step = (t) => {
        const k = ms ? Math.min(1, (t - t0) / ms) : 1;
        view.scrollLeft = from + (to - from) * (1 - Math.pow(1 - k, 3));
        if (k < 1) glide = requestAnimationFrame(step); else { glide = 0; view.classList.remove('is-drag'); }
      };
      cancelAnimationFrame(glide);
      glide = requestAnimationFrame(step);
    };
    view.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !canScroll()) return;
      e.preventDefault();
      cancelAnimationFrame(glide); glide = 0;
      drag = { id: e.pointerId, x: e.clientX, left: view.scrollLeft, t: performance.now(), lx: e.clientX, vx: 0, moved: 0 };
      view.setPointerCapture(e.pointerId);
      view.classList.add('is-drag');
    });
    view.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now(), dt = Math.max(8, now - drag.t) / 1000;
      drag.vx = drag.vx * 0.5 + ((e.clientX - drag.lx) / dt) * 0.5;
      drag.lx = e.clientX; drag.t = now;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.x));
      view.scrollLeft = drag.left - (e.clientX - drag.x);
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const vx = performance.now() - drag.t > 90 ? 0 : drag.vx;
      swallow = drag.moved > 6;
      drag = null;
      settle(vx);
    };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    view.addEventListener('click', (e) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);
    view.addEventListener('dragstart', (e) => e.preventDefault());
  }

  /* ---- programs/: Who it's for (Who_Its_For_Drum) ------------------------------------------------------
   * The card: the five kinds of partner as chips and one sentence whose halves roll like a drum to the chosen
   * one. It rolls on every 4 s while on screen; a click on a chip (or on the sentence: one on) picks one, and the
   * rolling goes on from it 8 s later. A sentence too long for the card (a long language) steps its size down to fit. */
  function startWhoFlow() {
    const block = document.getElementById('pf-who');
    if (!block) return;

    /* the drum */
    const chips = $$('[data-dr-chip]', block), sent = $('[data-dr-sent]', block);
    const verb = $('[data-dr-verb]', block), goal = $('[data-dr-goal]', block), num = $('[data-dr-num]', block);
    const gains = $$('[data-dr-gain]', block), sr = $('[data-dr-sr]', block);
    const I = ($('[data-dr-i]', block) || {}).textContent || '', SO = ($('[data-dr-so]', block) || {}).textContent || '';
    let cur = 0, hold = 0, iv = 0;
    const narrow = matchMedia('(max-width: 760px)');
    const roll = (i) => {
      cur = i;
      chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
      verb.style.transform = goal.style.transform = 'translateY(calc(var(--drl) * ' + (-i) + '))';
      if (num) num.textContent = ('0' + (i + 1)).slice(-2);
      gains.forEach((g, k) => { g.hidden = k !== i; });
      if (sr) sr.textContent = I + ' ' + verb.children[i].textContent + ' — ' + SO + ' ' + goal.children[i].textContent;
    };
    const pick = (i) => { hold = Date.now() + 8000; roll(i); };
    chips.forEach((c, i) => c.addEventListener('click', () => pick(i)));
    if (sent) sent.addEventListener('click', () => pick((cur + 1) % chips.length));
    if (!reducedMotion()) {
      whileVisible(block, '0px',
        () => { if (!iv) iv = setInterval(() => { if (Date.now() >= hold) roll((cur + 1) % chips.length); }, 4000); },
        () => { clearInterval(iv); iv = 0; });
    }
    /* the drum's size: as large as its widest line allows, the widest phrase of all five personas setting it (it stays put
       while the drum rolls). Phones: each phrase wraps in its own two-row cell (partner.css); the size steps down until
       every phrase of the language fits its two rows */
    const fitDrum = () => {
      if (!sent) return;
      sent.style.removeProperty('--drf');
      if (narrow.matches) {
        const cells = $$('.pf-dr__slot > span > span', sent);
        for (let n = 0; n < 12; n++) {
          if (!cells.some((x) => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) return;
          sent.style.setProperty('--drf', (parseFloat(getComputedStyle(sent).fontSize) * 0.94).toFixed(1) + 'px');
        }
        return;
      }
      for (let n = 0; n < 3; n++) {                   /* measure again: kerning doesn't scale quite linearly */
        const room = sent.clientWidth, need = Math.max(...$$('.pf-dr__line', sent).map((l) => l.scrollWidth));
        if (!room || need <= room) return;
        sent.style.setProperty('--drf', (parseFloat(getComputedStyle(sent).fontSize) * room / need * 0.98).toFixed(1) + 'px');
      }
    };

    addEventListener('resize', fitDrum);
    if (narrow.addEventListener) narrow.addEventListener('change', fitDrum);
    afterFonts(fitDrum);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitDrum);
    roll(0);
    fitDrum();
  }

  /* ---- a floor for small words in the 85% blocks (owner, 22 Dec 2026; site.css zooms every block but the first screens
   * to 85% on desktops) ------------------------------------------------------------------------------------------------
   * On screen at least 14px for reading text, 12px for small labels and numbers, 10px for capital tags. Only the words
   * listed here (pictures of UI, a receipt, phone screens, stars keep their size), only raised, never lowered. The size
   * on screen is the computed one times every zoom above it; inside a picture the block standard zooms ([data-cb], its
   * --cbk) the size is written against --cbk, so it holds whatever zoom that picture gets later. */
  /* run again once the fonts are in, but only if they are still loading: when they are in already, fonts.ready is
     settled and would run it a second time straight away (PageSpeed counted those layouts) */
  const afterFonts = (f) => { const F = document.fonts; if (F && F.ready && F.status !== 'loaded') F.ready.then(f); };

  const zoomAt = (e, skip) => { let z = 1; for (let a = e; a; a = a.parentElement) if (a !== skip) z *= parseFloat(getComputedStyle(a).zoom) || 1; return z; };
  const FLOOR = [
    [14, '.tq-rv-q, #how p, .tq-launch__btn, .tq-crys__label, #reach .tq-logo > span, '
      + '.tp-glint__label, .tp-roll__a, .tq-cmp__go-l, .tq-cmp__l, .tq-cmp__o, .tq-cmp__t > span > b, .tp-pill3__label, '
      + '.tp-dome-btn, .nm__p, .tq-ibx__lead, .inf-trip__p, .inf-trip__rows li > span, .inf-trip__rows li > b, .inf-btn__t, '
      + '.dm__sub, .dm-row__t, .tp-pds__step > p, .tq-ibcp__step > span + span, .tq-copy__label, .tq-cast__label, .tq-horizon > span, '
      + '.wl-launch__sub, .wl-tabs > button, .wl-panel .wl-ticks li, .wl-link, .wl-plan__v, .wl-plan__d, .wl-both__v, '
      + '.wl-c__p, .wl-int__l, .wl-int__list li, .wl-line li > p, .wl-who2__i p, .wl-demo .wl-ticks li'],
    [12, '.tq-rv-who > span, .tq-rv-who > b, [data-faq-side] > div:first-child, [data-faq-toggle] > span:first-child, .tp-faq__side > .tp-pill, '
      + '.tp-faq__list button > span:first-child, .tp-roll__b, .tq-cmp__oh > b, .tq-cmp__oh > span, .tq-cmp__t small, .pf-dr__chip, '
      + '.tq-ibi__b, .tq-ibi__cur span, .tp-pds__n, .tq-ibcp__step > span:first-child, .tq-ibs__chs li, .wl-c__k, .wl-plan__k, .wl-both__k, .wl-both__t, .wl-note, '
      + '.tq-start-live > span, .tq-chrome__label'],   /* not the trips belt (.inf-belt__t, 11.2px): its strap holds no more in the long languages */
    [10, '.tq-rv-pill, .tq-launch__label, .tq-film__l, .tq-cmp__th > span, .tp-dome__stat > span, .pf-dr__meta, .nm__k, .nm__sub, '
      + '.tp-pds__chip, .tq-start__label, .dm-row__v .tq-h2, .inf-orbit__bar > button']
  ];
  function startTextFloor() {
    const mq = matchMedia('(min-width: 1100px)');
    let done = [];
    const fix = () => {
      done.forEach((e) => e.style.removeProperty('font-size'));
      done = [];
      if (!mq.matches) return;
      /* all the reads first, then all the writes: one style pass instead of one per element (PageSpeed: forced reflow) */
      const seen = new Set(), todo = [];
      FLOOR.forEach(([min, sel]) => $$(sel).forEach((e) => {
        if (seen.has(e) || !e.closest('[data-screen-label]:not([data-hero]):not([data-fullsize])')) return;
        seen.add(e);
        const cb = e.closest('[data-cb]');
        const z = zoomAt(e, cb);
        const k = cb ? (parseFloat(cb.style.getPropertyValue('--cbk')) || 1) : 1;
        if (parseFloat(getComputedStyle(e).fontSize) * z * k >= min - .05) return;
        const px = (min / z).toFixed(2) + 'px';
        todo.push([e, cb ? 'calc(' + px + ' / var(--cbk, 1))' : px]);
      }));
      todo.forEach(([e, v]) => { e.style.setProperty('font-size', v, 'important'); done.push(e); });
    };
    fix();
    afterFonts(fix);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fix, 150); });
  }

  /* ---- phones: one block, one screen (owner, 25 Dec 2026) --------------------------------------------------------------
   * The trust panel, the calculators, How a network pays and the questions stood taller than a phone's screen. site.css
   * makes them compact there; what is still taller is zoomed to 86% of the room under the header (its button stands above
   * the language button; the questions 88%, for a longer answer), never under .76. Measured by the section, which is not zoomed (older Safari gives a zoomed element's
   * own size unzoomed). White Label has its own, stricter one (whitelabel.html). */
  function startPhoneFit() {
    const els = $$('.tp-dome-panel, #calculator > :first-child, .net-pay__in, .tp-faq, #faq [data-faq-grid]').filter((e) => !e.closest('.wl'));
    const strip = $('.tq-earn__grid'), under = $('.tq-earn__ctas');
    if (!els.length && !strip) return;
    const ph = matchMedia('(max-width: 640px)'), probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;top:0;width:0;height:100svh;visibility:hidden';
    document.body.appendChild(probe);
    /* Partner Terms' first screen: its cards smaller, just enough for the button under them to stand on the screen whole */
    const fitStrip = () => {
      if (!strip || !under) return;
      strip.style.zoom = '';
      if (!ph.matches) return;
      const over = (z) => { strip.style.zoom = z; return under.getBoundingClientRect().bottom + scrollY > probe.offsetHeight - 14; };
      if (!over(1)) { strip.style.zoom = ''; return; }
      let lo = 0.76, hi = 1;
      for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; if (over(m)) hi = m; else lo = m; }
      strip.style.zoom = lo.toFixed(3);
    };
    /* one block, once, as it comes near (PageSpeed, 25 Dec 2026: all of them at the load, with a dozen tries each, held a
       phone's processor for 0.25 s): the zoom is guessed from the height, then set right by it, three measurements */
    const one = (el) => {
      el.toggleAttribute('data-phz', ph.matches);
      el.style.zoom = '';
      if (!ph.matches) return;
      const sec = el.closest('section'), tall = sec.getBoundingClientRect().height, own = el.offsetHeight, rest = tall - own;
      const want = (probe.offsetHeight - 48) * (el.matches('.tp-faq, [data-faq-grid]') ? 0.88 : 0.86);
      if (own <= want) return;
      let z = Math.max(0.76, want / own);
      for (let k = 0; k < 2; k++) {
        el.style.zoom = z.toFixed(3);
        if (z <= 0.76 && k) break;
        const now = sec.getBoundingClientRect().height - rest;
        z = Math.min(1, Math.max(0.76, z * Math.sqrt(want / now)));   /* narrower words take fewer lines: half the way each time */
        if (now > want) z = Math.min(z, z * (want / now) + 0.004);
      }
      el.style.zoom = z.toFixed(3);
    };
    const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); one(e.target); } }), { rootMargin: '120% 0px' });
    const fit = () => { fitStrip(); els.forEach((el) => { if (ph.matches) { near.unobserve(el); near.observe(el); } else if (el.hasAttribute('data-phz')) one(el); }); };
    fit(); afterFonts(fitStrip);
    let w = innerWidth;   /* the address bar coming and going is no reason to measure again */
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fit(); } });
  }

  /* ---- the block standard for a heading + picture block (owner's wish, November 2026) --------------------------------
   * From 901px (two-column layouts; tablets and phones keep theirs) such a block is about as tall as the black hole of /ib-tools/ (site.css --cb-h, half the site's gap above
   * and under it included): its picture ([data-cb], the part that scales; the value is how small it may get, so the type
   * in a picture of UI stays legible) is zoomed to what its heading, button and gaps leave, never larger than it is. It
   * keeps its own layout (its width at 1x is held, so the zoom shrinks it as a whole) and its heading keeps its size
   * (site.css: --cbk undoes the zoom on it). Measured again on resize, once the fonts and the pictures are in. */
  function startBlockStd() {
    const els = $$('[data-cb]');
    if (!els.length) return;
    const mq = matchMedia('(min-width: 901px)');
    const probe = document.createElement('i');   /* width: the site's gap between blocks, height: the standard block */
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;left:0;top:0;width:var(--tq-gap,0px);height:var(--cb-h,0px);visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    const set = (el, k) => {
      el.style.zoom = k >= 1 ? '' : k.toFixed(4);
      el.style.setProperty('--cbk', k >= 1 ? '1' : k.toFixed(4));
    };
    const fit = () => els.forEach((el) => {
      const sec = el.closest('section');
      if (el.hasAttribute('data-phz')) return;   /* a phone: startPhoneFit has it */
      set(el, 1); el.style.width = '';
      if (!mq.matches || !sec || !el.offsetParent || !probe.offsetHeight) return;
      /* measured without the one-block-one-screen minimum (data-rhythm), so the content keeps the standard's size */
      sec.style.minHeight = '0px';
      try { fitOne(el, sec); } finally { sec.style.minHeight = ''; }
    });
    const fitOne = (el, sec) => {
      const cs = getComputedStyle(sec);
      /* the block's height: the standard's, plus whatever more than the site's gap its own padding holds */
      const T = probe.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) - probe.offsetWidth;
      const H = (k) => { set(el, k); return sec.offsetHeight; };   /* the block's own pixels: a zoomed block (site.css) is measured against the standard in its own units */
      const h1 = H(1), key = sec.offsetWidth + '|' + h1 + '|' + T, was = el._cbFit;
      if (h1 <= T + 1) { el._cbFit = null; return; }
      if (was && was.key === key) { el.style.width = was.w; set(el, was.k); return; }   /* the same block as last time: the same answer */
      el.style.width = el.offsetWidth + 'px';
      const min = parseFloat(el.dataset.cb) || 0.5;
      const goal = Math.max(T, H(min) + 1);   /* where it cannot get there, as small as still helps */
      let lo = min, hi = 1;
      for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (H(m) <= goal) lo = m; else hi = m; }
      set(el, lo);
      el._cbFit = { key, k: lo, w: el.style.width };
    };
    fit();
    afterFonts(fit);
    addEventListener('load', fit);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
  }

  function startCta3d() {
    $$('[data-c3d]').forEach((el) => {
      const set = (k, v) => el.style.setProperty(k, v);
      const rest = () => { set('--ch', '0'); set('--ctx', '0px'); set('--cty', '0px'); set('--cd', '0'); };
      el.addEventListener('pointerenter', () => set('--ch', '1'));
      el.addEventListener('pointerleave', rest);
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect();
        set('--ctx', (((e.clientX - b.left) / b.width - 0.5) * 10).toFixed(1) + 'px');
        set('--cty', (((e.clientY - b.top) / b.height - 0.5) * 6).toFixed(1) + 'px');
      });
      el.addEventListener('pointerdown', () => { set('--ch', '1'); set('--cd', '1'); });
      el.addEventListener('pointerup', () => set('--cd', '0'));
      el.addEventListener('pointercancel', rest);
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) set('--ch', '1'); });
      el.addEventListener('blur', rest);
    });
  }

  startFanMenu();
  startFab();
  startToc();
  startFormGlide();
  startStickyHead();
  startDock();
  startIframeFit();
  startFanTap();
  startEmbeds();
  startFilm();
  startAnimationGate();
  startFlip();
  startHowLine();
  startStars();
  startCalculator();
  startFaq();
  startCta3d();
  startWhoFlow();
  startToasts();
  startProgSwiper();
  startFitWide();
  startNumbersCta();
  startTextFloor();   /* before the block standard: the words first, then the pictures fitted round them */
  startPhoneFit();
  startBlockStd();
  /* SVG pulses (<animate>, the IB Tools button's chart) only while on screen: off it they still restyled the page every
     frame (24.12.2026, the Partner Network chain block's smoothness on phones) */
  (() => { const svgs = [...document.querySelectorAll('svg')].filter(v => v.pauseAnimations && v.querySelector('animate'));
    if (!svgs.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting ? e.target.unpauseAnimations() : e.target.pauseAnimations())));
    svgs.forEach(v => io.observe(v)); })();
  startSteppers();
  startPerkCaptions();
  startGlass();
  startReviewsRow();
  startTwoLine();
  startLang();
  startProgMenu();
  startPhoneNav();
  startStartTimer();
})();

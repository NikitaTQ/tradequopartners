/* Partner Network, "Move your IB network" (/partner-network/, fourth block; owner's design "Network_Move_Block",
   December 2026), ported from the design's component <network-move-3d variant="tree" hud="external">, here
   <net-move variant="tree" hud="external"> inside the block's card (tools/i18n/network.html, network.css .nm).
   A three.js scene: your whole Sub-IB network (you, three level 1 and five level 2 Sub-IBs, their clients) stands on
   "ANY BROKER"; a cursor draws a box round all of it ("WHOLE NETWORK · ALL LEVELS"), drags it over and drops it on
   TradeQuo; the card's clock (TRANSFER TIME, [data-nm-clock] / [data-nm-sub]) counts 0:00 to 1:58 and turns red,
   "DONE · LIVE ON TRADEQUO". Changes from the design: three.js is the site's own copy (vendor/three@0.184.0, no CDN);
   the logos are files (assets/network/move/); the design's DM Sans and Fragment Mono are Inter (the site's faces are
   Inter and Syncopate only); the animation starts from its beginning each time (the design kept its place in the
   browser); with "reduce motion" one still frame (the network landed); touch screens draw at no more than 1.5x pixels
   and with lighter shadows. It draws only while on screen (and frees its WebGL context 1.2 s after leaving). */
(() => {
  if (customElements.get('net-move')) return;
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const SITE = SRC.replace(/assets\/js\/net-move\.js.*$/, '');
  const VENDOR = SITE + 'vendor/three@0.184.0/three.module.min.js';
  const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (t, a, b) => clamp((t - a) / (b - a));
  const eio = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, eo = p => 1 - Math.pow(1 - p, 3), se = p => (1 - Math.cos(Math.PI * p)) / 2;
  const bo = p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
  const hsh = i => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
  const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const LIVE = new Set();
  const RES = (k, p) => SITE + ({ tqMark: 'assets/network/move/tq-mark.webp', tqWordmark: 'assets/network/move/tq-wordmark.webp' }[k] || p);
  let THREEP = null;
  const loadThree = () => THREEP || (THREEP = import(VENDOR));
  const RUN = 118, PX = 3.3, K = 1.2, deg = Math.PI / 180, RED = '#E7131B';
  const CL = [6, 7, 5, 4, 6, 5, 5, 4];
  const L1 = { 0: -90, 3: 30, 5: 150 }, L2 = { 1: [-114, 0], 2: [-66, 0], 4: [30, 3], 6: [126, 5], 7: [174, 5] };
  const CSS = `:host{display:block;position:relative;width:100%;height:100%;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;-webkit-mask-image:linear-gradient(transparent,#000 16px,#000 calc(100% - 40px),transparent),linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(transparent,#000 16px,#000 calc(100% - 40px),transparent),linear-gradient(90deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);mask-composite:intersect}
.fit{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.stage{position:absolute;left:0;top:0;width:1280px;height:680px;transform-origin:0 0;font-family:Inter,system-ui,sans-serif;color:#0A0A0A}
.ab{position:absolute}.mono{font-family:Inter,sans-serif;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.hd{position:absolute;width:9px;height:9px;box-sizing:border-box;background:#fff;border:1.5px solid ${RED}}`;
  const HUD = `<div class="ab mq" style="left:0;top:0;width:0;height:0;box-sizing:border-box;border:1.5px solid ${RED};background:rgba(231,19,27,.035);opacity:0">
<span class="hd" style="left:-5px;top:-5px"></span><span class="hd" style="right:-5px;top:-5px"></span><span class="hd" style="left:-5px;bottom:-5px"></span><span class="hd" style="right:-5px;bottom:-5px"></span>
<span class="ab mono chip" style="left:-1.5px;bottom:100%;margin-bottom:8px;background:${RED};color:#fff;font-size:10px;letter-spacing:.12em;padding:5px 8px;border-radius:5px;opacity:0">8 SUB-IBS · 42 CLIENTS</span></div>
<div class="ab hudw" style="right:64px;top:56px;display:flex;flex-direction:column;align-items:flex-end;gap:10px">
<span class="mono" style="font-size:11px;letter-spacing:.16em;color:#55585F">TRANSFER TIME</span>
<span class="clk" style="font-weight:800;font-size:96px;line-height:.9;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap">0:00</span>
<span class="mono sub" style="font-size:11px;letter-spacing:.14em;color:#55585F"></span></div>
<div class="ab zm" style="display:none;opacity:0;transform:translate(-50%,-50%);flex-direction:column;align-items:center;gap:10px"><img src="assets/logos/tradequo-mark.png" alt="" style="height:52px;display:block"><span class="mono" style="font-size:10px;letter-spacing:.16em;color:#55585F">DROP HERE</span></div>
<span class="ab mono lab" style="font-size:10.5px;letter-spacing:.16em;color:#6E7178;transform:translateX(-50%)">OLD BROKER</span>
<span class="ab mono lab" style="font-size:10.5px;letter-spacing:.16em;color:#0A0A0A;transform:translateX(-50%)">HERE</span>
<div class="ab fl" style="left:0;top:0;width:1280px;height:680px;background:#FFFFFF;opacity:0"></div>
<div class="ab lt" style="left:-128px;top:0;width:1536px;height:390px;background:#0A0A0A;border-radius:0 0 50% 50%/0 0 100% 100%;transform:translateY(-102%)"></div>
<div class="ab lb" style="left:-128px;bottom:0;width:1536px;height:390px;background:#0A0A0A;border-radius:50% 50% 0 0/100% 100% 0 0;transform:translateY(102%)"></div>`;

  function model() {
    const pol = (r, a, y) => [r * Math.cos(a * deg), y, r * Math.sin(a * deg)];
    const N = [{ p: [0, 2.25, 0], r: .3, k: 'root', par: -1, sub: -1 }];
    for (let i = 0; i < 8; i++) { const l1 = i in L1, a = l1 ? L1[i] : L2[i][0]; N.push({ p: l1 ? pol(.95, a, 1.5) : pol(1.62, a, .95), r: l1 ? .19 : .145, k: l1 ? 'l1' : 'l2', par: l1 ? 0 : 1 + L2[i][1], sub: i, a }); }
    for (let i = 0; i < 8; i++) {
      const s = N[1 + i], c = CL[i], rr = .27;
      for (let j = 0; j < c; j++) { const b = (j / c) * 360 + i * 23; N.push({ p: [s.p[0] + rr * Math.cos(b * deg), s.p[1] - .46 + .05 * Math.sin(j * 2.3 + i), s.p[2] + rr * Math.sin(b * deg)], r: .055, k: j % 3 === 0 ? 'cb' : 'cw', par: 1 + i, sub: i, j }); }
    }
    N.forEach((n, i) => { n.p = n.p.map(v => v * K); n.r *= K; n.ph = hsh(i) * 6.28; n.d = n.k === 'root' ? 0 : n.k === 'l1' ? 1 : n.k === 'l2' ? 2 : 3; n.br = n.d === 0 ? -1 : n.d === 1 ? i : N[n.par].br; if (n.d === 3) n.w = (N[n.par].sub % 2 ? -1 : 1) * (.35 + .1 * (N[n.par].sub % 3)); });
    return N;
  }

  function genNet(c) {
    const pol = (r, a, y) => [r * Math.cos(a * deg), y, r * Math.sin(a * deg)];
    const N = [{ p: [0, c.ry, 0], r: .3, k: 'root', par: -1, sub: -1 }], subs = [];
    for (let i = 0; i < c.n1; i++) { const a = -90 + i * 360 / c.n1; N.push({ p: pol(c.r1, a, c.y1), r: .19, k: 'l1', par: 0, sub: subs.length, a }); subs.push(N.length - 1); }
    for (let i = 0; i < c.n2; i++) { const a = -90 + (i + .5) * 360 / c.n2; let b = 1, bd = 1e9; for (let j = 1; j <= c.n1; j++) { const d = Math.abs(((a - N[j].a) % 360 + 540) % 360 - 180); if (d < bd) { bd = d; b = j; } } N.push({ p: pol(c.r2, a, c.y2), r: .145, k: 'l2', par: b, sub: subs.length, a }); subs.push(N.length - 1); }
    subs.forEach((si, i) => { const s = N[si], cnt = c.cl(i, s); for (let j = 0; j < cnt; j++) { const b = (j / cnt) * 360 + i * 23; N.push({ p: [s.p[0] + c.cr * Math.cos(b * deg), s.p[1] - .46 + .05 * Math.sin(j * 2.3 + i), s.p[2] + c.cr * Math.sin(b * deg)], r: c.rc, k: j % 3 === 0 ? 'cb' : 'cw', par: si, sub: i, j }); } });
    N.forEach((n, i) => { n.p = n.p.map(v => v * c.K); n.r *= c.K; n.ph = hsh(i) * 6.28; n.d = n.k === 'root' ? 0 : n.k === 'l1' ? 1 : n.k === 'l2' ? 2 : 3; n.br = n.d === 0 ? -1 : n.d === 1 ? i : N[n.par].br; if (n.d === 3) n.w = (N[n.par].sub % 2 ? -1 : 1) * (.35 + .1 * (N[n.par].sub % 3)); });
    return N;
  }

  class NetworkMove3D extends HTMLElement {
    connectedCallback() {
      this._run = true;
      if (this._b) { if (this._live && this._kick) this._kick(); return; }
      this._b = 1; this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style>`;
      if (!this.style.display) { this.style.display = 'block'; this.style.width = this.style.width || '100%'; this.style.height = this.style.height || '100%'; }
      /* three.js is fetched only when the block comes within 400px of the screen (not with the page) */
      this._io = new IntersectionObserver(es => {
        this._vis = es[es.length - 1].isIntersecting; clearTimeout(this._tt);
        if (this._vis && !this._live) loadThree().then(T => { this._T = T; if (this._vis && !this._live) this._mount(); }).catch(e => console.error('net-move', e));
        else if (!this._vis && this._live) this._tt = setTimeout(() => this._unmount(), 1200);
      }, { rootMargin: '400px' });
      this._io.observe(this);
    }
    disconnectedCallback() { this._run = false; cancelAnimationFrame(this._raf); }
    _mount() {
      if (LIVE.size >= 7) { for (const o of LIVE) if (!o._vis) { o._unmount(); break; } }
      this.shadowRoot.innerHTML = `<style>${CSS}</style><canvas></canvas><div class="fit"><div class="stage">${HUD.replace('assets/logos/tradequo-mark.png', RES('tqMark', 'assets/logos/tradequo-mark.png'))}</div></div>`;
      this._live = true; LIVE.add(this);
      try { this._build(this._T); } catch (e) { console.error('network-move-3d', e); }
    }
    _unmount() {
      if (!this._live) return; this._live = false; LIVE.delete(this);
      cancelAnimationFrame(this._raf); if (this._ro) this._ro.disconnect();
      if (this._r) { this._r.dispose(); this._r.forceContextLoss(); this._r = null; }
    }
    _build(THREE) {
      const R = this.shadowRoot, $ = s => R.querySelector(s), stage = $('.stage'), clk0 = $('.clk'), sub0 = $('.sub'), mq = $('.mq'), chip = $('.chip'), lab = [...R.querySelectorAll('.lab')];
      const blkE = this.getAttribute('hud') === 'external' && this.closest('[data-nm-block]'), clkE = blkE && blkE.querySelector('[data-nm-clock]'), subE = blkE && blkE.querySelector('[data-nm-sub]');
      const clk = clkE || clk0, sub = subE || sub0; if (clkE) $('.hudw').style.display = 'none';
      const key = this.getAttribute('variant') || 'drag', MOB = key === 'mobile', JUMP = key === 'blink' || key === 'flash', TREE = key === 'tree', DX = key === 'dropx' || TREE, END = JUMP ? 8 : DX ? 8.4 : 11, CYC = key === 'dropx' ? 3 : 1, NAR = this.clientWidth / Math.max(1, this.clientHeight) < 1.6, PX = TREE ? (NAR ? 3.3 : 3.6) : DX && NAR ? 2.8 : 3.3;
      const r = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true }); this._r = r;
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, COARSE ? 1.5 : 2));
      r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
      r.shadowMap.enabled = true; r.shadowMap.type = COARSE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; r.setClearColor(0x000000, 0);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1280 / 680, .1, 100);
      const pm = new THREE.PMREMGenerator(r), env = new THREE.Scene();
      env.background = new THREE.Color(0x8d9097);
      const eb = (w, h, d, c, k, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); env.add(m); };
      eb(8, .3, 5, 0xffffff, 6, 0, 9, 0); eb(.3, 7, 3, 0xffffff, 3, -9, 3, 2); eb(.3, 6, 3, 0xffffff, 2.2, 9, 3, -1);
      eb(14, 2, .3, 0x26272c, 1, 0, 1, -9); eb(10, 1, .3, 0xffffff, 1.6, 0, 2, 10); eb(.3, 3, 6, 0xff2a2a, 1.3, 8, 0, 6); eb(20, .3, 20, 0x34353a, 1, 0, -4, 0);
      scene.environment = pm.fromScene(env, .02).texture; pm.dispose();
      const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(-3, 11, 6); dl.castShadow = true;
      dl.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048); Object.assign(dl.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); dl.shadow.bias = -.0004; dl.shadow.radius = 4;
      scene.add(dl, new THREE.AmbientLight(0xffffff, .25));

      const chrome = new THREE.MeshStandardMaterial({ color: 0xeef0f4, metalness: 1, roughness: .07 });
      const satin = new THREE.MeshStandardMaterial({ color: 0xd4d7dc, metalness: 1, roughness: .22 });
      const black = new THREE.MeshPhysicalMaterial({ color: 0x0e0e10, roughness: .14, clearcoat: 1, clearcoatRoughness: .05 });
      const MAT = { root: new THREE.MeshPhysicalMaterial({ color: 0xd3101a, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), l1: chrome, l2: chrome, cb: black, cw: new THREE.MeshPhysicalMaterial({ color: 0xf2f3f5, roughness: .32, clearcoat: .8, clearcoatRoughness: .1 }) };
      MAT.you = new THREE.MeshPhysicalMaterial({ color: 0x101012, roughness: .1, clearcoat: 1, clearcoatRoughness: .04 });
      MAT.pearl = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f7, roughness: .24, clearcoat: 1, clearcoatRoughness: .06 });
      const lineG = new THREE.MeshStandardMaterial({ color: 0xaeb1b7, roughness: .45, metalness: .2 }), lineR = new THREE.MeshStandardMaterial({ color: 0xE7131B, roughness: .35, metalness: .1, emissive: 0x5a0000 }), dotW = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 });
      const GY = MOB ? .25 : .2;
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = GY; ground.receiveShadow = true; scene.add(ground);
      const bc = document.createElement('canvas'); bc.width = bc.height = 256; const g = bc.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(20,22,30,.5)'); gr.addColorStop(.5, 'rgba(20,22,30,.18)'); gr.addColorStop(1, 'rgba(20,22,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
      const RP = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .014, 8, 160), new THREE.MeshBasicMaterial({ color: 0xE7131B, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = Math.PI / 2; m.position.set(PX, GY + .004, 0); scene.add(m); return m; });

      const SPH = new THREE.SphereGeometry(1, 48, 32), TUBE = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), UP = new THREE.Vector3(0, 1, 0);
      const makeNet = Nm => {
        const N = Nm, G = new THREE.Group(), rank = []; scene.add(G);
        N.map((n, i) => i).sort((x, y) => N[x].d - N[y].d || x - y).forEach((i, k) => rank[i] = k);
        const M = N.map(n => { const m = new THREE.Mesh(SPH, MAT[n.k]); m.castShadow = true; G.add(m); return m; });
        const TB = []; N.forEach((n, k) => { if (n.par < 0) return; const q = N[n.par], main = n.d < 3, m = new THREE.Mesh(TUBE, main ? chrome : satin); m.castShadow = true; G.add(m); TB.push({ k, q: n.par, m, rad: main ? .015 : .0065, L0: Math.hypot(n.p[0] - q.p[0], n.p[1] - q.p[1], n.p[2] - q.p[2]) }); });
        return { N, NN: N.length, rank, M, TB, G, stg: Math.min(.014, .9 / N.length), Wp: N.map(() => new THREE.Vector3()), S: new Float32Array(N.length) };
      };
      let N, NN, rank, M, TB, Wp, S, stg = .014, curLab = '8 SUB-IBS · 42 CLIENTS', curRun = RUN, rpS = 1;
      const use = o => { ({ N, NN, rank, M, TB, Wp, S, stg } = o); };
      if (!DX) use(makeNet(model()));
      const dv = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
      const placeTube = (m, a, b, rad) => { dv.subVectors(a, b); const L = dv.length() || 1e-4; m.position.copy(b).addScaledVector(dv, .5); m.quaternion.setFromUnitVectors(UP, dv.divideScalar(L)); m.scale.set(rad, L, rad); m.visible = rad > 1e-4; return L; };
      const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a), x = v.x * c - v.z * s; v.z = v.x * s + v.z * c; v.x = x; return v; };
      const rotZ = (v, a) => { const c = Math.cos(a), s = Math.sin(a), x = v.x * c - v.y * s; v.y = v.x * s + v.y * c; v.x = x; return v; };
      const rotX = (v, a) => { const c = Math.cos(a), s = Math.sin(a), y = v.y * c - v.z * s; v.z = v.y * s + v.z * c; v.y = y; return v; };
      const pop = (t, k) => { const q = rank[k]; return bo(seg(t, .1 + q * stg, .5 + q * stg)) * (1 - eio(seg(t, END - 1.3 + (NN - q) * stg * .57, END - .95 + (NN - q) * stg * .57))); };
      let W = 1280, H = 680, SC = 1, OX = 0, OY = 0;
      const sp = v => { tmp2.copy(v).project(cam); return [((tmp2.x + 1) / 2 * W - OX) / SC, ((1 - tmp2.y) / 2 * H - OY) / SC]; };
      const LP = [new THREE.Vector3(-PX, GY, MOB ? 1.2 : 2.3), new THREE.Vector3(PX, GY, MOB ? 1.2 : 2.3)];
      const labels = () => LP.forEach((v, i) => { const [x, y] = sp(v); lab[i].style.left = x.toFixed(1) + 'px'; lab[i].style.top = (y + 14).toFixed(1) + 'px'; });
      const hud = (t, T0, TD) => {
        const done = t >= TD; clk.textContent = mmss(curRun * seg(t, T0, TD)); clk.style.color = done ? RED : '#0A0A0A';
        const nw = NARW && !clkE; sub.textContent = done ? (DX ? (nw ? 'DONE' : 'DONE · LIVE ON TRADEQUO') : 'DONE · SAME STRUCTURE, NEW HOME') : (DX && nw ? '' : curLab); sub.style.color = done ? RED : '#55585F';
        lab[1].style.color = done ? RED : '#0A0A0A'; if (key === 'drag') lab[1].textContent = done ? 'HERE' : 'DROP HERE';
      };
      const ripple = (t, TD) => RP.forEach((m, j) => { const q = seg(t - TD, j * .2, j * .2 + 1.3), on = q > 0 && q < 1; m.visible = on; if (on) { const s = (.5 + 2.6 * eo(q)) * rpS; m.scale.set(s, s, 1); m.material.opacity = .9 * Math.pow(1 - q, 1.4); } });
      const drawNet = (t) => {
        N.forEach((n, k) => { S[k] = pop(t, k); M[k].position.copy(Wp[k]); M[k].scale.setScalar(Math.max(1e-4, n.r * S[k])); M[k].visible = S[k] > 1e-3; });
        TB.forEach(e => { const s = Math.min(S[e.k], S[e.q]); dv.subVectors(Wp[e.k], Wp[e.q]); const L = dv.length(); placeTube(e.m, Wp[e.k], Wp[e.q], Math.max(1e-4, e.rad * Math.min(1.15, Math.max(.45, Math.sqrt(e.L0 / L))) * s)); if (s < 1e-3) e.m.visible = false; });
        const h = Wp[0].y - GY, bs = (4.6 + .5 * h) * S[0]; blob.position.set(Wp[0].x + .25, GY + .002, Wp[0].z + .2); blob.scale.set(Math.max(1e-4, bs), Math.max(1e-4, bs), 1); blob.material.opacity = clamp(1.25 - .16 * h) * S[0];
      };
      let V, TLB = null, YOU = null, wideT = true, ppu = 50, LGW = .5, LR = .014, TTOP = 7, TZF = 2, LY = 3.4, NARW = false, OXU = 0;

      if (JUMP) {
        // ── 38a Blink / 38b Flash: the move happens between two frames
        const BL = key === 'blink', TJ = BL ? 2.78 : 2.6, TD = BL ? 3.0 : TJ, fl = $('.fl'), lt = $('.lt'), lb = $('.lb');
        const posAt = (k, t, sd, o) => { const n = N[k]; if (n.d === 3) { const q = N[n.par]; o.set(n.p[0] - q.p[0], n.p[1] - q.p[1], n.p[2] - q.p[2]); rotY(o, n.w * t); o.x += q.p[0]; o.y += q.p[1]; o.z += q.p[2]; } else o.set(n.p[0], n.p[1], n.p[2]); o.y += .03 * Math.sin(1.5 * t + n.ph); rotY(o, .2 * t); o.x += sd * PX; o.y += GY - .2; return o; };
        const ghostMat = new THREE.MeshBasicMaterial({ color: 0xb4b8c0, transparent: true, opacity: 0, depthWrite: false });
        const stR = new THREE.MeshBasicMaterial({ color: 0xE7131B, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), stG = new THREE.MeshBasicMaterial({ color: 0x9da1a9, transparent: true, opacity: 0, depthWrite: false });
        const GP = N.map(() => new THREE.Vector3()), GM = N.map(() => { const m = new THREE.Mesh(SPH, ghostMat); m.visible = false; scene.add(m); return m; });
        const GT = TB.map(e => { const m = new THREE.Mesh(TUBE, ghostMat); m.visible = false; scene.add(m); return { k: e.k, q: e.q, m, rad: e.rad }; });
        const ST = N.map(n => { const m = new THREE.Mesh(TUBE, n.d === 0 ? stR : stG); m.visible = false; scene.add(m); return m; });
        const pull = n => .35 * (1 + .25 * n.d);
        V = {
          render: t => {
            cam.position.set(0, 6.4, 18.5); cam.lookAt(0, 1.75, 0); cam.updateMatrixWorld(); labels();
            const sd = t >= TJ ? 1 : -1, tau = t - TJ;
            N.forEach((n, k) => {
              const o = posAt(k, t, sd, Wp[k]);
              if (!BL) { if (tau < 0) o.x -= pull(n) * eio(seg(t, TJ - .55, TJ)); else { const tk = Math.max(0, tau - .025 * n.d); o.x += .75 * Math.exp(-5.5 * tk) * Math.cos(13 * tk); } }
              else if (tau > .25) { const tk = tau - .25; o.y += .09 * Math.exp(-5 * tk) * Math.sin(11 * tk); }
            });
            drawNet(t);
            const on = t >= TJ ? 1 : 0, go = on * (BL ? .5 * (1 - seg(t, 3.1, 4.4)) : .6 * (1 - seg(t, TJ, TJ + .8))), so = !BL ? on * .6 * (1 - seg(t, TJ, TJ + .3)) : 0;
            ghostMat.opacity = go; stR.opacity = stG.opacity = so;
            if (go > 0) { N.forEach((n, k) => { posAt(k, TJ, -1, GP[k]); if (!BL) GP[k].x -= pull(n); GM[k].position.copy(GP[k]); GM[k].scale.setScalar(n.r); GM[k].visible = true; }); GT.forEach(e => placeTube(e.m, GP[e.k], GP[e.q], e.rad)); }
            else { GM.forEach(m => m.visible = false); GT.forEach(e => e.m.visible = false); }
            ST.forEach((m, k) => { if (so <= 0) { m.visible = false; return; } placeTube(m, GP[k], Wp[k], Math.max(1e-4, N[k].r * .55 * S[k])); });
            fl.style.opacity = (!BL ? on * .5 * (1 - seg(t, TJ, TJ + .22)) : 0).toFixed(3);
            if (BL) { const c = eio(seg(t, 2.6, 2.75)) * (1 - eio(seg(t, 2.9, 3.12))); lt.style.transform = `translateY(${(-102 * (1 - c)).toFixed(1)}%)`; lb.style.transform = `translateY(${(102 * (1 - c)).toFixed(1)}%)`; }
            ripple(t, TD); hud(t, TJ - .001, TJ);
          }
        };
      } else if (DX) {
        // ── 39a Drop into TradeQuo: any network size, branded drop target
        const TA = 1.3, TB2 = 1.9, TGR = 2.25, TL = 2.4, TR = 4.0, TD = 4.2, CB = new THREE.Vector3(5.8, -1.2, 3.5);
        const zm = $('.zm'); zm.style.display = 'flex';
        lab[0].textContent = 'ANY BROKER'; lab[1].innerHTML = '<img src="' + RES('tqWordmark', 'assets/logos/tradequo-wordmark-dark.png') + '" alt="TradeQuo" style="height:17px;display:block">';
        const hx = 2.55, hz = 1.8, rr = .7, poly = [];
        [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sz, a0]) => { for (let i = 0; i <= 12; i++) { const a = (a0 + i * 7.5) * deg; poly.push([sx * (hx - rr) + rr * Math.cos(a), sz * (hz - rr) + rr * Math.sin(a)]); } });
        poly.push(poly[0]); const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
        const PL = cum[cum.length - 1], ND = Math.floor(PL / .34), dashMat = new THREE.MeshBasicMaterial({ color: 0x9a9ea6, toneMapped: false });
        const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(.18, .01, .045), dashMat, ND), dm = new THREE.Object3D();
        for (let i = 0, s = 0; i < ND; i++, s = i * PL / ND) { let j = 1; while (cum[j] < s) j++; const a = poly[j - 1], b = poly[j], f = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); dm.position.set(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f); dm.rotation.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0); dm.updateMatrix(); dash.setMatrixAt(i, dm.matrix); }
        dash.position.set(PX, GY + .005, 0); scene.add(dash);
        const sh = new THREE.Shape(); [[0, 0], [0, -1], [.23, -.78], [.4, -1.15], [.56, -1.08], [.39, -.72], [.72, -.72]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
        const cur = new THREE.Group(), cm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 5, curveSegments: 4 }), black);
        cm.position.z = -.16; cur.add(cm); scene.add(cur);
        const CFG = TREE ? [{ tree: 1, lab: 'WHOLE NETWORK · ALL LEVELS', run: 118 }] : [
          { N: genNet({ K: 1.3, ry: 2.25, n1: 3, r1: .95, y1: 1.5, n2: 0, cl: i => [5, 4, 3][i], cr: .27, rc: .055 }), lab: '3 SUB-IBS · 12 CLIENTS', run: 106 },
          { N: model(), lab: '8 SUB-IBS · 42 CLIENTS', run: 112 },
          { N: genNet({ K: 1.05, ry: 2.4, n1: 5, r1: 1.05, y1: 1.6, n2: 15, r2: 2.05, y2: 1.0, cl: (i, s) => s.k === 'l1' ? 4 : ((i - 5) % 3 === 2 ? 10 : 11), cr: .3, rc: .048 }), lab: '20 SUB-IBS · 180 CLIENTS', run: 118 }
        ];
        const KS = TREE ? [0, 70, 55, 42] : [0, 60, 48, 95], CS = KS.map(k => 2 * .3 * Math.sqrt(k)), dt = 1 / 240;
        const SEG = 12, c0 = new THREE.Vector3(), c1 = new THREE.Vector3(), c2 = new THREE.Vector3(), c3 = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3();
        const bez = (u, o) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return o.set(a * c0.x + b * c1.x + c * c2.x + d * c3.x, a * c0.y + b * c1.y + c * c2.y + d * c3.y, a * c0.z + b * c1.z + c * c2.z + d * c3.z); };
        const treeNet = () => {
          const u = 1 / 100, cx = 32.5, base = 1.9 + 525 * u;
          const T = [['', 0, 0, 57, 0, -1, 'you'], ['Northline', -219, 185, 41, 1, 0, 'root'], ['Meridian', 0, 185, 41, 1, 0, 'pearl'], ['Harbor FX', 219, 185, 41, 1, 0, 'pearl', 1],
            ['K. Ortiz', -287, 365, 34, 2, 1, 'pearl'], ['Bluefin', -160, 365, 34, 2, 1, 'pearl', 1], ['Atlas', -32, 365, 34, 2, 2, 'pearl', 1], ['S. Kumar', 96, 365, 34, 2, 2, 'pearl', 1], ['E. Varga', -287, 525, 29, 3, 4, 'pearl', 1]];
          const Nt = T.map(([name, x, y, r, d, par, k, tail], i) => ({ name, p: [(x + cx) * u, base - y * u, 0], r: r * u, d, par, k, tail, ph: hsh(i) * 6.28 }));
          const o = makeNet(Nt); o.TB.forEach(e => o.G.remove(e.m)); o.TB = []; o.stg = .07;
          o.CV = Nt.map((n, k) => k ? Array.from({ length: SEG }, () => { const m = new THREE.Mesh(TUBE, k === 1 ? lineR : lineG); o.G.add(m); return m; }) : null);
          o.TLm = Nt.map(n => n.tail ? [0, 1, 2].map(() => { const m = new THREE.Mesh(TUBE, lineG); o.G.add(m); return m; }) : null);
          o.dot = [new THREE.Mesh(SPH, dotW), new THREE.Mesh(SPH, MAT.root)]; o.G.add(o.dot[0], o.dot[1]);
          return o;
        };
        const nets = CFG.map(c => {
          const o = c.tree ? treeNet() : makeNet(c.N); o.G.visible = false; o.lab = c.lab; o.run = c.run;
          o.H0 = o.N.map(n => new THREE.Vector3(n.p[0] - PX, n.p[1] + GY - .2, n.p[2])); o.REST = o.N.map((n, k) => n.par < 0 ? null : o.H0[k].clone().sub(o.H0[n.par]));
          o.P = o.N.map(() => new THREE.Vector3()); o.Vv = o.N.map(() => new THREE.Vector3()); o.simT = -1;
          o.ext = Math.max(...o.N.map(n => Math.hypot(n.p[0], n.p[2]) + n.r)); o.top = Math.max(...o.N.map(n => n.p[1] + n.r)) + GY - .2; o.zs = Math.max(.95, o.ext / (c.tree ? 2.3 : 2.33));
          o.A = new THREE.Vector3(-PX - o.ext - .17, o.top + .6, 0); o.B = new THREE.Vector3(-PX + o.ext + .37, GY - .1, 1.6 * o.zs); return o;
        });
        let nt = null;
        if (TREE) {
          TTOP = nets[0].top + .3; TZF = 1.8 * nets[0].zs * .55 + .5;
          const lw = document.createElement('div'); lw.className = 'ab'; lw.style.cssText = 'left:0;top:0;width:0;height:0'; stage.prepend(lw);
          YOU = document.createElement('span'); YOU.className = 'ab'; YOU.style.cssText = "left:0;top:0;font-family:'Syncopate',sans-serif;font-weight:700;color:#fff;line-height:1;white-space:nowrap"; YOU.textContent = 'YOU'; lw.appendChild(YOU);
          TLB = nets[0].N.map((n, k) => { if (!k) return null; const el = document.createElement('div'); el.className = 'ab'; el._d = n.d; el.style.cssText = "left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:1px;white-space:nowrap;line-height:1.15;font-family:Inter,sans-serif"; el.innerHTML = '<span style="font-weight:700;color:#111114">' + n.name + '</span><span style="font-weight:500;color:' + (k === 1 ? RED : '#8A8D94') + '">Sub-IB · L' + n.d + '</span>'; lw.appendChild(el); return el; });
        }
        const treeDraw = t => {
          const P = nt.P, px = 1 / ppu, grab = 1 + .06 * eo(seg(t, TGR, TL)) * (1 - eo(seg(t, TR, TD)));
          const rad = k => N[k].r * Math.max(0, S[k]) * (k ? 1 : grab), labd = k => wideT || N[k].d === 1;
          M[0].scale.setScalar(Math.max(1e-4, rad(0)));
          const anc = (k, o) => o.set(P[k].x, P[k].y - rad(k) - (k === 0 ? 0 : labd(k) ? LGW : 2 * px), P[k].z);
          for (let k = 1; k < NN; k++) {
            const sg = nt.CV[k], a = Math.min(S[k], S[N[k].par]);
            if (a < .02) { sg.forEach(m => m.visible = false); if (k === 1) nt.dot.forEach(m => m.visible = false); continue; }
            anc(N[k].par, c0); c3.set(P[k].x, P[k].y + rad(k), P[k].z); const h = c0.y - c3.y;
            c1.set(c0.x, c0.y - h * .6, c0.z); c2.set(c3.x, c3.y + h * .6, c3.z);
            pa.copy(c0); for (let i = 1; i <= SEG; i++) { bez(i / SEG, pb); placeTube(sg[i - 1], pa, pb, LR * (k === 1 ? 1.35 : 1) * Math.min(1, a)); pa.copy(pb); }
            if (k === 1) { bez(.5, pb); const [d0, d1] = nt.dot; d0.visible = d1.visible = true; d0.position.copy(pb); d0.scale.setScalar(Math.max(1e-4, 6 * px * a)); d1.position.set(pb.x, pb.y + px, pb.z + 3 * px); d1.scale.setScalar(Math.max(1e-4, 4.4 * px * a)); }
          }
          N.forEach((n, k) => { const tl = nt.TLm[k]; if (!tl) return; anc(k, pa); pa.y -= 3 * px; tl.forEach((m, i) => { const y0 = pa.y - i * 11 * px; placeTube(m, tmp.set(pa.x, y0, pa.z), c0.set(pa.x, y0 - 5.5 * px, pa.z), LR * Math.min(1, S[k])); if (S[k] < .02) m.visible = false; }); });
          TLB.forEach((el, k) => { if (!el) return; const [x, y] = sp(tmp.set(P[k].x, P[k].y - rad(k), P[k].z)); el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y + 3).toFixed(1) + 'px) translateX(-50%)'; el.style.opacity = clamp(S[k]).toFixed(3); });
          const [yx, yy] = sp(P[0]); YOU.style.transform = 'translate(' + yx.toFixed(1) + 'px,' + yy.toFixed(1) + 'px) translate(-50%,-50%)'; YOU.style.fontSize = Math.max(Math.min(10, .9 * rad(0) * ppu), .46 * rad(0) * ppu).toFixed(1) + 'px'; YOU.style.opacity = clamp(S[0]).toFixed(3);
          const lift = clamp((P[0].y - nt.H0[0].y) / 1.1); blob.position.set(P[0].x, GY + .002, .25); blob.scale.set(Math.max(1e-4, 5.6 * S[0]), Math.max(1e-4, 3.4 * S[0]), 1); blob.material.opacity = .6 * clamp(S[0]) * (1 - .45 * lift);
        };
        const boxT = () => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; N.forEach((n, k) => { if (S[k] < .5) return; const [x, y] = sp(nt.P[k]), rp = n.r * ppu * S[k], el = TLB[k], on = el && el.style.display !== 'none', hw = Math.max(rp, on ? el.offsetWidth / 2 : 0), lh = on ? el.offsetHeight + 3 : 0; x0 = Math.min(x0, x - hw); x1 = Math.max(x1, x + hw); y0 = Math.min(y0, y - rp); y1 = Math.max(y1, y + rp + lh); }); return [x0 - 10, y0 - 10, x1 + 10, y1 + 10]; };
        const rootAt = (t, o) => { const h = nt.H0[0], p = se(seg(t, TL, TR)); o.set(h.x + 2 * PX * p, h.y + .03 * Math.sin(1.6 * t) + (TREE ? .15 : .5) * eo(seg(t, TGR, TL + .1)) * (1 - eio(seg(t, TR - .1, TD))) + (TREE ? .1 : .9) * Math.sin(Math.PI * p), h.z); };
        const restAt = (k, t, o) => { const n = N[k]; o.copy(nt.REST[k]); if (TREE) { o.y += .02 * Math.sin(1.4 * t + n.ph); return rotY(o, .1 * Math.sin(.7 * t)); } if (n.d === 3) rotY(o, n.w * t); return rotY(o, .2 * t); };
        const sim = t => {
          const P = nt.P, Vv = nt.Vv;
          if (t < nt.simT || nt.simT < 0) { rootAt(0, P[0]); for (let k = 1; k < NN; k++) { P[k].copy(P[N[k].par]).add(restAt(k, 0, tmp)); Vv[k].set(0, 0, 0); } nt.simT = 0; }
          let n = 0;
          while (nt.simT + dt <= t && n++ < 4000) {
            nt.simT += dt; rootAt(nt.simT, P[0]);
            for (let k = 1; k < NN; k++) { const d = N[k].d; restAt(k, nt.simT, tmp).add(P[N[k].par]).sub(P[k]); Vv[k].addScaledVector(tmp, KS[d] * dt).multiplyScalar(1 - CS[d] * dt); P[k].addScaledVector(Vv[k], dt); }
          }
        };
        const box = () => { if (TREE) return boxT(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; N.forEach((n, k) => { if (S[k] < .5) return; const [x, y] = sp(nt.P[k]), rp = 10 + (n.d === 0 ? 14 : 4); x0 = Math.min(x0, x - rp); x1 = Math.max(x1, x + rp); y0 = Math.min(y0, y - rp); y1 = Math.max(y1, y + rp); }); return [x0 - 8, y0 - 8, x1 + 8, y1 + 8]; };
        const curW = new THREE.Vector3();
        V = {
          render: (t, ci) => {
            const o = nets[ci || 0];
            if (o !== nt) {
              nets.forEach(x => x.G.visible = x === o); nt = o; use(o); curLab = o.lab; curRun = o.run; chip.textContent = o.lab; rpS = o.zs;
              const zz = TREE ? .55 : 1; dash.scale.set(o.zs, 1, o.zs * zz); LP[0].z = LP[1].z = 1.8 * o.zs * zz + .5;
            }
            const P = nt.P, A = nt.A, B = nt.B;
            const cp = se(seg(t, TL, TR + .4)) * (1 - eio(seg(t, END - 1.4, END - .2)));
            if (TREE) { cam.position.set(OXU - .5 + 1.0 * cp, 8.5, 17.5); cam.lookAt(OXU - .3 + .6 * cp, LY, 0); } else { cam.position.set(OXU - .5 + 1.0 * cp, 6.4, 18); cam.lookAt(OXU - .3 + .6 * cp, 1.75, 0); } cam.updateMatrixWorld(); labels();
            sim(t); N.forEach((n, k) => Wp[k].copy(P[k])); drawNet(t); if (TREE) treeDraw(t);
            if (t < TA) curW.lerpVectors(CB, A, eio(seg(t, .6, TA)));
            else if (t < TB2) curW.lerpVectors(A, B, eio(seg(t, TA + .05, TB2 - .05)));
            else if (t < TGR) curW.lerpVectors(B, P[0], eio(seg(t, TB2, TGR)));
            else if (t < TD + .35) curW.copy(P[0]);
            else curW.lerpVectors(P[0], tmp.set(PX + 3.6, 5.4, 1), eio(seg(t, TD + .35, TD + 1.2)));
            cur.position.copy(cam.position).addScaledVector(tmp.copy(curW).sub(cam.position), .76);
            cur.quaternion.copy(cam.quaternion); cur.rotateY(-.5); cur.rotateX(.18);
            const press = (t > TA && t < TB2) || (t > TGR && t < TD) ? 1 : 0, cs = .5 * (1 - .1 * press * eo(seg(t, TGR - .05, TGR + .1)) + .06 * Math.sin(Math.PI * seg(t, TD, TD + .3)));
            const cv = seg(t, .55, .75) * (1 - seg(t, TD + .9, TD + 1.2)); cur.scale.setScalar(Math.max(1e-4, cs * cv)); cur.visible = cv > 1e-3;
            let rect = null, mo = 0;
            if (t >= TA && t < TB2) { const a = sp(A), c = sp(curW); rect = [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])]; mo = 1; }
            else if (t >= TB2) { const bb = box(), a = sp(A), b = sp(B), q = eo(seg(t, TB2, TB2 + .3)); rect = [0, 1, 2, 3].map(i => [a[0], a[1], b[0], b[1]][i] * (1 - q) + bb[i] * q); mo = 1 - seg(t, TD + .5, TD + .9); }
            if (rect) { mq.style.left = rect[0].toFixed(1) + 'px'; mq.style.top = rect[1].toFixed(1) + 'px'; mq.style.width = (rect[2] - rect[0]).toFixed(1) + 'px'; mq.style.height = (rect[3] - rect[1]).toFixed(1) + 'px'; }
            if (rect) { const x0 = Math.max(4, rect[0]), x1 = Math.min(W - 6, rect[2]), cw = chip.offsetWidth; mq.style.left = x0.toFixed(1) + 'px'; mq.style.width = Math.max(0, x1 - x0).toFixed(1) + 'px'; chip.style.left = Math.max(4 - x0, Math.min(-1.5, W - 4 - cw - x0)).toFixed(1) + 'px'; }
            if (NARW) mo = Math.min(mo, 1 - seg(t, TL, TL + .3));
            mq.style.opacity = mo.toFixed(3); chip.style.opacity = seg(t, TB2, TB2 + .25).toFixed(3);
            dashMat.color.set(t >= TR - .35 ? 0xE7131B : 0x9a9ea6);
            const [zx, zy] = sp(tmp.set(PX, GY, .15)); zm.style.left = zx.toFixed(1) + 'px'; zm.style.top = zy.toFixed(1) + 'px';
            zm.style.opacity = (seg(t, .3, .8) * (1 - seg(t, TL + .5, TR - .5))).toFixed(3);
            lab[1].style.opacity = (t >= TD ? 1 : .5).toFixed(2);
            ripple(t, TD); hud(t, .6, TD);
          }
        };
      } else if (!MOB) {
        // ── 37a Drag & drop: select the network, grab it by you, drop it in two minutes
        const TA = 1.35, TB2 = 2.0, TGR = 2.4, TL = 2.55, TR = 4.25, TD = 4.45, CB = new THREE.Vector3(5.8, -1.2, 3.5);
        const hx = 2.55, hz = 1.8, rr = .7, poly = [];
        [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sz, a0]) => { for (let i = 0; i <= 12; i++) { const a = (a0 + i * 7.5) * deg; poly.push([sx * (hx - rr) + rr * Math.cos(a), sz * (hz - rr) + rr * Math.sin(a)]); } });
        poly.push(poly[0]); const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
        const PL = cum[cum.length - 1], ND = Math.floor(PL / .34), dashMat = new THREE.MeshBasicMaterial({ color: 0x9a9ea6, toneMapped: false });
        const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(.18, .01, .045), dashMat, ND), dm = new THREE.Object3D();
        for (let i = 0, s = 0; i < ND; i++, s = i * PL / ND) { let j = 1; while (cum[j] < s) j++; const a = poly[j - 1], b = poly[j], f = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); dm.position.set(PX + a[0] + (b[0] - a[0]) * f, GY + .005, a[1] + (b[1] - a[1]) * f); dm.rotation.set(0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0); dm.updateMatrix(); dash.setMatrixAt(i, dm.matrix); }
        scene.add(dash);
        const sh = new THREE.Shape(); [[0, 0], [0, -1], [.23, -.78], [.4, -1.15], [.56, -1.08], [.39, -.72], [.72, -.72]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
        const cur = new THREE.Group(), cm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: true, bevelThickness: .045, bevelSize: .04, bevelSegments: 5, curveSegments: 4 }), black);
        cm.position.z = -.16; cur.add(cm); scene.add(cur);
        const H0 = N.map(n => new THREE.Vector3(n.p[0] - PX, n.p[1] + GY - .2, n.p[2])), REST = N.map((n, k) => n.par < 0 ? null : H0[k].clone().sub(H0[n.par]));
        const KS = [0, 60, 48, 95], CS = KS.map(k => 2 * .3 * Math.sqrt(k)), P = N.map(() => new THREE.Vector3()), Vv = N.map(() => new THREE.Vector3());
        const A = new THREE.Vector3(-PX - 2.5, 3.55 + GY, 0), B = new THREE.Vector3(-PX + 2.7, GY - .1, 1.6), dt = 1 / 240;
        let simT = -1;
        const rootAt = (t, o) => { const p = se(seg(t, TL, TR)); o.set(H0[0].x + 2 * PX * p, H0[0].y + .03 * Math.sin(1.6 * t) + .5 * eo(seg(t, TGR, TL + .1)) * (1 - eio(seg(t, TR - .1, TD))) + .9 * Math.sin(Math.PI * p), H0[0].z); };
        const restAt = (k, t, o) => { const n = N[k]; o.copy(REST[k]); if (n.d === 3) rotY(o, n.w * t); return rotY(o, .2 * t); };
        const reset = () => { rootAt(0, P[0]); for (let k = 1; k < NN; k++) { P[k].copy(P[N[k].par]).add(restAt(k, 0, tmp)); Vv[k].set(0, 0, 0); } simT = 0; };
        const sim = t => {
          if (t < simT || simT < 0) reset();
          let n = 0;
          while (simT + dt <= t && n++ < 4000) {
            simT += dt; rootAt(simT, P[0]);
            for (let k = 1; k < NN; k++) { const d = N[k].d; restAt(k, simT, tmp).add(P[N[k].par]).sub(P[k]); Vv[k].addScaledVector(tmp, KS[d] * dt).multiplyScalar(1 - CS[d] * dt); P[k].addScaledVector(Vv[k], dt); }
          }
        };
        const box = () => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; N.forEach((n, k) => { if (S[k] < .5) return; const [x, y] = sp(P[k]), rp = 10 + (n.d === 0 ? 14 : 4); x0 = Math.min(x0, x - rp); x1 = Math.max(x1, x + rp); y0 = Math.min(y0, y - rp); y1 = Math.max(y1, y + rp); }); return [x0 - 8, y0 - 8, x1 + 8, y1 + 8]; };
        const curW = new THREE.Vector3();
        V = {
          render: t => {
            const cp = se(seg(t, TL, TR + .4)) * (1 - eio(seg(t, END - 1.4, END - .2)));
            cam.position.set(-.5 + 1.0 * cp, 6.4, 18); cam.lookAt(-.3 + .6 * cp, 1.75, 0); cam.updateMatrixWorld(); labels();
            sim(t); N.forEach((n, k) => Wp[k].copy(P[k])); drawNet(t);
            // cursor path
            if (t < TA) curW.lerpVectors(CB, A, eio(seg(t, .6, TA)));
            else if (t < TB2) curW.lerpVectors(A, B, eio(seg(t, TA + .05, TB2 - .05)));
            else if (t < TGR) curW.lerpVectors(B, P[0], eio(seg(t, TB2, TGR)));
            else if (t < TD + .35) curW.copy(P[0]);
            else curW.lerpVectors(P[0], tmp.set(PX + 3.6, 5.4, 1), eio(seg(t, TD + .35, TD + 1.2)));
            const f = .76; cur.position.copy(cam.position).addScaledVector(tmp.copy(curW).sub(cam.position), f);
            cur.quaternion.copy(cam.quaternion); cur.rotateY(-.5); cur.rotateX(.18);
            const press = (t > TA && t < TB2) || (t > TGR && t < TD) ? 1 : 0, cs = .5 * (1 - .1 * press * eo(seg(t, TGR - .05, TGR + .1)) + .06 * Math.sin(Math.PI * seg(t, TD, TD + .3)));
            const cv = seg(t, .55, .75) * (1 - seg(t, TD + .9, TD + 1.2)); cur.scale.setScalar(Math.max(1e-4, cs * cv)); cur.visible = cv > 1e-3;
            // marquee
            let rect = null, mo = 0;
            if (t >= TA && t < TB2) { const a = sp(A), c = sp(curW); rect = [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])]; mo = 1; }
            else if (t >= TB2) { const bb = box(), a = sp(A), b = sp(B), q = eo(seg(t, TB2, TB2 + .3)); rect = [0, 1, 2, 3].map(i => [a[0], a[1], b[0], b[1]][i] * (1 - q) + bb[i] * q); mo = 1 - seg(t, TD + .5, TD + .9); }
            if (rect) { mq.style.left = rect[0].toFixed(1) + 'px'; mq.style.top = rect[1].toFixed(1) + 'px'; mq.style.width = (rect[2] - rect[0]).toFixed(1) + 'px'; mq.style.height = (rect[3] - rect[1]).toFixed(1) + 'px'; }
            mq.style.opacity = mo.toFixed(3); chip.style.opacity = seg(t, TB2, TB2 + .25).toFixed(3);
            const done = t >= TD; dashMat.color.set(done ? 0xE7131B : 0x9a9ea6);
            ripple(t, TD); hud(t, .6, TD);
          }
        };
      } else {
        // ── 37b Mobile: the network hangs like a kinetic sculpture and rides a rail across
        const RAILY = 4.75, WIRE = 1.0, TT0 = 1.2, TT1 = 3.9, TTD = TT1 - TT0, TD = TT1, LW = 2.0;
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 9.2, 24), chrome); rail.rotation.z = Math.PI / 2; rail.position.y = RAILY; rail.castShadow = true; scene.add(rail);
        [-4.6, 4.6].forEach(x => { const c = new THREE.Mesh(SPH, chrome); c.scale.setScalar(.075); c.position.set(x, RAILY, 0); scene.add(c); });
        const stopR = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: .12, emissive: 0xE7131B, emissiveIntensity: 0 });
        [[-PX, satin], [PX, stopR]].forEach(([x, m]) => { const s = new THREE.Mesh(new THREE.TorusGeometry(.085, .022, 12, 48), m); s.rotation.y = Math.PI / 2; s.position.set(x, RAILY, 0); scene.add(s); });
        const trolley = new THREE.Group(), tb = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .42, 32), chrome); tb.rotation.z = Math.PI / 2; trolley.add(tb);
        const hook = new THREE.Mesh(SPH, satin); hook.scale.setScalar(.05); hook.position.y = -.12; trolley.add(hook); trolley.children.forEach(c => c.castShadow = true); scene.add(trolley);
        const wire = new THREE.Mesh(TUBE, chrome); wire.castShadow = true; scene.add(wire);
        const xT = t => -PX + 2 * PX * se(seg(t, TT0, TT1));
        const aT = t => (t < TT0 || t > TT1) ? 0 : PX * Math.PI * Math.PI / (TTD * TTD) * Math.cos(Math.PI * (t - TT0) / TTD);
        const KB = [10, 14, 18], CB = 1.1, GB = .22, BI = { 1: 0, 4: 1, 6: 2 }, dt = 1 / 240;
        let simT = -1, ph = 0, pv = 0; const ps = [0, 0, 0], pw = [0, 0, 0];
        const sim = t => {
          if (t < simT || simT < 0) { simT = 0; ph = pv = 0; ps.fill(0); pw.fill(0); }
          let n = 0;
          while (simT + dt <= t && n++ < 4000) {
            simT += dt; const a = aT(simT) * .85, pa = -(9.8 / LW) * Math.sin(ph) - .75 * pv - (a / LW) * Math.cos(ph); pv += pa * dt; ph += pv * dt;
            for (let i = 0; i < 3; i++) { const q = -KB[i] * ps[i] - CB * pw[i] - GB * (pa + a); pw[i] += q * dt; ps[i] += pw[i] * dt; }
          }
        };
        const r0 = new THREE.Vector3(...N[0].p), piv = new THREE.Vector3();
        V = {
          render: t => {
            const cp = se(seg(t, TT0, TT1 + .3)) * (1 - eio(seg(t, END - 1.4, END - .2)));
            cam.position.set(-.5 + 1.0 * cp, 5.9, 18.5); cam.lookAt(-.3 + .6 * cp, 3.2, 0); cam.updateMatrixWorld(); labels();
            sim(t); const x = xT(t), th = .22 * t + .9 * se(seg(t, TT0, TT1 + .6));
            piv.set(x, RAILY, 0); trolley.position.set(x, RAILY, 0);
            N.forEach((n, k) => {
              const o = Wp[k];
              if (n.d === 3) { const q = N[n.par]; o.set(n.p[0] - q.p[0], n.p[1] - q.p[1], n.p[2] - q.p[2]); rotY(o, n.w * t); o.x += q.p[0] - r0.x; o.y += q.p[1] - r0.y; o.z += q.p[2] - r0.z; }
              else o.set(n.p[0] - r0.x, n.p[1] - r0.y, n.p[2] - r0.z);
              o.y += .03 * Math.sin(1.4 * t + n.ph);
              if (n.br >= 0) { const b = ps[BI[n.br]]; rotZ(o, b); rotX(o, .45 * b); }
              rotY(o, th); o.y -= WIRE + N[0].r; rotZ(o, ph); o.add(piv);
            });
            drawNet(t);
            placeTube(wire, tmp.set(x, RAILY - .12, 0), Wp[0], Math.max(1e-4, .012 * S[0]));
            stopR.emissiveIntensity = t >= TD ? (.8 + 2.6 * (1 - seg(t, TD, TD + .9))) * (1 - seg(t, END - 1.2, END - .5)) : 0;
            RP.forEach(m => m.position.x = PX); ripple(t, TD); hud(t, TT0 - .2, TD);
          }
        };
      }

      const fit = () => {
        W = this.clientWidth; H = this.clientHeight; if (!W || !H) return;
        r.setSize(W, H, false); cam.aspect = W / H;
        if (DX) {
          NARW = W < 600; const HW = NARW || clkE ? 0 : Math.min(300, W * .22), KX = 1 - HW / W;
          let th;
          if (TREE) {
            const projY = (x, y, z) => { tmp2.set(x, y, z).project(cam); return (1 - tmp2.y) / 2 * H; };
            th = Math.max(.1, (PX + 3.45) / (18.3 * cam.aspect * KX));
            for (let i = 0; i < 150; i++, th += .004) {
              cam.fov = 2 * Math.atan(th) / deg; cam.updateProjectionMatrix();
              const pp = H / (2 * th * 18.3); let yt = 0, yb = 0;
              for (let it = 0; it < 8; it++) {
                cam.position.set(0, 8.5, 17.5); cam.lookAt(0, LY, 0); cam.updateMatrixWorld();
                yt = projY(0, TTOP, 0) - 40; yb = projY(PX, GY, TZF) + 36;
                LY -= (yt - (H - yb)) / 2 / pp;
              }
              if (yt >= 2 && yb <= H - 2) break;
            }
          } else th = Math.max(3.55 / 18.6, (PX + 3.4) / (18.6 * cam.aspect * KX));
          cam.fov = 2 * Math.atan(th) / deg;
          OXU = -(HW / 2) / (H / (2 * th * (TREE ? Math.hypot(8.5 - LY, 17.5) : 18.6)));
          if (TREE) {
            ppu = H / (2 * th * Math.hypot(8.5 - LY, 17.5)); wideT = ppu >= 46; LGW = (wideT ? 30 : 16) / ppu; LR = Math.max(.012, .75 / ppu);
            TLB && TLB.forEach(el => { if (!el) return; el.style.display = wideT || el._d === 1 ? 'flex' : 'none'; el.firstChild.style.fontSize = (wideT ? 11.5 : 9) + 'px'; el.lastChild.style.fontSize = '9.5px'; el.lastChild.style.display = wideT ? 'block' : 'none'; });
          }
          chip.style.display = NARW ? 'none' : '';
          SC = 1; OX = OY = 0; stage.style.width = W + 'px'; stage.style.height = H + 'px'; stage.style.transform = 'none';
          if (!clkE) clk.style.fontSize = Math.max(34, Math.min(84, W * .062)).toFixed(1) + 'px';
          const hw = $('.hudw'); if (NARW) { hw.style.left = hw.style.bottom = 'auto'; hw.style.alignItems = 'flex-end'; hw.style.right = Math.max(12, W * .035).toFixed(1) + 'px'; hw.style.top = Math.max(4, Math.min(24, H * .04)).toFixed(1) + 'px'; } else { hw.style.right = hw.style.top = 'auto'; hw.style.alignItems = 'flex-start'; hw.style.left = Math.max(24, Math.min(48, W * .035)).toFixed(1) + 'px'; hw.style.bottom = Math.max(12, Math.min(28, H * .05)).toFixed(1) + 'px'; }
          $('.zm img').style.height = Math.max(22, Math.min(44, W * .032)).toFixed(1) + 'px';
        } else {
          SC = Math.min(W / 1280, H / 680); OX = (W - 1280 * SC) / 2; OY = (H - 680 * SC) / 2;
          stage.style.transform = `translate(${OX.toFixed(1)}px,${OY.toFixed(1)}px) scale(${SC.toFixed(5)})`;
        }
        cam.updateProjectionMatrix();
      };
      this._ro = new ResizeObserver(fit); this._ro.observe(this); fit();
      const LS = 'network-move-3d:' + key;
      let t = REDUCE ? END - 1.6 : 0;   /* reduce motion: the network landed on TradeQuo, the clock done (before the loop's fade) */
      const RV = () => V.render(t % END, Math.floor(t / END) % CYC);
      let last = performance.now(), saved = 0;
      this._seek = v => { t = v; RV(); r.render(scene, cam); };
      const loop = now => {
        if (!this._run || !this._live) return;
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (this._vis !== false) { t += dt; if (t >= END * CYC) t -= END * CYC; RV(); r.render(scene, cam); }
        this._raf = requestAnimationFrame(loop);
      };
      this._kick = () => { last = performance.now(); cancelAnimationFrame(this._raf); this._raf = requestAnimationFrame(loop); };
      RV(); r.render(scene, cam); if (!REDUCE) this._kick();
    }
  }
  customElements.define('net-move', NetworkMove3D);
})();

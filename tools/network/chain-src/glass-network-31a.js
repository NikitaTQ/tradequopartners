(function () {
  if (customElements.get('glass-network')) return;
  const A = './assets/';
  const sat = v => Math.max(0, Math.min(1, v));
  const eo = t => 1 - Math.pow(1 - t, 3), eio = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const f1 = n => (+n).toFixed(1);
  const P = {
    c0: { name: 'Pablo', img: 'm-avatar-pablo.webp' },
    c1: { name: 'Catalyst', img: 'm-avatar-catalyst.webp' },
    c2: { name: 'Milionario', img: 'm-avatar-milionario.webp' },
    you: { bal: 12480.2, today: 184.6 }
  };
  const BARS = [30, 42, 38, 55, 48, 60, 52, 66, 58, 70, 64, 74, 68, 40];
  const PR = {
    l2: { name: 'Crypto Kingdom', img: 'm-avatar-kingdom.webp', role: 'Sub-IB · L2', bal: 86.4, amt: 2.4 },
    l1: { name: 'Dominguero', img: 'm-avatar-dominguero.webp', role: 'Sub-IB · L1', bal: 142.1, amt: 1.6 },
    own: { name: 'Sam P.', ini: 'SP', role: 'Your client' }
  };
  const SPP = [22, 25, 23, 27, 26, 30, 28, 31, 29, 33, 40].map((v, i) => (i * 10) + ' ' + (40 - (v - 20) * 1.7).toFixed(1)).join(' L');
  const SPARK = `<svg class="ch" viewBox="0 0 100 44" preserveAspectRatio="none"><path d="M${SPP} L100 44 L0 44Z" fill="#E7131B" fill-opacity=".24"/><path d="M${SPP}" fill="none" stroke="#FF3B46" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const COURIER = '<g class="dot" style="display:none"><circle r="28" fill="#FF2A36" fill-opacity=".22"/><circle r="18.5" fill="#FFFFFF"/><circle r="16.6" fill="#E7131B"/><clipPath id="cav"><circle r="14.6"/></clipPath><circle r="14.6" fill="#3A3C42"/><image class="dim" x="-14.6" y="-14.6" width="29.2" height="29.2" clip-path="url(#cav)" preserveAspectRatio="xMidYMid slice"/><text class="dtx" y="4.4" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="12.5" fill="#FFFFFF"></text><g transform="translate(14,13)"><circle r="7.6" fill="#FFFFFF"/><text y="3.7" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10.5" fill="#E7131B">$</text></g></g>';
  const WALL = {
    ti: 'radial-gradient(120% 70% at 30% 18%, #3B3F47 0%, #121418 72%)',
    blk: 'radial-gradient(120% 70% at 72% 14%, #2D3037 0%, #0D0E11 72%)',
    sil: 'radial-gradient(120% 70% at 50% 10%, #454952 0%, #15171B 72%)',
    tab: 'radial-gradient(90% 100% at 28% 16%, #3B3E46 0%, #101114 72%)',
    l1: 'radial-gradient(120% 70% at 50% 14%, #4A2B34 0%, #120B0E 76%)',
    you: 'radial-gradient(130% 58% at 50% 104%, #7E0A13 0%, #1C0508 62%, #0B0B0D 100%)',
    app: 'radial-gradient(130% 40% at 50% 108%, #5A0910 0%, #141518 62%, #0B0B0D 100%)',
    appL: 'linear-gradient(180deg,#FFFFFF 0%,#F2F2F4 100%)'
  };
  const NOTE = {
    c: { t: 'Order filled', b: 'Buy <b>EURUSD</b> · 1.00 lot' },
    l2: n => ({ t: 'Commission', b: `<b>+$2.40</b> · from client ${n}` }),
    l1: n => ({ t: 'Sub-IB commission', b: `<b>+$1.60</b> · ${n} via Crypto Kingdom` }),
    you: n => ({ t: 'Sub-IB commission · Level 2', b: `<b>+$1.20</b> · ${n} via Crypto Kingdom` }),
    own: { t: 'Order filled', b: 'Buy <b>XAUUSD</b> · 0.50 lot' },
    youDir: { t: 'Client commission', b: '<b>+$6.00</b> · Sam P., your direct client' }
  };
  const OLD = [{ t: 'Sub-IB commission', b: '<b>+$3.20</b> · Alex R. via Dominguero', tm: '11m ago' }];
  const ROWS0 = [
    { img: 'm-avatar-dominguero.webp', n: 'Dominguero', r: 'Your partner', a: 3.2 },
    { img: 'm-avatar-milionario.webp', n: 'Milionario', r: 'via Crypto Kingdom', a: 0.9 },
    { ini: 'AR', n: 'Alex R.', r: 'via Dominguero', a: 1.6 }
  ];

  const ph = (cx, cy, w, o) => Object.assign({ k: 'ph', cx, cy, w, r: 0, fin: 'f-blk', wall: WALL.blk }, o || {});
  const pf = (cx, cy, w, o) => Object.assign({ k: 'pf', cx, cy, w, h: w, r: 0, fin: 'f-sil' }, o || {});
  const sd = (ax, ay, bx, by) => { const dx = (bx - ax) * 0.5; return `M${f1(ax)} ${f1(ay)} C${f1(ax + dx)} ${f1(ay)} ${f1(bx - dx)} ${f1(by)} ${f1(bx)} ${f1(by)}`; };
  const cb = (ax, ay, c1x, c1y, c2x, c2y, bx, by) => `M${f1(ax)} ${f1(ay)} C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(bx)} ${f1(by)}`;
  const INK = {
    w: { ink: '#FFFFFF', sub: '#E4E6EA', vc: '#FFFFFF' },
    d2: { ink: '#0E0E10', sub: '#4A4D55', vc: '#E7131B' },
    d1: { ink: '#0E0E10', sub: '#4A4D55', vc: '#B80E15' },
    y: { ink: '#FFFFFF', sub: '#FFE3E5', vc: '#FFFFFF' }
  };
  const lab = (id, x, y, ink, o) => Object.assign({ id, x, y }, INK[ink], o);
  const TXT = {
    l2: { k: 'SUB-IB · LEVEL 2', n: 'Crypto Kingdom', s: 'invited by Dominguero', v: '+$2.40' },
    l1: { k: 'SUB-IB · LEVEL 1', n: 'Dominguero', s: 'invited by you', v: '+$1.60' },
    you: { k: 'YOU · IB', s: 'earn on every level below', v: '+$1.20', big: 1 },
    own: { k: 'YOUR CLIENT', n: 'Sam P.', s: 'direct' }
  };

  const GA = [[0, '#26282D'], [6, '#3E4147'], [12, '#5C6068'], [17.5, '#787D85'], [21.5, '#A4A8AF'], [23.5, '#E6E8EB'], [25.5, '#FFFFFF'], [41, '#FFFFFF'], [43.5, '#FCF3F5'], [46, '#F6E2E7'], [50, '#EFCCD5'], [53.5, '#E7AEBC'], [57, '#DD7F95'], [60, '#C9203A'], [63, '#C40F22'], [72, '#D3111D'], [79, '#E7131B'], [84, '#C40F22'], [87, '#5C6068'], [92, '#4A4D54'], [100, '#3E4147']];
  const GC = [[0, '#26282D'], [8, '#3E4147'], [14, '#5C6068'], [19, '#787D85'], [23, '#A4A8AF'], [25, '#E6E8EB'], [27, '#FFFFFF'], [44, '#FFFFFF'], [46, '#FCF3F5'], [48.5, '#F6E2E7'], [52, '#EFCCD5'], [55.5, '#E7AEBC'], [58.5, '#DD7F95'], [61.5, '#C9203A'], [64.5, '#C40F22'], [74, '#D3111D'], [82, '#E7131B'], [86, '#C40F22'], [88.5, '#5C6068'], [94, '#4A4D54'], [100, '#3E4147']];
  const GE = [[0, '#26282D'], [5, '#3E4147'], [9.5, '#5C6068'], [13.5, '#787D85'], [16, '#A4A8AF'], [17.5, '#E6E8EB'], [18.8, '#FFFFFF'], [30, '#FFFFFF'], [32, '#FCF3F5'], [35, '#F6E2E7'], [40, '#EFCCD5'], [45, '#E7AEBC'], [50, '#DD7F95'], [53, '#C9203A'], [55.5, '#C40F22'], [65, '#D3111D'], [73, '#E7131B'], [80.5, '#C40F22'], [82.5, '#5C6068'], [90, '#4A4D54'], [100, '#3E4147']];
  const GF = [[0, '#B80E15'], [5, '#C40F22'], [16, '#E7131B'], [30, '#D3111D'], [36, '#C40F22'], [38.5, '#C9203A'], [41, '#DD7F95'], [44, '#E7AEBC'], [48, '#EFCCD5'], [52, '#F6E2E7'], [55, '#FCF3F5'], [57, '#FFFFFF'], [74, '#FFFFFF'], [76, '#E6E8EB'], [78, '#A4A8AF'], [82, '#787D85'], [88, '#5C6068'], [94, '#3E4147'], [100, '#26282D']];
  const GG = [[0, '#B80E15'], [5, '#C40F22'], [16, '#E7131B'], [28, '#D3111D'], [33.5, '#C40F22'], [36, '#C9203A'], [38.5, '#DD7F95'], [42, '#E7AEBC'], [47, '#EFCCD5'], [52, '#F6E2E7'], [56, '#FCF3F5'], [59, '#FFFFFF'], [76, '#FFFFFF'], [78, '#E6E8EB'], [80, '#A4A8AF'], [84, '#787D85'], [89, '#5C6068'], [94, '#3E4147'], [100, '#26282D']];
  const TG = [['01', 'You invite'], ['02', 'Level 1 joins'], ['03', 'Level 2 joins'], ['04', 'Clients arrive'], ['05', 'Money flows up']];
  const INV = '<g class="dinv" style="display:none"><circle r="26" fill="#FFFFFF" fill-opacity=".28"/><circle r="15.5" fill="#FFFFFF"/><circle r="15.5" fill="none" stroke="#E7131B" stroke-width="1.6"/><path d="M-6.2 0H6.2M0 -6.2V6.2" stroke="#E7131B" stroke-width="2.8" stroke-linecap="round"/></g>';
  const GR = [[0, '#C40F22'], [50, '#E7131B'], [100, '#D0101A']];
  const PF = {
    refBlk: 'linear-gradient(90deg,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 14%,rgba(255,255,255,0) 86%,rgba(255,255,255,.07) 100%),radial-gradient(120% 60% at 30% 0%,#34363C 0%,#16171A 45%,#0B0B0D 100%)',
    refGr: 'linear-gradient(100deg,rgba(255,255,255,0) 22%,rgba(255,255,255,.5) 36%,rgba(255,255,255,0) 50%),linear-gradient(180deg,#ECEDEF 0%,#D6D8DC 40%,#C3C6CB 75%,#D2D4D8 100%)',
    refWh: 'linear-gradient(100deg,rgba(255,255,255,0) 28%,rgba(255,255,255,.7) 42%,rgba(255,255,255,0) 56%),linear-gradient(180deg,#FCFCFD 0%,#F2F3F5 50%,#E7E8EB 100%)',
    refPk: 'linear-gradient(100deg,rgba(255,255,255,0) 28%,rgba(255,255,255,.45) 42%,rgba(255,255,255,0) 56%),linear-gradient(180deg,#F6E6EA 0%,#EED4DA 50%,#E7C5CD 100%)',
    blk: 'radial-gradient(90% 80% at 16% 20%,#2C2E33 0%,#141518 48%,#07070A 100%)',
    gr: 'linear-gradient(160deg,#D4D6DA 0%,#B9BCC2 50%,#A2A6AD 100%)',
    pk: 'linear-gradient(160deg,#FFF4F5 0%,#FBD9DE 50%,#F4B9C3 100%)',
    cl: 'linear-gradient(160deg,#C3C6CC 0%,#8D9198 30%,#6A6E76 62%,#80848C 100%)',
    l2: 'linear-gradient(160deg,#FFFFFF 0%,#F6F6F8 55%,#ECECEF 100%)',
    l1: 'linear-gradient(160deg,#FFF7F8 0%,#F8E3E8 45%,#F0C6D0 100%)',
    you: 'radial-gradient(90% 80% at 82% 18%,#F2262F 0%,#DA111B 50%,#B80E15 100%)'
  };

  const PN = [{ id: 'l1', r: [370, 46, 1234, 674], c: 26, fill: PF.l1 }, { id: 'l2', r: [660, 60, 1220, 660], c: 22, fill: PF.l2 }, { id: 'cl', r: [950, 74, 1206, 646], c: 18, fill: PF.cl }];
  const PNP = [{ id: 'l1', r: PN[0].r, c: 26, fill: PF.gr }, { id: 'l2', r: PN[1].r, c: 22, fill: PF.l2 }, { id: 'cl', r: PN[2].r, c: 18, fill: PF.pk }];
  const LBN = [
    lab('cl', 970, 96, 'w', { k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' }),
    lab('l2', 680, 84, 'd2', { k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
    lab('l1', 390, 70, 'd1', { k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }),
    lab('you', 60, 58, 'y', TXT.you)
  ];
  const wGrow = (N, yy) => { const o = { 'you>l1': sd(N.you.R, yy, N.l1.L, N.l1.cy), 'l1>l2': sd(N.l1.R, N.l1.cy, N.l2.L, N.l2.cy) }; ['c0', 'c1', 'c2'].forEach(k => { o['l2>' + k] = sd(N.l2.R, N.l2.cy, N[k].L, N[k].cy); }); return o; };
  const LAY = {
    a: {
      mode: 'sweep', stops: GA, Z: { c: 23.5, l2: 42, l1: 59.5, you: 84, own: 87.5 },
      nodes: {
        c0: ph(150, 196, 78, { fin: 'f-ti', wall: WALL.ti }), c1: ph(150, 390, 78), c2: ph(150, 584, 78, { fin: 'f-sil', wall: WALL.sil }),
        l2: ph(420, 390, 104, { fin: 'f-sil', wall: WALL.tab }), l1: ph(665, 390, 116, { fin: 'f-sil', wall: WALL.l1 }),
        you: ph(940, 362, 206, { wall: WALL.you }), own: ph(1170, 480, 88, { fin: 'f-ti', wall: WALL.sil })
      },
      wires: N => {
        const o = {}; ['c0', 'c1', 'c2'].forEach(k => { o[k + '>l2'] = sd(N[k].R, N[k].cy, N.l2.L, N.l2.cy); });
        o['l2>l1'] = sd(N.l2.R, N.l2.cy, N.l1.L, N.l1.cy); o['l1>you'] = sd(N.l1.R, N.l1.cy, N.you.L, N.l1.cy); o['own>you'] = sd(N.own.L, N.own.cy, N.you.R, N.own.cy - 40); return o;
      },
      labels: [
        lab('cl', 60, 48, 'w', { k: 'PARTNER CLIENTS', s: 'clients of Crypto Kingdom' }),
        lab('l2', 420, 512, 'd2', Object.assign({ c: 1 }, TXT.l2)), lab('l1', 665, 528, 'd1', Object.assign({ c: 1 }, TXT.l1)),
        lab('you', 940, 596, 'y', Object.assign({ c: 1 }, TXT.you)), lab('own', 1114, 300, 'w', TXT.own)
      ],
      cap: { x: 640, y: 44, c: 1 }
    },
    b: {
      mode: 'panes',
      nodes: {
        c0: ph(128, 500, 76, { fin: 'f-ti', wall: WALL.ti }), c1: ph(216, 500, 76), c2: ph(304, 500, 76, { fin: 'f-sil', wall: WALL.sil }),
        l2: ph(485, 452, 108, { fin: 'f-sil', wall: WALL.tab }), l1: ph(729, 440, 120, { fin: 'f-sil', wall: WALL.l1 }),
        you: ph(952, 420, 184, { wall: WALL.app, app: 1 }), own: ph(1149, 552, 84, { fin: 'f-ti', wall: WALL.sil })
      },
      panes: [
        { id: 'l1', r: [46, 46, 846, 674], c: 26, fill: PF.l1 },
        { id: 'l2', r: [60, 60, 612, 660], c: 22, fill: PF.l2 },
        { id: 'cl', r: [74, 74, 358, 646], c: 18, fill: PF.cl },
        { id: 'own', r: [1064, 300, 1234, 674], c: 18, fill: PF.cl }
      ],
      wires: N => {
        const o = {}; ['c0', 'c1', 'c2'].forEach(k => { const n = N[k]; o[k + '>l2'] = cb(n.cx, n.T, n.cx, n.T - 80, N.l2.L - 70, N.l2.cy, N.l2.L, N.l2.cy); });
        o['l2>l1'] = sd(N.l2.R, N.l2.cy, N.l1.L, N.l1.cy); o['l1>you'] = sd(N.l1.R, N.l1.cy, N.you.L, N.you.cy); o['own>you'] = sd(N.own.L, N.own.cy, N.you.R, N.own.cy - 30); return o;
      },
      labels: [
        lab('cl', 96, 96, 'w', { k: 'CLIENT', n: '@', s: 'client of Crypto Kingdom' }),
        lab('l2', 380, 82, 'd2', TXT.l2), lab('l1', 634, 68, 'd1', TXT.l1),
        lab('you', 870, 58, 'y', TXT.you), lab('own', 1084, 318, 'w', { k: 'YOUR CLIENT', n: 'Sam P.', s: 'direct' })
      ],
      cap: { x: 96, y: 598 }
    },
    c: {
      mode: 'sweep', stops: GC, Z: { c: 25, l2: 45, l1: 62, you: 86.5, own: 88 },
      nodes: {
        c0: ph(118, 560, 100, { r: -6, fin: 'f-ti', wall: WALL.ti, z: 1 }), c1: ph(170, 566, 100, { z: 3 }), c2: ph(222, 560, 100, { r: 6, fin: 'f-sil', wall: WALL.sil, z: 2 }),
        l2: { k: 'tb', cx: 450, cy: 470, w: 230, h: 162, r: -2, fin: 'f-sil', wall: WALL.tab },
        l1: ph(720, 372, 128, { r: 2, fin: 'f-sil', wall: WALL.l1 }),
        you: ph(1000, 278, 204, { wall: WALL.you }), own: ph(1188, 470, 86, { fin: 'f-ti', wall: WALL.sil })
      },
      wires: N => {
        const o = {}; ['c0', 'c1', 'c2'].forEach(k => { const n = N[k]; o[k + '>l2'] = cb(n.tx, n.ty, n.tx, n.ty - 70, N.l2.L - 80, N.l2.cy, N.l2.L, N.l2.cy); });
        o['l2>l1'] = sd(N.l2.R, N.l2.cy, N.l1.L, N.l1.cy); o['l1>you'] = sd(N.l1.R, N.l1.cy, N.you.L, N.you.cy + 30);
        o['own>you'] = cb(N.own.cx, N.own.T, N.own.cx, N.own.T - 50, N.you.R + 40, 300, N.you.R, 300); return o;
      },
      labels: [
        lab('cl', 48, 288, 'w', { k: 'CLIENT', n: '@', s: 'client of Crypto Kingdom' }),
        lab('l2', 336, 262, 'd2', TXT.l2), lab('l1', 600, 96, 'd1', TXT.l1),
        lab('you', 892, 512, 'y', TXT.you), lab('own', 1124, 580, 'w', { k: 'YOUR CLIENT', n: 'Sam P.', s: 'direct' })
      ],
      cap: { x: 48, y: 48 }
    },
    d: {
      mode: 'sweep', stops: GA, Z: { c: 23.5, l2: 42, l1: 59.5, you: 84, own: 104 }, prf: 1, rv: 1, one: 1, seq: [1, 0, 2],
      nodes: {
        c0: pf(150, 230, 60, { nm: 1 }), c1: pf(150, 370, 60, { nm: 1 }), c2: pf(150, 510, 60, { nm: 1 }),
        l2: pf(420, 370, 104), l1: pf(665, 370, 124),
        you: ph(940, 362, 206, { wall: WALL.app, app: 1 }), own: pf(1170, 470, 64)
      },
      wires: N => {
        const o = {}; ['c0', 'c1', 'c2'].forEach(k => { o[k + '>l2'] = sd(N[k].R, N[k].cy, N.l2.L, N.l2.cy); });
        o['l2>l1'] = sd(N.l2.R, N.l2.cy, N.l1.L, N.l1.cy); o['l1>you'] = sd(N.l1.R, N.l1.cy, N.you.L, N.l1.cy); o['own>you'] = sd(N.own.L, N.own.cy, N.you.R, N.own.cy - 40); return o;
      },
      labels: [
        lab('cl', 60, 48, 'w', { k: 'PARTNER CLIENTS', s: 'clients of Crypto Kingdom' }),
        lab('l2', 420, 454, 'd2', { c: 1, k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }), lab('l1', 665, 454, 'd1', { c: 1, k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }),
        lab('you', 940, 596, 'y', Object.assign({ c: 1 }, TXT.you)), lab('own', 1170, 528, 'w', { c: 1, k: 'YOUR CLIENT', n: 'Sam P.', s: 'direct' })
      ],
      cap: { x: 640, y: 44, c: 1 }
    },
    e: {
      mode: 'sweep', stops: GE, Z: { c: 17.5, l2: 31, l1: 54, you: 81.5, own: 104 }, prf: 1, rv: 1, one: 1, seq: [1, 0, 2],
      nodes: {
        c0: pf(120, 196, 54, { nm: 1 }), c1: ph(120, 372, 84, { fin: 'f-ti', wall: WALL.ti }), c2: pf(120, 548, 54, { nm: 1 }),
        l2: { k: 'wt', cx: 320, cy: 370, w: 92, h: 112, fin: 'f-blk', wall: WALL.blk, pt: 186 },
        l1: { k: 'lp', cx: 540, cy: 366, w: 230, h: 146, fin: 'f-sil', wall: WALL.l1, pt: 212 },
        you: { k: 'tb', cx: 875, cy: 360, w: 290, h: 200, fin: 'f-blk', wall: WALL.app, app: 1 },
        own: { k: 'mn', cx: 1150, cy: 347, w: 160, h: 100, fin: 'f-sil', wall: WALL.sil, pt: 230 }
      },
      wires: N => {
        const o = {}; ['c0', 'c1', 'c2'].forEach(k => { o[k + '>l2'] = sd(N[k].R, N[k].cy, N.l2.L, N.l2.cy); });
        o['l2>l1'] = sd(N.l2.R, N.l2.cy, N.l1.L, N.l1.cy); o['l1>you'] = sd(N.l1.R, N.l1.cy, N.you.L, N.you.cy); o['own>you'] = sd(N.own.L, N.own.cy, N.you.R, N.you.cy); return o;
      },
      labels: [
        lab('cl', 48, 48, 'w', { k: 'CLIENTS', s: 'of Crypto Kingdom' }),
        lab('l2', 320, 500, 'd2', Object.assign({ c: 1 }, TXT.l2)), lab('l1', 540, 480, 'd1', Object.assign({ c: 1 }, TXT.l1)),
        lab('you', 875, 488, 'y', Object.assign({ c: 1 }, TXT.you)), lab('own', 1150, 456, 'w', { c: 1, k: 'YOUR CLIENT', n: 'Sam P.', s: 'direct' })
      ],
      cap: { x: 640, y: 44, c: 1 }
    },
    f: {
      mode: 'sweep', stops: GF, Z: { you: 37, l1: 56, l2: 76, c: 104 }, prf: 1, rv: 1, grow: 1, seq: [1, 0, 2], tabs: TG,
      nodes: {
        you: ph(250, 362, 206, { wall: WALL.app, app: 1 }),
        l1: pf(600, 370, 124), l2: pf(845, 370, 104),
        c0: pf(1120, 230, 60, { nm: 1 }), c1: pf(1120, 370, 60, { nm: 1 }), c2: pf(1120, 510, 60, { nm: 1 })
      },
      wires: N => { const o = { 'you>l1': sd(N.you.R, N.l1.cy, N.l1.L, N.l1.cy), 'l1>l2': sd(N.l1.R, N.l1.cy, N.l2.L, N.l2.cy) }; ['c0', 'c1', 'c2'].forEach(k => { o['l2>' + k] = sd(N.l2.R, N.l2.cy, N[k].L, N[k].cy); }); return o; },
      labels: [
        lab('you', 250, 596, 'y', Object.assign({ c: 1 }, TXT.you)),
        lab('l1', 600, 454, 'd1', { c: 1, k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }), lab('l2', 845, 454, 'd2', { c: 1, k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
        lab('cl', 1120, 590, 'w', { c: 1, k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' })
      ],
      cap: { x: 640, y: 44, c: 1 }
    },
    g: {
      mode: 'sweep', stops: GG, Z: { you: 35, l1: 58.5, l2: 78, c: 104 }, prf: 1, rv: 1, grow: 1, seq: [1, 0, 2], tabs: TG,
      nodes: {
        you: { k: 'tb', cx: 250, cy: 360, w: 300, h: 206, fin: 'f-blk', wall: WALL.app, app: 1 },
        l1: { k: 'lp', cx: 600, cy: 366, w: 236, h: 150, fin: 'f-sil', wall: WALL.l1, pt: 214 },
        l2: { k: 'wt', cx: 870, cy: 370, w: 96, h: 116, fin: 'f-blk', wall: WALL.blk, pt: 186 },
        c0: pf(1130, 196, 54, { nm: 1 }), c1: ph(1130, 372, 88, { fin: 'f-ti', wall: WALL.ti }), c2: pf(1130, 548, 54, { nm: 1 })
      },
      wires: N => { const o = { 'you>l1': sd(N.you.R, N.you.cy, N.l1.L, N.l1.cy), 'l1>l2': sd(N.l1.R, N.l1.cy, N.l2.L, N.l2.cy) }; ['c0', 'c1', 'c2'].forEach(k => { o['l2>' + k] = sd(N.l2.R, N.l2.cy, N[k].L, N[k].cy); }); return o; },
      labels: [
        lab('you', 250, 490, 'y', Object.assign({ c: 1 }, TXT.you)),
        lab('l1', 600, 480, 'd1', { c: 1, k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }), lab('l2', 870, 500, 'd2', { c: 1, k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
        lab('cl', 1130, 616, 'w', { c: 1, k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' })
      ],
      cap: { x: 640, y: 44, c: 1 }
    },
    h: {
      mode: 'panes', prf: 1, rv: 1, grow: 1, seq: [1, 0, 2], tabs: TG, panes: PN, labels: LBN, cap: { x: 60, y: 624 },
      nodes: {
        you: ph(200, 390, 200, { wall: WALL.app, app: 1 }),
        l1: pf(515, 390, 124), l2: pf(805, 390, 104),
        c0: pf(1078, 250, 60, { nm: 1 }), c1: pf(1078, 390, 60, { nm: 1 }), c2: pf(1078, 530, 60, { nm: 1 })
      },
      wires: N => wGrow(N, N.l1.cy)
    },
    i: {
      mode: 'panes', prf: 1, rv: 1, grow: 1, seq: [1, 0, 2], tabs: TG, panes: PN, labels: LBN, cap: { x: 60, y: 624 },
      nodes: {
        you: { k: 'tb', cx: 200, cy: 400, w: 300, h: 206, fin: 'f-blk', wall: WALL.app, app: 1 },
        l1: { k: 'lp', cx: 515, cy: 380, w: 236, h: 150, fin: 'f-sil', wall: WALL.l1, pt: 230 },
        l2: { k: 'wt', cx: 805, cy: 390, w: 96, h: 116, fin: 'f-blk', wall: WALL.blk, pt: 212 },
        c0: pf(1078, 214, 48, { nm: 1 }), c1: ph(1078, 380, 80, { fin: 'f-ti', wall: WALL.ti }), c2: pf(1078, 540, 48, { nm: 1 })
      },
      wires: N => wGrow(N, N.you.cy)
    }
  };
  const LBNP = [lab('cl', 970, 96, 'd2', { k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' })].concat(LBN.slice(1));
  const PNS = [
    { id: 'l1', r: [370, 46, 1234, 662], c: 26, bv: 14, fill: PF.gr, base: '#B4B7BD' },
    { id: 'l2', r: [660, 68, 1212, 640], c: 22, bv: 12, fill: PF.l2, base: '#F1F2F4' },
    { id: 'cl', r: [950, 90, 1192, 622], c: 18, bv: 11, fill: PF.pk, base: '#F6C6CF' }
  ];
  ['h', 'i'].forEach((s, n) => {
    const B = LAY[s], P1 = !n;
    const you = Object.assign({}, B.nodes.you, P1 ? { cx: 196, cy: 392, w: 190 } : { w: 280, h: 196 }, { lt: 1, wall: WALL.appL });
    const nodes = Object.assign({}, B.nodes, { you }, P1 ? {} : { c0: pf(1078, 226, 48, { nm: 1 }) });
    LAY[n ? 'k' : 'j'] = Object.assign({}, B, {
      pal: 1, solo: 1, chain: 1, spd: 2, cap: { x: 640, y: 672, c: 1 },
      panes: [{ id: 'you', r: P1 ? [46, 46, 346, 662] : [40, 46, 360, 662], c: 26, bv: 14, fill: PF.blk, base: '#1C1D21', red: 1, rbase: '#C8101E' }].concat(PNS),
      labels: [
        lab('you', P1 ? 76 : 64, 80, 'y', { k: 'YOU · IB', s: 'earn on every level below', v: '+$1.20' }),
        lab('cl', 976, 112, 'd2', { k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' }),
        lab('l2', 690, 96, 'd2', { k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
        lab('l1', 400, 76, 'd1', { k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s })
      ],
      nodes
    });
  });
  const PN4 = [
    { id: 'you', r: [45, 46, 345, 662], c: 26, bv: 14, fill: PF.blk, base: '#1C1D21', red: 1, rbase: '#C8101E' },
    { id: 'l1', r: [365, 66, 655, 642], c: 24, bv: 14, fill: PF.gr, base: '#B4B7BD' },
    { id: 'l2', r: [675, 86, 955, 622], c: 22, bv: 13, fill: PF.l2, base: '#F1F2F4' },
    { id: 'cl', r: [975, 106, 1235, 602], c: 20, bv: 12, fill: PF.pk, base: '#F6C6CF' }
  ];
  const L4 = {
    mode: 'panes', prf: 1, rv: 1, grow: 1, pal: 1, solo: 1, spd: 2, seq: [1, 0, 2], tabs: TG, panes: PN4, cap: { x: 640, y: 672, c: 1 },
    labels: [
      lab('you', 75, 80, 'y', { k: 'YOU · IB', s: 'earn on every level below', v: '+$1.20' }),
      lab('l1', 395, 96, 'd1', { k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }),
      lab('l2', 705, 116, 'd2', { k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
      lab('cl', 1003, 134, 'd2', { k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' })
    ],
    nodes: { you: ph(195, 380, 190, { lt: 1, wall: WALL.appL, app: 1 }), l1: pf(510, 380, 124), l2: pf(815, 380, 104), c0: pf(1105, 258, 60, { nm: 1 }), c1: pf(1105, 386, 60, { nm: 1 }), c2: pf(1105, 514, 60, { nm: 1 }) },
    wires: N => wGrow(N, N.l1.cy)
  };
  LAY.l = Object.assign({ line: 'seam', fast: 1 }, L4); LAY.m = Object.assign({ line: 'mould', fast: 1 }, L4);
  LAY.n = {
    mode: 'panes', prf: 1, rv: 1, grow: 1, pal: 1, solo: 1, ref: 1, line: 'tube', fast: 1, spd: 1.6, seq: [1, 0, 2], tabs: TG, cap: { x: 640, y: 656, c: 1 },
    panes: [
      { id: 'you', r: [42, 30, 346, 635], c: 26, t: 12, s: 12, b: 15, ci: 19, pal: 'dk', dk: 1, bvl: 'transparent', fill: 'linear-gradient(115deg,rgba(255,255,255,0) 38%,rgba(255,255,255,.06) 52%,rgba(255,255,255,0) 66%),linear-gradient(90deg,rgba(255,255,255,.05) 0%,rgba(255,255,255,0) 12%,rgba(255,255,255,0) 88%,rgba(255,255,255,.05) 100%),linear-gradient(180deg,#303136 0%,#1C1D20 35%,#131315 100%)', base: '#2A2C31', face: '#1A1B1F', red: 1, rpal: 'rd', rbvl: 'transparent', rfill: PF.you },
      { id: 'l1', r: [363, 53, 659, 623], c: 24, t: 11, s: 11, b: 14, ci: 17, pal: 'lt', tint: '#7A7F87', ta: .22, bvl: 'transparent', fill: 'linear-gradient(104deg,rgba(255,255,255,0) 18%,rgba(255,255,255,.38) 31%,rgba(255,255,255,0) 44%),linear-gradient(104deg,rgba(255,255,255,0) 58%,rgba(255,255,255,.2) 66%,rgba(255,255,255,0) 74%),radial-gradient(80% 32% at 28% 5%,rgba(255,255,255,.4),rgba(255,255,255,0) 70%),linear-gradient(180deg,rgba(204,207,212,.9) 0%,rgba(186,189,195,.88) 38%,rgba(174,177,184,.9) 70%,rgba(188,191,197,.9) 100%)', base: '#BFC2C7', face: '#BDC0C5' },
      { id: 'l2', r: [676, 72, 962, 612], c: 22, t: 11, s: 11, b: 14, ci: 15, pal: 'wh', bvl: 'transparent', fill: 'linear-gradient(104deg,rgba(255,255,255,0) 22%,rgba(255,255,255,.9) 34%,rgba(255,255,255,0) 46%),radial-gradient(80% 32% at 28% 5%,#FFFFFF,rgba(255,255,255,0) 70%),linear-gradient(180deg,rgba(253,253,254,.9) 0%,rgba(247,248,249,.86) 50%,rgba(241,242,244,.9) 100%)', base: '#F2F3F5', face: '#F7F8F9' },
      { id: 'cl', r: [979, 93, 1246, 600], c: 20, t: 10, s: 10, b: 13, ci: 14, pal: 'lt', tint: '#E28FA3', ta: .32, bvl: 'transparent', fill: 'radial-gradient(80% 35% at 30% 6%,rgba(255,255,255,.45),rgba(255,255,255,0) 70%),linear-gradient(180deg,#F3E0E4 0%,#EDD4DA 50%,#E8CAD1 100%)', base: '#E8C3CB', face: '#EED5DA' }
    ],
    labels: [
      lab('you', 80, 82, 'w', { k: 'YOU · IB', s: 'earn on every level below', v: '+$1.20' }),
      lab('l1', 397, 99, 'd2', { k: TXT.l1.k, n: TXT.l1.n, s: TXT.l1.s }),
      lab('l2', 711, 118, 'd2', { k: TXT.l2.k, n: TXT.l2.n, s: TXT.l2.s }),
      lab('cl', 1015, 136, 'd2', { k: 'THEIR CLIENTS', s: 'brought by Crypto Kingdom' })
    ],
    nodes: { you: ph(197, 367, 196, { lt: 1, wall: WALL.appL, app: 1 }), l1: pf(513, 370, 124), l2: pf(819, 370, 108), c0: pf(1117, 255, 60, { nm: 1 }), c1: pf(1117, 380, 60, { nm: 1 }), c2: pf(1117, 505, 60, { nm: 1 }) },
    wires: N => wGrow(N, N.l1.cy)
  };

  // thick chamfered glass slab (from 22b)
  const CX0 = 14, CY0 = 14, CW = 1252, CHH = 692, CC = 42, CBV = 18, CTH = 7;
  const oct = (w, h, c, d) => { const k = d * (Math.SQRT2 - 1); return [[c + k, d], [w - c - k, d], [w - d, c + k], [w - d, h - c - k], [w - c - k, h - d], [c + k, h - d], [d, h - c - k], [d, c + k]].map(p => [p[0] + CX0, p[1] + CY0]); };
  const octR = (x1, y1, x2, y2, c) => [[x1 + c, y1], [x2 - c, y1], [x2, y1 + c], [x2, y2 - c], [x2 - c, y2], [x1 + c, y2], [x1, y2 - c], [x1, y1 + c]];
  const pts = a => a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
  const cpoly = a => 'polygon(' + a.map(p => f1(p[0]) + 'px ' + f1(p[1]) + 'px').join(',') + ')';
  const GO = oct(CW, CHH, CC, 0), GI = oct(CW, CHH, CC, CBV), GI2 = oct(CW, CHH, CC, CBV + 1.6), GB = oct(CW, CHH, CC, CBV + 11), GT = GO.map(p => [p[0], p[1] + CTH]);
  const FACECP = cpoly(GI);
  const facets = (fill, L, dark) => { let v = ''; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, f = pts([GO[i], GO[j], GI[j], GI[i]]); v += `<polygon points="${f}" ${fill}/><polygon points="${f}" fill="#FFFFFF" fill-opacity="${L[i]}"/>`; if (i === 4) v += `<polygon points="${f}" fill="#000" fill-opacity="${dark}"/>`; } return v; };
  const SV = inner => `<svg class="cs" width="1280" height="720" viewBox="0 0 1280 720">${inner}</svg>`;
  const bevelSVG = (p, base, id) => {
    const [x1, y1, x2, y2] = p.r, c = p.c, d = p.bv || 12, ci = c - d * (2 - Math.SQRT2);
    const O = octR(x1, y1, x2, y2, c), I = octR(x1 + d, y1 + d, x2 - d, y2 - d, ci), I2 = octR(x1 + d + 1.5, y1 + d + 1.5, x2 - d - 1.5, y2 - d - 1.5, ci - .9);
    const L = [.62, .5, .34, .18, .06, .16, .4, .72], D = [0, 0, 0, .1, .2, .1, 0, 0];
    let v = `<defs><linearGradient id="ge${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".22"/></linearGradient><radialGradient id="gg${id}"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`;
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, f = pts([O[i], O[j], I[j], I[i]]); v += `<polygon points="${f}" fill="${base}"/><polygon points="${f}" fill="#FFFFFF" fill-opacity="${L[i]}"/>` + (D[i] ? `<polygon points="${f}" fill="#000" fill-opacity="${D[i]}"/>` : ''); }
    v += `<polygon points="${pts(I2)}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1"/><polygon points="${pts(I)}" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.1"/>`
      + `<polygon points="${pts(octR(x1 + d + 1, y1 + d + 1, x2 - d - 1, y2 - d - 1, ci - .6))}" fill="none" stroke="#5CC8FF" stroke-opacity=".3" stroke-width=".8"/>`
      + O.map((q, i) => `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(I[i][0])}" y2="${f1(I[i][1])}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width=".9"/>`).join('')
      + `<polygon points="${pts(O)}" fill="none" stroke="url(#ge${id})" stroke-width="1.4"/>`;
    const w = x2 - x1, h = y2 - y1, gl = (cx, cy, rx, ry, o) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gg${id})" opacity="${o}"/>`;
    v += gl(x1 + c * .55, y1 + c * .55, 26, 26, 1) + gl(x1 + w * .3, y1 + 2, Math.min(170, w * .28), 9, .9) + gl(x2 - 2, y1 + h * .42, 7, Math.min(120, h * .22), .85) + gl(x2 - c * .5, y2 - c * .5, 16, 16, .6) + gl(x1 + 2, y1 + h * .3, 6, Math.min(90, h * .16), .5);
    return SV(v);
  };
  const lineHTML = (kind, k, d) => {
    const Pp = (cls, st, tr) => `<path data-k="${k}" class="${cls}" d="${d}" fill="none" stroke-linecap="round" ${st}${tr ? ` transform="translate(0,${tr})"` : ''}/>`;
    if (kind === 'tube') return Pp('wcr', 'stroke="none"') + Pp('wiv', 'stroke="#000" stroke-opacity=".16" stroke-width="10" filter="url(#wbl)"', 3.5) + Pp('wiv', 'stroke="#A9ADB4" stroke-width="7.5"') + Pp('wiv', 'stroke="#EEF0F2" stroke-width="5"') + Pp('wiv', 'stroke="#FFFFFF" stroke-width="1.6"', -1.4) + Pp('wiv', 'stroke="#8D9198" stroke-opacity=".6" stroke-width=".9"', 2.4) + Pp('wtr', 'stroke="#FF2A36" stroke-opacity=".75" stroke-width="9" filter="url(#wbl)"') + Pp('wtr', 'stroke="#FF4651" stroke-width="2.6"') + Pp('wcr', 'stroke="#FF2A36" stroke-opacity=".55" stroke-width="9" filter="url(#wbl)"') + Pp('wcr', 'stroke="#E7131B" stroke-width="2.8"') + Pp('wcr', 'stroke="#FFC2C6" stroke-width=".8"', -.6);
    if (kind === 'seam') return Pp('wcr', 'stroke="none"') + Pp('wiv', 'stroke="#000" stroke-opacity=".2" stroke-width="4.4"') + Pp('whl', 'stroke="#FFFFFF" stroke-opacity=".55" stroke-width="7" filter="url(#wbl)"') + Pp('wiv', 'stroke="#000" stroke-opacity=".55" stroke-width="1.4"', -1) + Pp('wiv', 'stroke="#FFFFFF" stroke-opacity=".95" stroke-width="1.3"', 1.1) + Pp('wcr', 'stroke="#C40F22" stroke-width="2.6"') + Pp('wcr', 'stroke="#FF8A92" stroke-width=".9"', -.6);
    return Pp('wcr', 'stroke="none"') + Pp('wiv', 'stroke="#000" stroke-opacity=".28" stroke-width="9" filter="url(#wbl)"', 3.2) + Pp('wiv', 'stroke="#C9CCD1" stroke-width="7.4"') + Pp('wiv', 'stroke="#FFFFFF" stroke-width="2.4"', -1.9) + Pp('wiv', 'stroke="#7E8289" stroke-opacity=".8" stroke-width="1.6"', 2.6) + Pp('wiv', 'stroke="#9DA0A7" stroke-width="1.2"', .2) + Pp('wcr', 'stroke="#FF2A36" stroke-opacity=".55" stroke-width="6" filter="url(#wbl)"') + Pp('wcr', 'stroke="#E7131B" stroke-width="2"') + Pp('wcr', 'stroke="#FFB3B8" stroke-width=".7"', -.5);
  };
  const bevel2 = (p, base, id) => {
    const [x1, y1, x2, y2] = p.r, c = p.c, d = p.bv || 16, d1 = Math.round(d * .45);
    const io = dd => octR(x1 + dd, y1 + dd, x2 - dd, y2 - dd, c - dd * (2 - Math.SQRT2));
    const O = io(0), M = io(d1), I = io(d);
    const LA = [.72, .56, .34, .16, .08, .2, .46, .82], LB = [.16, .2, .38, .56, .66, .52, .3, .14];
    let v = `<defs><linearGradient id="ge${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".3"/></linearGradient><radialGradient id="gg${id}"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`;
    const ring = (A, B, L) => { for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, f = pts([A[i], A[j], B[j], B[i]]); v += `<polygon points="${f}" fill="${base}"/><polygon points="${f}" fill="#FFFFFF" fill-opacity="${L[i]}"/>`; } };
    ring(O, M, LA); ring(M, I, LB);
    v += `<polygon points="${pts(M)}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".9"/><polygon points="${pts(io(d1 + 1))}" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width=".8"/>`
      + `<polygon points="${pts(io(d + 1.4))}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.1"/><polygon points="${pts(I)}" fill="none" stroke="#FFFFFF" stroke-opacity=".95" stroke-width="1.3"/>`
      + O.map((q, i) => `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(I[i][0])}" y2="${f1(I[i][1])}" stroke="#FFFFFF" stroke-opacity=".6" stroke-width=".9"/>`).join('')
      + `<polygon points="${pts(O)}" fill="none" stroke="url(#ge${id})" stroke-width="1.6"/>`;
    const w = x2 - x1, h = y2 - y1, gl = (cx, cy, rx, ry, o) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gg${id})" opacity="${o}"/>`;
    v += gl(x1 + c * .5, y1 + c * .5, 30, 30, 1) + gl(x1 + w * .32, y1 + 3, Math.min(150, w * .3), 8, .95) + gl(x2 - c * .5, y1 + c * .5, 18, 18, .8) + gl(x2 - 3, y1 + h * .4, 6, Math.min(140, h * .25), .9) + gl(x1 + 3, y1 + h * .34, 6, Math.min(110, h * .2), .7) + gl(x1 + w * .6, y2 - 3, Math.min(110, w * .22), 6, .7) + gl(x2 - c * .5, y2 - c * .5, 16, 16, .7);
    return v;
  };
  const reflSVG = (p, id) => { const y2 = p.r[3], O = octR(p.r[0], p.r[1], p.r[2], y2, p.c); return SV(`<defs><linearGradient id="rf${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y2}" x2="0" y2="${y2 + 80}"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="rm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720"><rect x="0" y="${y2}" width="1280" height="200" fill="url(#rf${id})"/></mask></defs><g mask="url(#rm${id})"><g transform="translate(0,${2 * y2 + 4}) scale(1,-1)"><polygon points="${pts(O)}" fill="${p.face}"/>${bevel2(p, p.base, id + 'f')}</g></g>`); };
  const faceRef = (p, bg) => { const [x1, y1, x2, y2] = p.r, d = p.bv; return `<div class="rface${p.dk ? ' dk' : ''}" style="left:${x1 + d}px;top:${y1 + d}px;width:${x2 - x1 - 2 * d}px;height:${y2 - y1 - 2 * d}px;border-radius:${p.R}px;background:${bg}"><i class="rsh"></i></div>`; };
  const edgeRef = (p, id, dk) => {
    const [x1, y1, x2, y2] = p.r, c = p.c, d = p.bv, R = p.R, ix1 = x1 + d, iy1 = y1 + d, ix2 = x2 - d, iy2 = y2 - d;
    const S = dk ? [.3, .12, .05, .18] : [.55, .22, .5, .34], C = dk ? [.42, .24, .08, .16] : [.72, .4, .3, .46];
    const P = (dd, o) => `<path d="${dd}" fill="#FFFFFF" fill-opacity="${o}"/>`, Q = a => 'M' + a.map(q => f1(q[0]) + ' ' + f1(q[1])).join(' L') + 'Z';
    let v = `<defs><linearGradient id="ge${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".7"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".4"/></linearGradient><radialGradient id="gg${id}"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`;
    v += P(Q([[x1 + c, y1], [x2 - c, y1], [ix2 - R, iy1], [ix1 + R, iy1]]), S[0]) + P(Q([[x2, y1 + c], [x2, y2 - c], [ix2, iy2 - R], [ix2, iy1 + R]]), S[1]) + P(Q([[x2 - c, y2], [x1 + c, y2], [ix1 + R, iy2], [ix2 - R, iy2]]), S[2]) + P(Q([[x1, y2 - c], [x1, y1 + c], [ix1, iy1 + R], [ix1, iy2 - R]]), S[3]);
    v += P(`M${x1 + c} ${y1} L${ix1 + R} ${iy1} A${R} ${R} 0 0 0 ${ix1} ${iy1 + R} L${x1} ${y1 + c}Z`, C[0]) + P(`M${x2} ${y1 + c} L${ix2} ${iy1 + R} A${R} ${R} 0 0 0 ${ix2 - R} ${iy1} L${x2 - c} ${y1}Z`, C[1]) + P(`M${x2 - c} ${y2} L${ix2 - R} ${iy2} A${R} ${R} 0 0 0 ${ix2} ${iy2 - R} L${x2} ${y2 - c}Z`, C[2]) + P(`M${x1} ${y2 - c} L${ix1} ${iy2 - R} A${R} ${R} 0 0 0 ${ix1 + R} ${iy2} L${x1 + c} ${y2}Z`, C[3]);
    const ln = (a, b, o) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#FFFFFF" stroke-opacity="${o}" stroke-width=".9"/>`, lo = dk ? .5 : .85;
    v += ln([x1 + c, y1], [ix1 + R, iy1], lo) + ln([x1, y1 + c], [ix1, iy1 + R], lo) + ln([x2 - c, y1], [ix2 - R, iy1], lo) + ln([x2, y1 + c], [ix2, iy1 + R], lo) + ln([x2, y2 - c], [ix2, iy2 - R], lo) + ln([x2 - c, y2], [ix2 - R, iy2], lo) + ln([x1 + c, y2], [ix1 + R, iy2], lo) + ln([x1, y2 - c], [ix1, iy2 - R], lo);
    const m = Math.round(d * .45), mc = c - m * (2 - Math.SQRT2);
    v += `<polygon points="${pts(octR(x1 + m, y1 + m, x2 - m, y2 - m, mc))}" fill="none" stroke="#FFFFFF" stroke-opacity="${dk ? .28 : .6}" stroke-width=".8"/>`
      + `<rect x="${ix1 - 1.5}" y="${iy1 - 1.5}" width="${ix2 - ix1 + 3}" height="${iy2 - iy1 + 3}" rx="${R + 1.5}" fill="none" stroke="${dk ? '#FFFFFF' : '#3A3E46'}" stroke-opacity="${dk ? .2 : .22}" stroke-width="1"/>`
      + `<polygon points="${pts(octR(x1 + 1.4, y1 + 1.4, x2 - 1.4, y2 - 1.4, c - .6))}" fill="none" stroke="#000" stroke-opacity="${dk ? .35 : .1}" stroke-width=".8"/>`
      + `<polygon points="${pts(octR(x1, y1, x2, y2, c))}" fill="none" stroke="url(#ge${id})" stroke-width="1.5"/>`;
    const w = x2 - x1, h = y2 - y1, gl = (cx, cy, rx, ry, o) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gg${id})" opacity="${o}"/>`;
    v += gl(x1 + c * .55, y1 + c * .55, 22, 22, 1) + gl(x2 - c * .55, y1 + c * .55, 16, 16, .9) + gl(x1 + w * .35, y1 + 3, Math.min(120, w * .26), 5, .95) + gl(x2 - 3, y1 + h * .38, 5, Math.min(130, h * .24), .85) + gl(x1 + 3, y1 + h * .3, 5, Math.min(100, h * .18), .7) + gl(x1 + w * .55, y2 - 3, Math.min(120, w * .26), 5, dk ? .5 : .95) + gl(x2 - c * .5, y2 - c * .5, 14, 14, .8) + gl(x1 + c * .5, y2 - c * .5, 12, 12, .6);
    return v;
  };
  const reflRef = (p, id) => { const [x1, y1, x2, y2] = p.r, d = p.bv; return SV(`<defs><linearGradient id="rf${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y2}" x2="0" y2="${y2 + 80}"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="rm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720"><rect x="0" y="${y2}" width="1280" height="200" fill="url(#rf${id})"/></mask></defs><g mask="url(#rm${id})"><g transform="translate(0,${2 * y2 + 3}) scale(1,-1)"><polygon points="${pts(octR(x1, y1, x2, y2, p.c))}" fill="${p.base}"/><rect x="${x1 + d}" y="${y1 + d}" width="${x2 - x1 - 2 * d}" height="${y2 - y1 - 2 * d}" rx="${p.R}" fill="${p.face}"/>${edgeRef(p, id + 'f', p.dk)}</g></g>`); };
  const FI = p => { const [x1, y1, x2, y2] = p.r, t = p.t, s = p.s, b = p.b, q = p.ci; return [[x1 + s + q, y1 + t], [x2 - s - q, y1 + t], [x2 - s, y1 + t + q], [x2 - s, y2 - b - q], [x2 - s - q, y2 - b], [x1 + s + q, y2 - b], [x1 + s, y2 - b - q], [x1 + s, y1 + t + q]]; };
  const GS = {
    lt: { t: [[0, '#FFFFFF', 1], [.18, '#E9EBEE', .95], [.45, '#9FA3AA', .85], [.7, '#E4E6E9', .95], [.86, '#FFFFFF', 1], [1, '#8D9197', .8]], r: [[0, '#8E9298', .9], [.2, '#FFFFFF', 1], [.5, '#B4B8BE', .9], [.8, '#F2F3F5', 1], [1, '#9A9EA5', .9]], l: [[0, '#9A9EA5', .9], [.2, '#F2F3F5', 1], [.5, '#B4B8BE', .9], [.8, '#FFFFFF', 1], [1, '#8E9298', .9]], b: [[0, '#FFFFFF', 1], [.1, '#A9ADB3', .9], [.35, '#E9EBEE', .95], [.55, '#FFFFFF', 1], [.75, '#9EA2A8', .9], [.9, '#D9DBDE', .95], [1, '#FFFFFF', 1]], d: [['#FFFFFF', 1, '#B9BDC3', .9], ['#F4F5F7', 1, '#9EA2A8', .9], ['#A9ADB3', .9, '#FFFFFF', 1], ['#FFFFFF', 1, '#A4A8AE', .9]] },
    wh: { t: [[0, '#FFFFFF', 1], [.18, '#F6F7F8', .95], [.45, '#CDD0D4', .85], [.7, '#F4F5F7', .95], [.86, '#FFFFFF', 1], [1, '#B9BDC3', .8]], r: [[0, '#B9BDC3', .9], [.2, '#FFFFFF', 1], [.5, '#D6D9DD', .9], [.8, '#FBFBFC', 1], [1, '#C3C6CB', .9]], l: [[0, '#C3C6CB', .9], [.2, '#FBFBFC', 1], [.5, '#D6D9DD', .9], [.8, '#FFFFFF', 1], [1, '#B9BDC3', .9]], b: [[0, '#FFFFFF', 1], [.1, '#CDD0D4', .9], [.35, '#F6F7F8', .95], [.55, '#FFFFFF', 1], [.75, '#C6C9CE', .9], [.9, '#EEF0F2', .95], [1, '#FFFFFF', 1]], d: [['#FFFFFF', 1, '#D6D9DD', .9], ['#FBFBFC', 1, '#C6C9CE', .9], ['#CDD0D4', .9, '#FFFFFF', 1], ['#FFFFFF', 1, '#CDD0D4', .9]] },
    dk: { t: [[0, '#F4F5F7', 1], [.22, '#9A9EA6', 1], [.5, '#2A2C31', 1], [.8, '#C9CCD1', 1], [1, '#3A3C42', 1]], r: [[0, '#2A2C31', 1], [.35, '#D9DBDF', 1], [.62, '#55585F', 1], [1, '#16171A', 1]], l: [[0, '#1A1B1F', 1], [.38, '#6A6D74', 1], [.66, '#E6E8EB', 1], [1, '#3A3C42', 1]], b: [[0, '#D2D5DA', 1], [.18, '#45474D', 1], [.48, '#8D9198', 1], [.64, '#F2F3F5', 1], [.84, '#24262B', 1], [1, '#6A6D74', 1]], d: [['#F2F3F5', 1, '#5A5D64', 1], ['#C9CCD1', 1, '#2A2C31', 1], ['#3A3C42', 1, '#B4B7BD', 1], ['#8D9198', 1, '#1E1F23', 1]] },
    rd: { t: [[0, '#FFE1E4', 1], [.22, '#F2545E', 1], [.5, '#8E0A13', 1], [.8, '#FF9AA2', 1], [1, '#A30C16', 1]], r: [[0, '#8E0A13', 1], [.35, '#FFB3B8', 1], [.62, '#C40F22', 1], [1, '#6E070E', 1]], l: [[0, '#6E070E', 1], [.38, '#D3111D', 1], [.66, '#FFC2C6', 1], [1, '#9A0B14', 1]], b: [[0, '#FFC2C6', 1], [.18, '#A30C16', 1], [.48, '#E7131B', 1], [.64, '#FFE1E4', 1], [.84, '#7A0810', 1], [1, '#D3111D', 1]], d: [['#FFE1E4', 1, '#C40F22', 1], ['#FF9AA2', 1, '#8E0A13', 1], ['#9A0B14', 1, '#FF8A92', 1], ['#E7131B', 1, '#6E070E', 1]] }
  };
  const slabEdgeOld = (p, id, pal) => {
    const G = GS[pal], O = octR(p.r[0], p.r[1], p.r[2], p.r[3], p.c), F = FI(p), dkp = pal === 'dk' || pal === 'rd';
    const lg = (gid, a, b, c, d, st) => `<linearGradient id="${gid}" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${st.map(([o, cc, al]) => `<stop offset="${o}" stop-color="${cc}" stop-opacity="${al}"/>`).join('')}</linearGradient>`;
    let defs = lg(`t${id}`, 0, 0, 0, 1, G.t) + lg(`r${id}`, 0, 0, 1, 0, G.r) + lg(`l${id}`, 0, 0, 1, 0, G.l) + lg(`b${id}`, 0, 0, 0, 1, G.b);
    G.d.forEach(([c1, a1, c2, a2], i) => { defs += lg(`d${i}${id}`, 0, 0, 1, 1, [[0, c1, a1], [1, c2, a2]]); });
    defs += `<radialGradient id="gg${id}"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;
    const fo = ['t', 'd1', 'r', 'd2', 'b', 'd3', 'l', 'd0'];
    let v = '';
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; v += `<polygon points="${pts([O[i], O[j], F[j], F[i]])}" fill="url(#${fo[i]}${id})"/>`; }
    if (p.tint && !dkp) v += `<path d="M${pts(O)}Z M${pts(F)}Z" fill-rule="evenodd" fill="${p.tint}" fill-opacity="${p.ta}"/>`;
    const M = O.map((q, i) => [(q[0] + F[i][0]) / 2, (q[1] + F[i][1]) / 2]);
    v += `<polygon points="${pts(M)}" fill="none" stroke="#FFFFFF" stroke-opacity="${dkp ? .35 : .6}" stroke-width=".7"/>`
      + `<polygon points="${pts(O)}" fill="none" stroke="${dkp ? '#000' : '#7E828A'}" stroke-opacity="${dkp ? .55 : .38}" stroke-width="1.8"/>`
      + `<polygon points="${pts(octR(p.r[0] + .9, p.r[1] + .9, p.r[2] - .9, p.r[3] - .9, p.c - .4))}" fill="none" stroke="#FFFFFF" stroke-opacity=".95" stroke-width="1"/>`
      + `<polygon points="${pts(F)}" fill="none" stroke="${dkp ? '#000' : '#565A62'}" stroke-opacity="${dkp ? .6 : .42}" stroke-width="2.2"/>`
      + `<polygon points="${pts(F)}" fill="none" stroke="#FFFFFF" stroke-opacity=".95" stroke-width="1"/>`
      + O.map((q, i) => `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(F[i][0])}" y2="${f1(F[i][1])}" stroke="#FFFFFF" stroke-opacity=".85" stroke-width=".8"/>`).join('');
    const [x1, y1, x2, y2] = p.r, w = x2 - x1, h = y2 - y1, gl = (cx, cy, rx, ry, o) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gg${id})" opacity="${o}"/>`;
    v += gl(x1 + p.c * .45, y1 + p.c * .45, 16, 16, 1) + gl(x2 - p.c * .45, y1 + p.c * .45, 12, 12, .9) + gl(x1 + w * .3, y1 + p.t * .4, w * .22, 3, .95) + gl(x2 - p.s * .45, y1 + h * .35, 3, h * .2, .85) + gl(x1 + p.s * .5, y1 + h * .5, 3, h * .25, .65) + gl(x1 + w * .4, y2 - p.b * .42, w * .3, 3, .9) + gl(x1 + w * .76, y2 - p.b * .4, w * .12, 2.5, .8);
    const star = (cx, cy, r, o) => `<g opacity="${o}"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(r * .32)}" ry="${f1(r * .32)}" fill="url(#gg${id})"/><path d="M${f1(cx - r)} ${f1(cy)}H${f1(cx + r)}M${f1(cx)} ${f1(cy - r * .7)}V${f1(cy + r * .7)}" stroke="#FFFFFF" stroke-width=".9" stroke-linecap="round" stroke-opacity=".9"/><path d="M${f1(cx - r * .35)} ${f1(cy - r * .35)}L${f1(cx + r * .35)} ${f1(cy + r * .35)}M${f1(cx + r * .35)} ${f1(cy - r * .35)}L${f1(cx - r * .35)} ${f1(cy + r * .35)}" stroke="#FFFFFF" stroke-width=".6" stroke-linecap="round" stroke-opacity=".7"/></g>`;
    v += star(x1 + p.c * .55, y1 + p.c * .3, 22, 1) + star(x2 - p.c * .3, y1 + p.c * .62, 14, .85) + star(x1 + w * .62, y2 - p.b * .45, 18, .9) + star(x2 - p.s * .5, y1 + h * .58, 11, .7) + star(x1 + p.s * .5, y1 + h * .22, 9, .6);
    return `<defs>${defs}</defs>${v}`;
  };
  const slabEdge = (p, id, pal) => {
    const O = octR(p.r[0], p.r[1], p.r[2], p.r[3], p.c), F = FI(p), dk = pal === 'dk' || pal === 'rd';
    const [x1, y1, x2, y2] = p.r, w = x2 - x1, h = y2 - y1;
    const lerp = k => O.map((q, i) => [q[0] + (F[i][0] - q[0]) * k, q[1] + (F[i][1] - q[1]) * k]);
    const base = pal === 'dk' ? '#1C1D21' : pal === 'rd' ? '#9E0B15' : null, hl = pal === 'rd' ? '#FFD6DA' : '#FFFFFF';
    const A = dk ? [.2, .3, .1, .16, .22, .16, .14, .32] : [.42, .55, .24, .34, .5, .32, .34, .62];
    let v = `<defs><radialGradient id="gg${id}"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>`;
    const ring = `M${pts(O)}Z M${pts(F)}Z`;
    if (base) v += `<path d="${ring}" fill-rule="evenodd" fill="${base}"/>`;
    else if (p.tint) v += `<path d="${ring}" fill-rule="evenodd" fill="${p.tint}" fill-opacity="${p.ta}"/>`;
    const Mid = lerp(.5);
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; v += `<polygon points="${pts([O[i], O[j], F[j], F[i]])}" fill="${hl}" fill-opacity="${A[i]}"/><polygon points="${pts([Mid[i], Mid[j], F[j], F[i]])}" fill="${dk ? '#000' : '#FFFFFF'}" fill-opacity="${dk ? .18 : .12}"/>`; }
    const L = (poly, col, o, sw) => `<polygon points="${pts(poly)}" fill="none" stroke="${col}" stroke-opacity="${o}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    v += L(O, dk ? '#000' : '#7A7F87', dk ? .6 : .4, 1.2) + L(lerp(.1), hl, .95, 1.1) + L(lerp(.48), hl, dk ? .55 : .85, .9) + L(lerp(.72), dk ? '#FFFFFF' : '#9EA2A9', dk ? .14 : .3, .8) + L(lerp(.94), hl, dk ? .5 : .9, .9) + L(F, dk ? '#000' : '#5E626A', dk ? .55 : .32, 1.4)
      + O.map((q, i) => `<line x1="${f1(q[0])}" y1="${f1(q[1])}" x2="${f1(F[i][0])}" y2="${f1(F[i][1])}" stroke="${hl}" stroke-opacity="${dk ? .7 : .95}" stroke-width=".8"/>`).join('');
    const gl = (cx, cy, rx, ry, o) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#gg${id})" opacity="${o}"/>`;
    v += gl(x1 + w * .32, y1 + p.t * .3, w * .2, 1.6, .95) + gl(x1 + w * .58, y2 - p.b * .3, w * .24, 1.8, .9) + gl(x2 - p.s * .3, y1 + h * .42, 1.6, h * .16, .75) + gl(x1 + p.s * .3, y1 + h * .3, 1.4, h * .12, .55) + gl(x1 + p.c * .5, y1 + p.c * .5, 7, 7, .9);
    return v;
  };
  const faceRef2 = (p, bg) => { const F = FI(p), x = F[7][0], y = F[0][1], w = F[2][0] - x, h = F[4][1] - y; return `<div class="rface${p.dk ? ' dk' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;clip-path:polygon(${F.map(q => f1(q[0] - x) + 'px ' + f1(q[1] - y) + 'px').join(',')});background:${bg}"><i class="rsh"></i><i class="rsw" style="animation-delay:${(p.r[0] / 1280 * 2.4).toFixed(2)}s"></i></div>`; };
  const reflRef2 = (p, id) => { const [x1, y1, x2, y2] = p.r; return SV(`<defs><linearGradient id="rf${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y2}" x2="0" y2="${y2 + 80}"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="rm${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720"><rect x="0" y="${y2}" width="1280" height="200" fill="url(#rf${id})"/></mask></defs><g mask="url(#rm${id})"><g transform="translate(0,${2 * y2 + 3}) scale(1,-1)"><polygon points="${pts(octR(x1, y1, x2, y2, p.c))}" fill="${p.base}"/><polygon points="${pts(FI(p))}" fill="${p.face}"/>${slabEdge(p, id + 'f', p.pal)}</g></g>`); };
  const INV2 = '<g class="dinv" style="display:none"><circle r="12" fill="#FF2A36" fill-opacity=".32" filter="url(#wbl)"/><circle r="5" fill="#FF2A36"/><circle r="2.2" fill="#FFFFFF"/></g>';
  const TR = 70;
  const LOVAL = '<ellipse rx="7" ry="3.9" fill="none" stroke="#0E0E10" stroke-opacity=".45" stroke-width="3.6"/><ellipse class="lkc" rx="7" ry="3.9" fill="none" stroke-width="1.9"/>';
  const LBAR = '<rect x="-7.2" y="-1.7" width="14.4" height="3.4" rx="1.7" fill="#0E0E10" fill-opacity=".45"/><rect class="lkf" x="-6.6" y="-1" width="13.2" height="2" rx="1"/>';
  const grad = st => 'linear-gradient(90deg,' + st.map(([p, c]) => `${c} ${p}%`).join(',') + ')';
  const UNDER = '<div class="csh"></div>' + SV(
    `<polygon points="${pts(GT)}" fill="#0A0A0C" fill-opacity=".74"/>`
    + facets('fill="#141519" fill-opacity=".66"', [0.3, 0.46, 0.14, 0.08, 0.02, 0.1, 0.24, 0.42], 0.15)
    + `<polygon points="${pts(GI)}" fill="#08080A" fill-opacity=".86"/>`);
  const litSvg = (st, id) => SV(`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="1250" y2="0">${st.map(([p, c]) => `<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>`
    + facets(`fill="url(#${id})" fill-opacity=".46"`, [0.66, 0.9, 0.46, 0.3, 0.12, 0.36, 0.58, 0.86], 0.08));
  const GLI = (x, y, w, h, o) => `<i class="cgl" style="left:${f1(x)}px;top:${f1(y)}px;width:${f1(w)}px;height:${f1(h)}px;opacity:${o}"></i>`;
  const OVER = `<div class="cfx" style="clip-path:${FACECP}"><div class="cfr"></div><div class="ctop"></div><div class="csp"></div><div class="csw"></div>`
    + [[180, 130, 1], [330, 44, .8], [820, 210, .55], [1000, 40, .6]].map(([x, w, o]) => `<i class="cst" style="left:${x}px;width:${w}px;opacity:${o}"></i>`).join('')
    + `<div class="crim" style="left:${CX0 + CBV}px;top:${CY0 + CBV}px;width:${CW - 2 * CBV}px;height:${CHH - 2 * CBV}px"></div></div>`
    + SV(`<defs><linearGradient id="gedge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".25"/></linearGradient></defs>`
      + `<polygon points="${pts(GT)}" fill="none" stroke="#FFFFFF" stroke-opacity=".22" stroke-width=".9"/>`
      + `<polygon points="${pts(GB)}" fill="none" stroke="#FFFFFF" stroke-opacity=".26" stroke-width="1"/>`
      + `<polygon points="${pts(GI2)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1"/>`
      + `<polygon points="${pts(GI)}" fill="none" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.1"/><polygon points="${pts(oct(CW, CHH, CC, CBV + 1))}" fill="none" stroke="#5CC8FF" stroke-opacity=".32" stroke-width=".8"/><polygon points="${pts(oct(CW, CHH, CC, CBV - 1))}" fill="none" stroke="#FF5A6E" stroke-opacity=".28" stroke-width=".8"/>`
      + GO.map((p, i) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(GI[i][0])}" y2="${f1(GI[i][1])}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width=".9"/>`).join('')
      + `<polygon points="${pts(GO)}" fill="none" stroke="url(#gedge)" stroke-width="1.4"/>`)
    + GLI(210, 8, 380, 28, .95) + GLI(720, 10, 190, 22, .8) + GLI(CX0 + CC / 2 - 26, CY0 + CC / 2 - 26, 52, 52, 1) + GLI(CX0 + CW - CC / 2 - 30, CY0 + CC / 2 - 30, 60, 60, 1)
    + GLI(4, 150, 28, 280, .5) + GLI(360, 688, 300, 18, .35);

  const CSS = `
:host{display:block;position:absolute;inset:0;overflow:hidden;font-family:Inter,Arial,sans-serif}
.fit{position:absolute;inset:0;overflow:hidden}
.fit.wc{inset:0 0 76px 0}
.stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0}
.face,.bevlit,.over,.ghost,.burn,.panes,.devs,.pops,.pane,.prest,.pfill,.grain,.psh{position:absolute;inset:0;pointer-events:none}
.cs{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.csh{position:absolute;left:50px;right:50px;top:70px;bottom:-8px;border-radius:48px;background:rgba(12,12,18,.45);filter:blur(30px);pointer-events:none}
.bclear{position:absolute;border-radius:34px;box-shadow:inset 0 0 96px 10px rgba(255,255,255,.3),inset 0 0 16px rgba(255,255,255,.5);pointer-events:none}
.grain{mix-blend-mode:overlay;background-size:160px 160px;opacity:.05}
.emb{position:absolute;top:0;bottom:0;width:300px;margin-left:-150px;pointer-events:none;mix-blend-mode:screen;opacity:0;background:linear-gradient(90deg,rgba(255,206,180,0),rgba(255,214,190,.36) 50%,rgba(255,206,180,0))}
.prest{background:rgba(255,255,255,.045)}
.psh{background:linear-gradient(118deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.32) 37%,rgba(255,255,255,0) 44%),linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 22%)}
.lab{position:absolute;white-space:nowrap}
.lab.c{transform:translateX(-50%);text-align:center}
.lab .a{font:700 14px/1.2 Inter,sans-serif;letter-spacing:.06em}
.lab .n{margin-top:6px;font:600 17px/1.2 Inter,sans-serif;letter-spacing:-.01em}
.lab .s{margin-top:2px;font:400 14px/1.3 Inter,sans-serif}
.lab .v{margin-top:8px;font:700 26px/1 Inter,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.lab.big .a{display:flex;align-items:baseline;gap:14px;font:700 30px/1 Inter,sans-serif;letter-spacing:.02em}
.lab.c.big .a{justify-content:center}
.lab.big .a .v{margin:0;font-size:30px}
.lab.big .s{margin-top:8px;font-size:15px}
.dv{position:absolute;pointer-events:auto;rotate:var(--r,0deg);transition:filter .7s}
.tap{cursor:pointer}
.f-blk{--fin:linear-gradient(140deg,#5C5E64 0%,#1A1B1E 22%,#45474D 48%,#111214 74%,#36383D 100%)}
.f-ti{--fin:linear-gradient(140deg,#E6E1D8 0%,#9D978F 24%,#DCD6CD 48%,#89847C 74%,#C7C1B9 100%)}
.f-sil{--fin:linear-gradient(140deg,#FFFFFF 0%,#C3C6CB 24%,#F2F3F5 48%,#ABAEB4 74%,#E4E6E9 100%)}
.fr{position:absolute;inset:0;box-sizing:border-box;background:var(--fin);box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),inset 0 -1px 1px rgba(0,0,0,.45),0 30px 46px -18px rgba(0,0,0,.72),0 6px 12px -6px rgba(0,0,0,.5)}
.sc{position:relative;width:100%;height:100%;box-sizing:border-box;border:0 solid #050506;overflow:hidden;background:linear-gradient(180deg,#17181C,#0A0B0D)}
.gl{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(125deg,rgba(255,255,255,.15),rgba(255,255,255,0) 34%);pointer-events:none}
.bn{position:absolute;background:var(--fin);border-radius:2px;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3)}
.ph .fr{border-radius:calc(var(--u)*17);padding:calc(var(--u)*1.1)}
.ph .sc{border-width:calc(var(--u)*2.3);border-radius:calc(var(--u)*15.9)}
.ph .bn{width:calc(var(--u)*1.2)}
.ph .bn.l{left:calc(var(--u)*-.7)}
.ph .bn.r{right:calc(var(--u)*-.7)}
.tb .fr{border-radius:20px;padding:2.5px}
.tb .sc{border-width:9px;border-radius:17.5px}
.halo{position:absolute;left:-35%;right:-35%;top:-12%;bottom:-12%;background:radial-gradient(closest-side, rgba(255,40,52,.42), rgba(255,40,52,0));opacity:0;transition:opacity .9s;pointer-events:none}
.hw .halo{background:radial-gradient(closest-side, rgba(255,255,255,.45), rgba(255,255,255,0))}
.dv.hot .halo{opacity:1;transition:opacity .25s}
.glow{position:absolute;inset:0;background:radial-gradient(130% 60% at 50% 108%, rgba(231,19,27,.6), rgba(231,19,27,0) 70%);opacity:0;transition:opacity .9s}
.dv.hot .glow{opacity:1;transition:opacity .25s}
.isl{position:absolute;top:calc(var(--u)*4);left:50%;width:calc(var(--u)*28);height:calc(var(--u)*7.5);margin-left:calc(var(--u)*-14);border-radius:99px;background:#000;z-index:2}
.bt{position:absolute;top:calc(var(--u)*5.4);right:calc(var(--u)*9);width:calc(var(--u)*9);height:calc(var(--u)*4.4);border-radius:calc(var(--u)*1.2);box-shadow:inset 0 0 0 calc(var(--u)*.6) rgba(255,255,255,.6);background:linear-gradient(90deg,#fff 70%,transparent 70%);background-clip:content-box;padding:calc(var(--u)*.9);box-sizing:border-box}
.sb{position:absolute;top:calc(var(--u)*5);left:calc(var(--u)*9);font:600 calc(var(--u)*5.4)/1 Inter,sans-serif;color:#fff}
.ls{position:absolute;inset:0;overflow:hidden;transition:filter .6s}
.dv:not(.on) .ls{filter:brightness(.4) saturate(.5)}
.lsd{position:absolute;left:0;right:0;top:calc(var(--u)*19);text-align:center;font:500 calc(var(--u)*5.2)/1 Inter,sans-serif;color:rgba(255,255,255,.82);white-space:nowrap}
.lst{position:absolute;left:0;right:0;top:calc(var(--u)*25);text-align:center;font:600 calc(var(--u)*27)/1 Inter,sans-serif;letter-spacing:-.02em;color:rgba(255,255,255,.94)}
.tb .lsd{top:calc(var(--u)*9)}
.tb .lst{top:calc(var(--u)*15);font-size:calc(var(--u)*22)}
.wdg{position:absolute;left:50%;top:calc(var(--u)*57);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.4);padding:calc(var(--u)*2.4) calc(var(--u)*5);border-radius:calc(var(--u)*5);background:rgba(255,255,255,.1);white-space:nowrap}
.wk{font:500 calc(var(--u)*3.8)/1 Inter,sans-serif;color:rgba(255,255,255,.7)}
.wv{font:700 calc(var(--u)*7)/1 Inter,sans-serif;color:#fff;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.nl{position:absolute;left:calc(var(--u)*4.5);right:calc(var(--u)*4.5);top:calc(var(--u)*82);display:flex;flex-direction:column;gap:calc(var(--u)*2.4)}
.nf{flex:none;display:flex;gap:calc(var(--u)*3);align-items:flex-start;box-sizing:border-box;padding:calc(var(--u)*3.6);border-radius:calc(var(--u)*6.4);background:rgba(78,80,88,.55);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08);max-height:calc(var(--u)*36);overflow:hidden;transition:max-height .55s cubic-bezier(.2,.8,.2,1),padding .55s cubic-bezier(.2,.8,.2,1),margin .55s cubic-bezier(.2,.8,.2,1),opacity .45s,transform .55s cubic-bezier(.2,.8,.2,1),background 1.6s}
.nf.new{max-height:0;padding-top:0;padding-bottom:0;margin-bottom:calc(var(--u)*-2.4);opacity:0;transform:scale(.94) translateY(calc(var(--u)*-4))}
.nf.hl{background:rgba(231,19,27,.42);transition:max-height .55s cubic-bezier(.2,.8,.2,1),padding .55s,margin .55s,opacity .45s,transform .55s,background .2s}
.nic{flex:none;width:calc(var(--u)*11);height:calc(var(--u)*11);border-radius:calc(var(--u)*2.8);background:#E7131B;display:flex;align-items:center;justify-content:center}
.nic img{width:60%;height:auto;display:block}
.nb{min-width:0;flex:1;display:flex;flex-direction:column;gap:calc(var(--u)*1.2)}
.nr{display:flex;align-items:baseline;gap:calc(var(--u)*2)}
.nt1{flex:1;min-width:0;font:600 calc(var(--u)*5.3)/1.2 Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ntm{flex:none;font:400 calc(var(--u)*4.3)/1 Inter,sans-serif;color:rgba(255,255,255,.55);white-space:nowrap}
.nt2{font:400 calc(var(--u)*5.2)/1.3 Inter,sans-serif;color:rgba(255,255,255,.9);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nt2 b{font-weight:700;color:#FF5A64}
.hi{position:absolute;left:50%;bottom:calc(var(--u)*2.6);width:calc(var(--u)*34);height:calc(var(--u)*1.3);margin-left:calc(var(--u)*-17);border-radius:99px;background:rgba(255,255,255,.75)}
.tb .hi{width:calc(var(--u)*44);margin-left:calc(var(--u)*-22);bottom:calc(var(--u)*2)}
.av{border-radius:50%;object-fit:cover;display:block;flex:none}
.ini{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#60646C,#2A2C31);color:#fff;font-weight:600;letter-spacing:.02em}
.yh{position:absolute;top:calc(var(--u)*21);left:0;right:0;text-align:center;font:500 calc(var(--u)*5)/1 'Fragment Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#8D929B}
.yb{position:absolute;top:calc(var(--u)*30);left:0;right:0;text-align:center;font:700 calc(var(--u)*15)/1 Inter,sans-serif;letter-spacing:-.035em;color:#fff;font-variant-numeric:tabular-nums}
.yt{position:absolute;top:calc(var(--u)*49);left:0;right:0;text-align:center;font:500 calc(var(--u)*6)/1 Inter,sans-serif;color:#9A9EA6}
.yt b{color:#FF3B46;font-weight:600;font-variant-numeric:tabular-nums}
.yl{position:absolute;top:calc(var(--u)*61);left:calc(var(--u)*5);right:calc(var(--u)*5);height:calc(var(--u)*88);overflow:hidden;display:flex;flex-direction:column}
.row{display:flex;align-items:center;gap:calc(var(--u)*3.4);height:calc(var(--u)*22);flex:none;border-top:1px solid rgba(255,255,255,.07);overflow:hidden;padding:0 calc(var(--u)*2.4);border-radius:calc(var(--u)*3.4);box-sizing:border-box;transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background 1.6s}
.row.new{height:0;opacity:0}
.row.hl{background:rgba(231,19,27,.3);transition:height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,background .2s}
.row .av{width:calc(var(--u)*13);height:calc(var(--u)*13)}
.row .ini{font-size:calc(var(--u)*4.6)}
.rt{min-width:0;flex:1;display:flex;flex-direction:column;gap:calc(var(--u)*1.4)}
.r1{font:600 calc(var(--u)*6.2)/1.1 Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r2{font:400 calc(var(--u)*5.2)/1.1 Inter,sans-serif;color:#9A9EA6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ra{font:700 calc(var(--u)*6.8)/1 Inter,sans-serif;color:#FF3B46;font-variant-numeric:tabular-nums}
.ybars{position:absolute;left:calc(var(--u)*9);right:calc(var(--u)*9);bottom:calc(var(--u)*11);height:calc(var(--u)*22);display:flex;align-items:flex-end;gap:calc(var(--u)*1.6)}
.ybars i{flex:1;background:rgba(255,255,255,.16);border-radius:calc(var(--u)*.8);transition:height .9s cubic-bezier(.2,.8,.2,1)}
.ybars i:last-child{background:#E7131B}
.ycap{position:absolute;left:calc(var(--u)*9);bottom:calc(var(--u)*36);font:500 calc(var(--u)*4.4)/1 'Fragment Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#6E737B}
svg.wr{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.devs{z-index:1}.over{z-index:2}.pops{z-index:3}.cap{z-index:4}
.wa{transition:opacity 1s}
.pop{position:absolute;display:flex;gap:9px;align-items:flex-start;box-sizing:border-box;padding:10px 12px 11px 10px;border-radius:15px;background:rgba(32,34,40,.9);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.2),inset 0 1px 0 rgba(255,255,255,.12),0 16px 34px -12px rgba(0,0,0,.7);opacity:0;transform:translateY(10px) scale(.84);transform-origin:50% 0;transition:transform .55s cubic-bezier(.2,.8,.2,1),opacity .35s}
.pop.s{opacity:1;transform:none}
.pic{flex:none;width:24px;height:24px;border-radius:7px;background:#E7131B;display:flex;align-items:center;justify-content:center}
.pic img{width:62%;height:auto;display:block}
.pbd{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.prw{display:flex;align-items:baseline;gap:8px}
.pt1{flex:1;min-width:0;font:600 11.5px/1.25 Inter,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ptm{flex:none;font:400 10px/1 Inter,sans-serif;color:rgba(255,255,255,.55)}
.pt2{font:400 12.5px/1.3 Inter,sans-serif;color:rgba(255,255,255,.9);text-wrap:pretty}
.pt2 b{font-weight:700;font-size:14px;color:#FF5A64}
.cap{position:absolute;display:flex;align-items:center;gap:12px;padding:8px 18px 8px 8px;border-radius:99px;background:rgba(252,252,253,.84);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),0 0 0 1px rgba(20,22,30,.12),0 14px 30px -14px rgba(20,22,30,.5);white-space:nowrap;pointer-events:none}
.cap.c{transform:translateX(-50%)}
.cap .ck{flex:none;font:500 11px/1 'Fragment Mono',monospace;letter-spacing:.1em;color:#fff;background:#0E0E10;padding:7px 10px;border-radius:99px}
.cap .cm{font:600 16px/1.2 Inter,sans-serif;letter-spacing:-.01em;color:#0E0E10;transition:opacity .25s}
.cap .cm b{color:#E7131B}
.cap.sw .cm{opacity:0}
.cfx{position:absolute;inset:0;pointer-events:none}
.cfr{position:absolute;inset:0;background:rgba(255,255,255,.07)}
.ctop{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,0) 20%),linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,0) 12%)}
.cst{position:absolute;top:-30%;bottom:-30%;transform:rotate(24deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.3) 50%,rgba(255,255,255,0));filter:blur(12px)}
.csp{position:absolute;inset:0;background:radial-gradient(55% 45% at 16% 0%,rgba(255,255,255,.2),rgba(255,255,255,0) 70%),radial-gradient(40% 30% at 92% 100%,rgba(255,255,255,.1),rgba(255,255,255,0) 70%)}
.csw{position:absolute;top:-25%;bottom:-25%;left:-320px;width:260px;transform:rotate(22deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.2) 50%,rgba(255,255,255,0));filter:blur(10px);animation:csw 9s cubic-bezier(.45,0,.2,1) infinite}
@keyframes csw{0%{left:-320px}38%,100%{left:1420px}}
.crim{position:absolute;border-radius:30px;box-shadow:inset 0 0 28px rgba(255,255,255,.12),inset 0 0 3px rgba(255,255,255,.32)}
.cgl{position:absolute;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,rgba(255,255,255,1),rgba(255,255,255,0))}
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
.scn{flex:1;min-width:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;touch-action:none;cursor:pointer;user-select:none}
.tab{display:flex;flex-direction:column;gap:10px;min-width:0}
.tab .hd{display:flex;align-items:baseline;gap:8px;min-width:0}
.tab .n{flex:none;font:500 11px/1 'Fragment Mono',monospace;letter-spacing:.08em;color:#9A9DA4;transition:color .3s}
.tab .l{min-width:0;font:600 14px/1.2 Inter,sans-serif;color:#8A8D94;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .3s}
.tab:hover .l,.tab.cur .l{color:#0E0E10}
.tab.cur .n{color:#E7131B}
.tab .bar{position:relative;display:block;height:3px;border-radius:2px;background:#E6E7EA;overflow:hidden}
.tab .bar b{position:absolute;left:0;top:0;bottom:0;width:0;background:#E7131B;border-radius:2px}
.prf .dv:not(.on) .ls{filter:brightness(.62) saturate(.7)}
.who{position:absolute;top:calc(var(--u)*22);left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*3)}
.who .av{width:calc(var(--u)*36);height:calc(var(--u)*36);box-shadow:0 0 0 calc(var(--u)*1.2) rgba(255,255,255,.16);transition:box-shadow .9s}
.who .ini{font-size:calc(var(--u)*12)}
.dv.hot .who .av{box-shadow:0 0 0 calc(var(--u)*1.6) #E7131B,0 0 calc(var(--u)*12) calc(var(--u)*2) rgba(231,19,27,.65);transition:box-shadow .25s}
.nm{font:600 calc(var(--u)*9)/1.1 Inter,sans-serif;color:#fff;letter-spacing:-.01em;white-space:nowrap;max-width:94%;overflow:hidden;text-overflow:ellipsis}
.rl{font:500 calc(var(--u)*5.6)/1 'Fragment Mono',monospace;letter-spacing:.1em;color:#8D929B;text-transform:uppercase;white-space:nowrap}
.pb{position:absolute;top:calc(var(--u)*92);left:0;right:0;display:flex;flex-direction:column;align-items:center}
.pl{font:500 calc(var(--u)*5.2)/1 'Fragment Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#8D929B}
.pv{margin-top:calc(var(--u)*3.4);font:700 calc(var(--u)*14)/1 Inter,sans-serif;letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums;transition:color .6s}
.pv.bump{color:#FF5A64}
.frm{margin-top:calc(var(--u)*6);display:flex;align-items:center;gap:calc(var(--u)*2.4);padding:calc(var(--u)*1.6) calc(var(--u)*4.4) calc(var(--u)*1.6) calc(var(--u)*1.6);border-radius:99px;background:rgba(231,19,27,.26);box-shadow:inset 0 0 0 .5px rgba(255,120,128,.55);opacity:0;transform:translateY(calc(var(--u)*3)) scale(.9);transition:opacity .4s,transform .5s cubic-bezier(.2,.8,.2,1)}
.frm.s{opacity:1;transform:none}
.frm .av{width:calc(var(--u)*9);height:calc(var(--u)*9)}
.frm .ini{font-size:calc(var(--u)*3.6)}
.frm span{font:600 calc(var(--u)*4.8)/1 Inter,sans-serif;color:#fff;white-space:nowrap}
.ch{position:absolute;left:12%;width:76%;top:calc(var(--u)*94);height:calc(var(--u)*40);clip-path:inset(-10% 44% -10% 0);transition:clip-path 1.5s cubic-bezier(.2,.8,.2,1)}
.dv.on .ch{clip-path:inset(-10% 0 -10% 0)}
.tb .who{top:calc(var(--u)*14);left:calc(var(--u)*12);right:auto;display:grid;grid-template-columns:auto auto;justify-items:start;align-items:center;column-gap:calc(var(--u)*6);row-gap:calc(var(--u)*2.4)}
.tb .who .av{grid-row:span 2;width:calc(var(--u)*30);height:calc(var(--u)*30)}
.tb .nm{align-self:end;max-width:none;font-size:calc(var(--u)*8)}
.tb .rl{align-self:start}
.tb .pb{top:calc(var(--u)*50);left:calc(var(--u)*12);right:calc(var(--u)*12);align-items:flex-start}
.tb .frm{position:absolute;right:0;bottom:0;margin:0}
.pf .halo{left:-55%;right:-55%;top:-55%;bottom:-55%}
.disc{position:absolute;inset:0;border-radius:50%;padding:calc(var(--u)*5.5);box-sizing:border-box;background:linear-gradient(150deg,rgba(255,255,255,.8) 0%,rgba(255,255,255,.22) 38%,rgba(255,255,255,.06) 62%,rgba(255,255,255,.55) 100%);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.85),0 0 0 1px rgba(10,12,16,.25),0 22px 34px -16px rgba(0,0,0,.75);transition:box-shadow .9s}
.disc .av{width:100%;height:100%;box-shadow:0 0 0 1px rgba(0,0,0,.35);transition:filter .6s}
.disc .ini{font-size:calc(var(--u)*30)}
.pf:not(.on) .disc .av{filter:saturate(.45) brightness(.72)}
.pf.on .disc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.85),0 0 0 calc(var(--u)*2.2) #E7131B,0 22px 34px -16px rgba(0,0,0,.75)}
.pf.hot .disc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 calc(var(--u)*3) #FF2A36,0 0 calc(var(--u)*34) calc(var(--u)*6) rgba(231,19,27,.6),0 22px 34px -16px rgba(0,0,0,.75);transition:box-shadow .25s}
.dgl{position:absolute;inset:calc(var(--u)*5.5);border-radius:50%;background:linear-gradient(140deg,rgba(255,255,255,.38),rgba(255,255,255,0) 42%);pointer-events:none}
.pfn{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);font:600 13px/1.2 Inter,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.chip{position:absolute;display:flex;align-items:center;gap:8px;padding:5px 13px 5px 5px;border-radius:99px;background:rgba(26,28,33,.9);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.22),inset 0 1px 0 rgba(255,255,255,.12),0 14px 28px -12px rgba(0,0,0,.7);white-space:nowrap;font:500 13px/1 Inter,sans-serif;color:#fff;opacity:0;transform:translate(-50%,-88%) scale(.9);transform-origin:50% 100%;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .35s}
.chip.s{opacity:1;transform:translate(-50%,-100%)}
.chip.side{transform:translate(-96%,-50%) scale(.92);transform-origin:100% 50%}
.chip.side.s{transform:translate(-100%,-50%)}
.chip b{font-weight:700;font-size:15px;color:#FF5A64}
.chip .av{width:24px;height:24px}
.chip .ini{font-size:10px}
.chip .pic{border-radius:50%}
.wt .fr{border-radius:calc(var(--u)*30);padding:calc(var(--u)*2.2)}
.wt .sc{border-width:calc(var(--u)*5);border-radius:calc(var(--u)*27)}
.band{position:absolute;left:17%;right:17%;height:calc(var(--u)*56);background:linear-gradient(90deg,#141518 0%,#34363C 28%,#26282D 72%,#111214 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 20px 30px -18px rgba(0,0,0,.7)}
.band.t{bottom:calc(100% - var(--u)*8);border-radius:calc(var(--u)*12) calc(var(--u)*12) calc(var(--u)*3) calc(var(--u)*3)}
.band.b{top:calc(100% - var(--u)*8);border-radius:calc(var(--u)*3) calc(var(--u)*3) calc(var(--u)*12) calc(var(--u)*12)}
.crn{position:absolute;right:calc(var(--u)*-4.5);top:calc(var(--u)*24);width:calc(var(--u)*6.5);height:calc(var(--u)*20);border-radius:calc(var(--u)*2.6);background:var(--fin);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.35)}
.wtm{position:absolute;top:calc(var(--u)*8);right:calc(var(--u)*13);font:600 calc(var(--u)*7)/1 Inter,sans-serif;color:#fff}
.wt .who{top:calc(var(--u)*13);gap:calc(var(--u)*2.6)}
.wt .who .av{width:calc(var(--u)*34);height:calc(var(--u)*34)}
.wt .nm{font-size:calc(var(--u)*8.6)}
.wt .pb{top:calc(var(--u)*64)}
.wt .pv{margin:0;font-size:calc(var(--u)*15)}
.lp .fr{border-radius:calc(var(--u)*3.6) calc(var(--u)*3.6) calc(var(--u)*1.2) calc(var(--u)*1.2);padding:calc(var(--u)*.5)}
.lp .sc{border-width:calc(var(--u)*2.6) calc(var(--u)*2.6) calc(var(--u)*3.8);border-radius:calc(var(--u)*3.2) calc(var(--u)*3.2) calc(var(--u)*.8) calc(var(--u)*.8)}
.lbase{position:absolute;left:-8%;right:-8%;top:calc(100% - 1px);height:calc(var(--u)*4.6);border-radius:calc(var(--u)*.6) calc(var(--u)*.6) calc(var(--u)*6) calc(var(--u)*6)/calc(var(--u)*.6) calc(var(--u)*.6) calc(var(--u)*3.4) calc(var(--u)*3.4);background:linear-gradient(180deg,#FBFBFC 0%,#D4D6DA 30%,#9DA0A7 100%);box-shadow:0 24px 30px -16px rgba(0,0,0,.75),inset 0 1px 0 #FFFFFF}
.lbase::after{content:"";position:absolute;left:41%;right:41%;top:0;height:calc(var(--u)*1.7);border-radius:0 0 calc(var(--u)*1.6) calc(var(--u)*1.6);background:linear-gradient(180deg,#9DA0A7,#C3C6CB)}
.cam{position:absolute;top:calc(var(--u)*1.4);left:50%;width:calc(var(--u)*1.1);height:calc(var(--u)*1.1);margin-left:calc(var(--u)*-.55);border-radius:50%;background:#1E1F23;box-shadow:0 0 0 calc(var(--u)*.3) #2A2C31}
.lp .who,.mn .who{top:calc(var(--u)*5);left:calc(var(--u)*5);right:auto;display:grid;grid-template-columns:auto auto;justify-items:start;align-items:center;column-gap:calc(var(--u)*2.6);row-gap:calc(var(--u)*1.2)}
.lp .who .av{grid-row:span 2;width:calc(var(--u)*10);height:calc(var(--u)*10);box-shadow:0 0 0 calc(var(--u)*.5) rgba(255,255,255,.16)}
.lp .nm{align-self:end;max-width:none;font-size:calc(var(--u)*4.6)}
.lp .rl{align-self:start;font-size:calc(var(--u)*2.7)}
.lp .pb{top:calc(var(--u)*20);left:calc(var(--u)*5);right:auto;align-items:flex-start}
.lp .pl{font-size:calc(var(--u)*2.7)}
.lp .pv{margin-top:calc(var(--u)*1.8);font-size:calc(var(--u)*10)}
.lp .frm{margin-top:calc(var(--u)*3.4)}
.lbr{position:absolute;right:calc(var(--u)*5);bottom:calc(var(--u)*5);width:38%;height:calc(var(--u)*24);display:flex;align-items:flex-end;gap:calc(var(--u)*1)}
.lbr i{flex:1;background:rgba(255,255,255,.16);border-radius:calc(var(--u)*.5)}
.lbr i:last-child{background:#E7131B}
.mn .fr{border-radius:calc(var(--u)*3.4);padding:calc(var(--u)*.6)}
.mn .sc{border-width:calc(var(--u)*2.6);border-radius:calc(var(--u)*2.6)}
.stand{position:absolute;left:43%;width:14%;top:calc(100% - 2px);height:calc(var(--u)*19);background:linear-gradient(90deg,#8D9198,#E8E9EC 42%,#ABAEB4 72%,#8D9198)}
.foot{position:absolute;left:31%;right:31%;top:calc(100% + var(--u)*17);height:calc(var(--u)*3.2);border-radius:calc(var(--u)*1.6) calc(var(--u)*1.6) calc(var(--u)*.8) calc(var(--u)*.8);background:linear-gradient(180deg,#F4F5F7,#9DA0A7);box-shadow:0 12px 18px -8px rgba(0,0,0,.75)}
.mn .who .av{grid-row:span 2;width:calc(var(--u)*12);height:calc(var(--u)*12)}
.mn .nm{align-self:end;max-width:none;font-size:calc(var(--u)*6)}
.mn .rl{align-self:start;font-size:calc(var(--u)*3.6)}
.mn .ch{left:6%;width:88%;top:calc(var(--u)*22);height:calc(var(--u)*30)}
.tb .yh{top:calc(var(--u)*13);left:calc(var(--u)*7);right:auto;text-align:left;font-size:calc(var(--u)*3.8)}
.tb .yb{top:calc(var(--u)*19);left:calc(var(--u)*7);right:auto;text-align:left;font-size:calc(var(--u)*11)}
.tb .yt{top:calc(var(--u)*32);left:calc(var(--u)*7);right:auto;text-align:left;font-size:calc(var(--u)*4.4)}
.tb .ybars{left:auto;right:calc(var(--u)*7);width:calc(var(--u)*44);top:calc(var(--u)*14);bottom:auto;height:calc(var(--u)*21)}
.tb .ycap{display:none}
.tb .yl{top:calc(var(--u)*40);left:calc(var(--u)*5);right:calc(var(--u)*5);height:calc(var(--u)*40)}
.tb .row{height:calc(var(--u)*20)}
.tb .row.new{height:0}
.tb .row .av{width:calc(var(--u)*11);height:calc(var(--u)*11)}
.tb .r1{font-size:calc(var(--u)*5)}
.tb .r2{font-size:calc(var(--u)*4.2)}
.tb .ra{font-size:calc(var(--u)*5.6)}
.rv .dv{opacity:0;scale:.82;translate:0 16px;transition:opacity .7s,scale .9s cubic-bezier(.2,.8,.2,1),translate .9s cubic-bezier(.2,.8,.2,1),filter .7s}
.rv .dv.vis{opacity:1;scale:1;translate:0 0}
.bw{transition:opacity .8s}
.rv .bw{opacity:0}
.rv .bw.vis{opacity:1}
.pgrp,.slab{position:absolute;inset:0;pointer-events:none}
.lk{opacity:0;transform:scale(.2);transform-box:fill-box;transform-origin:center;transition:opacity .16s,transform .38s cubic-bezier(.2,1.6,.4,1)}
.lk.on{opacity:1;transform:none}
.lk.on.red{transform:scale(1.12)}
.lkc{stroke:#DCDEE2;transition:stroke .25s}
.lkf{fill:#DCDEE2;transition:fill .25s}
.lk.red .lkc{stroke:#FF2A36}
.lk.red .lkf{fill:#FF2A36}
.nt .lk,.nt .lkc,.nt .lkf{transition:none!important}
.chm .whl,.chm .wiv,.chm .wcr,.chm .bw{stroke-opacity:0}
.lnx .bw{stroke-opacity:0}
.studio{position:absolute;inset:0;background:radial-gradient(60% 50% at 50% 8%,rgba(255,255,255,.95),rgba(255,255,255,0) 70%),linear-gradient(180deg,#F1F1F3 0%,#E9E9EC 56%,#DDDDE0 84%,#E7E7EA 100%)}
.ref .face{clip-path:none!important}
.rface{position:absolute;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -1px 0 rgba(255,255,255,.5),inset 12px 0 18px -12px rgba(60,64,72,.12),inset -10px 0 16px -10px rgba(255,255,255,.6),inset 0 14px 18px -14px rgba(255,255,255,.7)}
.rface.dk{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 12px 0 18px -12px rgba(255,255,255,.06),inset -12px 0 18px -12px rgba(255,255,255,.05)}
.ref .pf .halo{display:none}
.ref .pf.hot .disc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 calc(var(--u)*2.4) #E7131B,0 0 calc(var(--u)*10) rgba(231,19,27,.35),0 18px 28px -16px rgba(0,0,0,.55)}
.ref .pf.on .disc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 calc(var(--u)*2.2) #E7131B,0 18px 28px -16px rgba(0,0,0,.55)}
.ref .pf .disc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 1px rgba(10,12,16,.25),0 18px 28px -16px rgba(0,0,0,.55)}
.rsh{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(112deg,rgba(255,255,255,0) 26%,rgba(255,255,255,.3) 36%,rgba(255,255,255,0) 46%),linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,0) 22%)}
.rface.dk .rsh{opacity:.4}
.rsw{position:absolute;top:-10%;bottom:-10%;left:-60%;width:38%;transform:skewX(-16deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.42) 50%,rgba(255,255,255,0));animation:rsw 7s cubic-bezier(.45,0,.2,1) infinite;pointer-events:none}
.rface.dk .rsw{opacity:.35}
@keyframes rsw{0%{left:-60%}40%,100%{left:130%}}
.ref .lab .a{font-size:16px;letter-spacing:.05em}
.ref .lab .n{margin-top:4px;font:700 21px/1.2 Inter,sans-serif;letter-spacing:-.01em}
.ref .lab .s{margin-top:3px;font-size:16px}
.ref .pfn{font-size:15px;font-weight:700;color:#111214}
.ref .pf:not(.on) .disc .av{filter:none}
.ref .tap.pf .disc{background:linear-gradient(150deg,#B4B7BD 0%,#45474D 30%,#16171A 62%,#8D9198 100%)}
.ref .chip{font-size:15px;padding:6px 15px 6px 6px}
.ref .chip .av,.ref .chip .pic{width:26px;height:26px}
.ref .chip.side{font-size:13px;padding:5px 12px 5px 5px;gap:7px}
.ref .chip.side b{font-size:13px}
.ref .chip.side .pic{width:22px;height:22px}
.ref .cap .cm{font-size:17px}
.ref .cap .ck{font-size:12px;padding:8px 12px}
.solo .slab>.csh,.solo .slab>.cs,.solo .bevlit,.solo .over,.solo .burn,.solo .grain{display:none}
.pal .pfn{color:#0E0E10;text-shadow:none}
.lt .sb,.lt .yb,.lt .r1{color:#0E0E10}
.lt .yh,.lt .yt,.lt .r2,.lt .ycap{color:#6E737B}
.lt .yt b,.lt .ra{color:#E7131B}
.lt .bt{box-shadow:inset 0 0 0 calc(var(--u)*.6) rgba(14,14,16,.55);background-image:linear-gradient(90deg,#0E0E10 70%,transparent 70%)}
.lt .row{border-top-color:rgba(14,14,16,.08)}
.lt .row.hl{background:rgba(231,19,27,.14)}
.lt .ybars i{background:rgba(14,14,16,.12)}
.lt .ybars i:last-child{background:#E7131B}
`;

  const ctlHTML = tabs => '<div class="ctl"><button class="pp" aria-label="Pause"><svg class="i-pause" width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor"/></svg><svg class="i-play" width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 3 1.5z" fill="currentColor"/></svg></button><div class="scn">'
    + (tabs || [['01', 'Client trades'], ['02', 'Level 2 earns'], ['03', 'Level 1 earns'], ['04', 'You earn'], ['05', 'Direct client']]).map(([n, l]) => `<div class="tab"><div class="hd"><span class="n">${n}</span><span class="l">${l}</span></div><i class="bar"><b></b></i></div>`).join('')
    + '</div><button class="nx" aria-label="Next scene"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';

  let GRAIN = null;
  const grain = () => GRAIN || (GRAIN = Array.from({ length: 4 }, () => {
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return 'url(' + c.toDataURL() + ')';
  }));
  const AS = n => { const m = document.querySelector(`img[data-gn="${n}"]`); return m && m.getAttribute('src') ? m.src : A + n; };
  let ICON = `<img src="${A}tq-mark-ribbon-white.png" alt="">`;
  const avatar = o => o.img ? `<img class="av" src="${AS(o.img)}" alt="">` : `<div class="av ini">${o.ini}</div>`;
  const nfHTML = (n, isNew) => `<div class="nf${isNew ? ' new hl' : ''}"><div class="nic">${ICON}</div><div class="nb"><div class="nr"><span class="nt1">${n.t}</span><span class="ntm">${n.tm || 'now'}</span></div><div class="nt2">${n.b}</div></div></div>`;
  const rowHTML = (r, isNew) => `<div class="row${isNew ? ' new hl' : ''}">${avatar(r)}<div class="rt"><div class="r1">${r.n}</div><div class="r2">${r.r}</div></div><div class="ra">+${money(r.a)}</div></div>`;
  const profOf = id => /^c\d$/.test(id) ? { name: P[id].name, img: P[id].img, role: 'Client' } : PR[id];
  const devHTML = (id, d, prf) => {
    const p = profOf(id);
    if (d.k === 'pf') return `<div class="halo"></div><div class="disc">${avatar(p)}<i class="dgl"></i></div>` + (d.nm ? `<div class="pfn">${p.name}</div>` : '');
    const scr = inner => `<div class="fr"><div class="sc"><div class="ls" style="background:${d.wall}">${inner}</div><div class="glow"></div></div>${d.k === 'lp' ? '<i class="cam"></i>' : ''}<div class="gl"></div></div>`;
    const whoH = rl => `<div class="who">${avatar(p)}<div class="nm">${p.name}</div>${rl ? `<div class="rl">${p.role}</div>` : ''}</div>`;
    if (d.k === 'wt') return '<div class="halo"></div><i class="band t"></i><i class="band b"></i><i class="crn"></i>' + scr(`<div class="wtm">9:41</div>${whoH(0)}<div class="pb"><div class="pv">${money(p.bal)}</div></div>`);
    if (d.k === 'lp') return '<div class="halo"></div><i class="lbase"></i>' + scr(`${whoH(1)}<div class="pb"><div class="pl">Earned today</div><div class="pv">${money(p.bal)}</div><div class="frm"></div></div><div class="lbr">${BARS.slice(4).map(v => `<i style="height:${v}%"></i>`).join('')}</div>`);
    if (d.k === 'mn') return '<div class="halo"></div><i class="stand"></i><i class="foot"></i>' + scr(`${whoH(1)}${SPARK}`);
    const tb = d.k === 'tb';
    let h = '<div class="halo"></div>';
    h += tb ? '<i class="bn" style="top:-2px;right:40px;width:24px;height:3px"></i><i class="bn" style="right:-2px;top:30px;width:3px;height:20px"></i>'
      : [['l', 30, 7], ['l', 44, 13], ['l', 60, 13], ['r', 48, 20]].map(([s, t, hh]) => `<i class="bn ${s}" style="top:calc(var(--u)*${t});height:calc(var(--u)*${hh})"></i>`).join('');
    h += '<div class="fr"><div class="sc">';
    if (d.app) h += `<div class="ls" style="background:${d.wall}"><div class="sb">9:41</div><div class="yh">Partner commissions</div><div class="yb">${money(P.you.bal)}</div><div class="yt">Today <b>+${money(P.you.today)}</b></div><div class="yl"></div><div class="ycap">Last 14 days</div><div class="ybars">${BARS.map(v => `<i style="height:${v}%"></i>`).join('')}</div></div>`;
    else if (prf) {
      const p = /^c\d$/.test(id) ? { name: P[id].name, img: P[id].img, role: 'Client' } : PR[id];
      h += `<div class="ls" style="background:${d.wall}"><div class="sb">9:41</div><div class="who">${avatar(p)}<div class="nm">${p.name}</div><div class="rl">${p.role}</div></div>`
        + (p.bal == null ? SPARK : `<div class="pb"><div class="pl">Earned today</div><div class="pv">${money(p.bal)}</div><div class="frm"></div></div>`) + '<div class="hi"></div></div>';
    }
    else {
      h += `<div class="ls" style="background:${d.wall}"><div class="lsd">Friday, December 5</div><div class="lst">9:41</div>`;
      if (id === 'you') h += `<div class="wdg"><div class="wk">Commissions today</div><div class="wv">+${money(P.you.today)}</div></div><div class="nl"></div>`;
      h += '<div class="hi"></div></div>';
    }
    h += '<div class="glow"></div>' + (tb ? '' : '<div class="isl"></div>') + '<div class="bt"></div></div><div class="gl"></div></div>';
    return h;
  };
  const labHTML = (L, ghost) => {
    const ink = ghost ? 'rgba(255,255,255,.9)' : L.ink, sub = ghost ? 'rgba(255,255,255,.52)' : L.sub;
    const v = L.v && !ghost ? `<span class="v" style="color:${L.vc}">${L.v}</span>` : '';
    return `<div class="lab${L.c ? ' c' : ''}${L.big ? ' big' : ''}" style="left:${L.x}px;top:${L.y}px"><div class="a" style="color:${ink}">${L.k}${L.big ? v : ''}</div>`
      + (L.n ? `<div class="n" style="color:${ink}">${L.n === '@' ? 'Pablo' : L.n}</div>` : '') + `<div class="s" style="color:${sub}">${L.s}</div>`
      + (!L.big && v ? `<div class="v" style="color:${L.vc}">${L.v}</div>` : '') + '</div>';
  };

  class GlassNetwork extends HTMLElement {
    static get observedAttributes() { return ['variant']; }
    attributeChangedCallback(n, o, v) { if (o !== v && this._built) this._build(); }
    connectedCallback() { if (this._on) return; this._on = true; setTimeout(() => { if (this._on) this._build(); }, 0); }
    disconnectedCallback() { this._on = false; this._stop && this._stop(); }
    _build() {
      this._stop && this._stop(); this._built = true;
      const V = LAY[this.getAttribute('variant')] || LAY.a, SW = V.mode === 'sweep', PRF = this.hasAttribute('profiles') || !!V.prf;
      const N = {};
      for (const id in V.nodes) {
        const d = Object.assign({}, V.nodes[id]);
        if (PRF && id === 'you') { d.app = 1; d.wall = d.lt ? WALL.appL : WALL.app; }
        if (!d.h) d.h = Math.round(d.w * 2.08); d.u = d.k === 'tb' ? d.w / 135 : d.w / 100;
        d.x = d.cx - d.w / 2; d.y = Math.round(d.cy - d.h / 2); d.L = d.x; d.R = d.x + d.w; d.T = d.y; d.B = d.y + d.h;
        const a = (d.r || 0) * Math.PI / 180; d.tx = d.cx + Math.sin(a) * d.h / 2; d.ty = d.cy - Math.cos(a) * d.h / 2; N[id] = d;
      }
      const CTL = this.hasAttribute('controls');
      ICON = `<img src="${AS('tq-mark-ribbon-white.png')}" alt="">`;
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style><div class="fit${CTL ? ' wc' : ''}${PRF ? ' prf' : ''}${V.rv ? ' rv' : ''}${V.pal ? ' pal' : ''}${V.solo ? ' solo' : ''}${V.chain ? ' chm' : ''}${V.line ? ' lnx' : ''}${V.ref ? ' ref' : ''}"><div class="stage">${V.ref ? '<div class="studio"></div>' : ''}<div class="slab">${UNDER}<div class="face" style="clip-path:${FACECP}"><div class="ghost"></div><div class="burn" style="background:${SW ? grad(V.stops) : V.pal ? PF.blk : PF.you}"><div class="bclear" style="left:${CX0 + CBV}px;top:${CY0 + CBV}px;width:${CW - 2 * CBV}px;height:${CHH - 2 * CBV}px"></div></div>${V.pal ? `<div class="burn burnR" style="background:${PF.you}"></div>` : ''}<div class="panes"></div><div class="emb"></div><div class="grain"></div></div><div class="bevlit">${litSvg(SW ? V.stops : GR, 'gref')}</div></div><svg class="wr" width="1280" height="720" viewBox="0 0 1280 720"></svg><div class="devs"></div><div class="over">${OVER}</div><div class="pops"></div><div class="cap${V.cap.c ? ' c' : ''}" style="left:${V.cap.x}px;top:${V.cap.y}px"><span class="ck">01 / 05</span><span class="cm"></span></div></div></div>${CTL ? ctlHTML(V.tabs) : ''}`;
      const $ = s => root.querySelector(s);
      const stage = $('.stage'), ghostEl = $('.ghost'), burnEl = $('.burn'), panesEl = $('.panes'), emb = $('.emb'), bevLit = $('.bevlit'), svg = $('svg.wr'), devsEl = $('.devs'), popsEl = $('.pops'), capEl = $('.cap'), capK = $('.cap .ck'), capM = $('.cap .cm');
      const mk = (cls, parent, css, html) => { const d = document.createElement('div'); d.className = cls; if (css) d.style.cssText = css; if (html) d.innerHTML = html; parent.appendChild(d); return d; };
      const LB = {}; V.labels.forEach(L => { LB[L.id] = L; });
      if (V.rv) ghostEl.style.display = 'none';

      // labels + panes
      const dyn = { names: [], youV: [] };
      const addLab = (L, parent, ghost) => { const w = document.createElement('div'); w.innerHTML = labHTML(L, ghost); const el = w.firstElementChild; parent.appendChild(el); if (L.n === '@') dyn.names.push(el.querySelector('.n')); if (L.id === 'you' && !ghost) dyn.youV.push(el.querySelector('.v')); return el; };
      const PS = {};
      if (SW) V.labels.forEach(L => { addLab(L, ghostEl, true); addLab(L, burnEl, false); });
      else {
        if (!V.solo) {
        addLab(LB.you, ghostEl, true); addLab(LB.you, burnEl, false);
        PS.you = V.rv ? { el: $('.slab'), el2: $('.over'), r: 0, ox: N.you.cx, oy: N.you.cy, k: '' } : { el: burnEl, r: 0, ox: N.you.cx, oy: N.you.cy, k: '' };
        if (V.pal) { const br = $('.burnR'); addLab(LB.you, br, false); PS.youR = { el: br, r: 0, ox: N.you.cx, oy: N.you.cy, k: '' }; }
        }
        let rims = '';
        V.panes.forEach((p, i) => {
          const poly = octR(p.r[0], p.r[1], p.r[2], p.r[3], p.c);
          const host = V.rv ? mk('pgrp', panesEl) : panesEl;
          host.insertAdjacentHTML('beforeend', V.ref ? SV(`<defs><filter id="ps${i}" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="7"/></filter></defs><ellipse cx="${(p.r[0] + p.r[2]) / 2}" cy="${p.r[3] + 4}" rx="${(p.r[2] - p.r[0]) * .5}" ry="8" fill="#000" fill-opacity=".22" filter="url(#ps${i})"/>`) : SV(`<defs><filter id="ps${i}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter></defs><polygon points="${pts(poly)}" transform="translate(0,7)" fill="#000" fill-opacity=".42" filter="url(#ps${i})"/>${V.solo ? `<polygon points="${pts(poly)}" transform="translate(0,6)" fill="#000" fill-opacity=".32"/>` : ''}`));
          if (V.ref) host.insertAdjacentHTML('beforeend', reflRef2(p, i + 'm'));
          const pane = mk('pane', host, `clip-path:${cpoly(poly)}`);
          const rest = mk('prest', pane), fill = mk('pfill', pane, `background:${V.ref ? p.bvl : p.fill}`);
          mk('psh', fill);
          if (V.solo) fill.insertAdjacentHTML('beforeend', V.ref ? faceRef2(p, p.fill) + SV(slabEdge(p, i + 'a', p.pal)) : bevelSVG(p, p.base, i + 'a'));
          let red = null; if (p.red) { red = mk('pfill', pane, `background:${V.ref ? p.rbvl : PF.you}`); mk('psh', red); if (V.solo) red.insertAdjacentHTML('beforeend', V.ref ? faceRef2(p, p.rfill) + SV(slabEdge(p, i + 'r', p.rpal)) : bevelSVG(p, p.rbase, i + 'r')); }
          if (!V.rv) addLab(LB[p.id], rest, true); addLab(LB[p.id], fill, false);
          PS[p.id] = { el: V.rv ? host : fill, r: 0, ox: 0, oy: 0, k: '' };
          if (red) { addLab(LB[p.id], red, false); PS.youR = { el: red, r: 0, ox: N.you.cx, oy: N.you.cy, k: '' }; }
          const inn = octR(p.r[0] + 1.5, p.r[1] + 1.5, p.r[2] - 1.5, p.r[3] - 1.5, p.c - .6);
          const rim = `<polygon points="${pts(poly)}" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.1"/><polygon points="${pts(inn)}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1"/><line x1="${p.r[0] + p.c}" y1="${p.r[1] + .6}" x2="${p.r[0] + p.c + 220}" y2="${p.r[1] + .6}" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="1.3"/>`;
          if (V.rv) { if (!V.solo) host.insertAdjacentHTML('beforeend', SV(rim)); } else rims += rim;
        });
        if (rims) panesEl.insertAdjacentHTML('beforeend', SV(rims));
        emb.style.display = 'none';
      }

      // wires
      const WD = V.wires(N);
      let base = '', act = '';
      for (const k in WD) { base += `<path class="bw" data-b="${k}" d="${WD[k]}" fill="none" stroke="rgba(150,154,162,.6)" stroke-width="1.5" stroke-linecap="round"/>`; act += V.line ? lineHTML(V.line, k, WD[k]) : `<path data-k="${k}" class="whl" d="${WD[k]}" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="7" stroke-linecap="round" filter="url(#wbl)"/>${V.grow ? `<path data-k="${k}" class="wiv" d="${WD[k]}" fill="none" stroke="#1A1B1F" stroke-width="1.8" stroke-linecap="round"/>` : ''}<path data-k="${k}" class="wcr" d="${WD[k]}" fill="none" stroke="#E7131B" stroke-width="2.4" stroke-linecap="round"/>`; }
      svg.innerHTML = `<defs><filter id="wbl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter></defs><g>${base}</g><g class="wa">${act}</g>${PRF ? COURIER : '<g class="dot" style="display:none"><circle r="14" fill="#FF2A36" fill-opacity=".3"/><circle r="6.5" fill="#FFFFFF"/><circle r="3.2" fill="#E7131B"/></g>'}${V.grow ? (V.ref ? INV2 : INV) : ''}`;
      const W = {}, waG = svg.querySelector('.wa'), dotG = svg.querySelector('.dot'), invG = svg.querySelector('.dinv');
      const hideDots = () => { dotG.style.display = 'none'; if (invG) invG.style.display = 'none'; };
      const dIm = svg.querySelector('.dim'), dTx = svg.querySelector('.dtx');
      const courier = o => { if (!dIm) return; if (o.img) { dIm.setAttribute('href', AS(o.img)); dIm.style.display = ''; dTx.textContent = ''; } else { dIm.style.display = 'none'; dTx.textContent = o.ini; } };
      for (const k in WD) { const q = cl => [...svg.querySelectorAll(`.${cl}[data-k="${k}"]`)], cs = q('wcr'), hs = q('whl').concat(q('wiv')), c = cs[0], len = c.getTotalLength(); cs.concat(hs).forEach(p => { p.style.strokeDasharray = len + ' ' + len; p.style.strokeDashoffset = len; }); const ts = q('wtr'); ts.forEach(p => { p.style.strokeDasharray = TR + ' ' + (len * 2 + TR); p.style.strokeDashoffset = TR; }); W[k] = { c, cs, hs, ts, len, oc: len, oh: len }; }
      const BW = {}; svg.querySelectorAll('.bw').forEach(p => { BW[p.dataset.b] = p; });
      const so = (els, w, key, off) => { if (Math.abs(w[key] - off) < 0.05) return; w[key] = off; els.forEach(el => { el.style.strokeDashoffset = off; }); };
      const setOff = (k, off) => { const w = W[k]; so(w.cs, w, 'oc', off); so(w.hs, w, 'oh', off); if (off >= w.len) w.ts.forEach(el => { el.style.strokeDashoffset = TR; }); };
      if (V.chain) {
        let lk = '';
        for (const k in W) {
          const w = W[k], n = Math.max(2, Math.floor(w.len / 10.5)); w.n = n; w.on = 0; w.rd = 0;
          for (let i = 0; i < n; i++) {
            const s = (i + .5) * w.len / n, a = w.c.getPointAtLength(Math.max(0, s - 1)), b = w.c.getPointAtLength(Math.min(w.len, s + 1)), q = w.c.getPointAtLength(s);
            lk += `<g transform="translate(${f1(q.x)},${f1(q.y)}) rotate(${f1(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI)})"><g class="lk" data-k="${k}">${i % 2 ? LBAR : LOVAL}</g></g>`;
          }
        }
        waG.insertAdjacentHTML('beforeend', `<g class="chn">${lk}</g>`);
        for (const k in W) W[k].lk = [...svg.querySelectorAll(`.lk[data-k="${k}"]`)];
      }
      const chainSet = (k, on, rd) => { const w = W[k]; if (!w.lk) return; if (on !== w.on) { w.lk.forEach((e, i) => e.classList.toggle('on', i < on)); w.on = on; } if (rd !== w.rd) { w.lk.forEach((e, i) => e.classList.toggle('red', i >= w.n - rd)); w.rd = rd; } };
      const chainReset = () => { if (!V.chain) return; svg.classList.add('nt'); for (const k in W) chainSet(k, 0, 0); svg.getBoundingClientRect(); svg.classList.remove('nt'); };

      // devices + pops
      const DV = {}, POP = {};
      Object.keys(N).sort((a, b) => (N[a].z || 2) - (N[b].z || 2)).forEach(id => {
        const d = N[id], isCl = /^c\d$/.test(id);
        const el = mk(`dv ${d.k} ${d.fin}` + (isCl ? ' tap' : '') + (id === 'you' ? ' hw' : '') + (d.lt ? ' lt' : ''), devsEl, `left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px;--r:${d.r || 0}deg;--u:${d.u.toFixed(3)}px;z-index:${d.z || 2}`, devHTML(id, d, PRF));
        DV[id] = { el, pv: el.querySelector('.pv'), frm: el.querySelector('.frm'), nl: el.querySelector('.nl'), wv: el.querySelector('.wv'), yl: el.querySelector('.yl'), yb: el.querySelector('.yb'), yt: el.querySelector('.yt b'), bar: el.querySelector('.ybars i:last-child') };
        if (isCl) el.addEventListener('click', () => play(+id[1]));
        if (id !== 'you' && d.k === 'pf') POP[id] = V.ref && /^c\d$/.test(id) ? { el: mk('chip side', popsEl, `left:${d.L - 12}px;top:${d.cy < N.l2.cy - 20 ? d.cy - 10 : d.cy}px`), chip: 1 } : { el: mk('chip', popsEl, `left:${d.cx}px;top:${d.T - 10}px`), chip: 1 };
        else if (id !== 'you') {
          const pw = 192, left = Math.max(40, Math.min(1240 - pw, d.cx - pw / 2)), top = d.pt != null ? d.pt : Math.round(PRF ? (d.k === 'tb' ? d.B - 22 : id === 'own' ? d.y + d.h * 0.3 : d.y + d.h * 0.7) : d.y + d.h * (d.k === 'tb' ? 0.4 : 0.3));
          const p = mk('pop', popsEl, `left:${left}px;top:${top}px;width:${pw}px`, `<div class="pic">${ICON}</div><div class="pbd"><div class="prw"><span class="pt1"></span><span class="ptm">now</span></div><div class="pt2"></div></div>`);
          POP[id] = { el: p, t1: p.querySelector('.pt1'), t2: p.querySelector('.pt2') };
        }
      });
      const gr = $('.grain'), G = grain(); let gi = 0;

      const fitEl = $('.fit'); const doFit = () => { const w = fitEl.clientWidth || 1280, h = fitEl.clientHeight || 720, s = Math.min(w / 1280, h / 720); stage.style.transform = `translate(${(w - 1280 * s) / 2}px,${(h - 720 * s) / 2}px) scale(${s})`; };
      const ro = new ResizeObserver(doFit); ro.observe(this); doFit();

      // state
      const BS = 3.5, S = { lo: -10, hi: -10 }; let mkey = '', embO = 0, lastFront = -10;
      const tw = [];
      const tweenTo = (o, k, b, d, e) => { for (let i = tw.length - 1; i >= 0; i--) if (tw[i].o === o && tw[i].k === k) tw.splice(i, 1); tw.push({ o, k, a: o[k], b, d, t: 0, e: e || eio }); };
      const tweenFn = (a, b, d, set) => tw.push({ set, a, b, d, t: 0, e: eo });
      const RVS = {}; let rvLock = false;
      const reveal = () => {
        if (!V.rv || rvLock) return; const lo = S.lo * 12.8, hi = S.hi * 12.8;
        for (const id in N) { const d = N[id], pp = SW ? null : PS[paneOf(id)], v = SW ? hi >= d.L + 6 && lo <= d.R : !!pp && pp.r > Math.hypot(d.cx - pp.ox, d.cy - pp.oy) + 20; if (v !== !!RVS[id]) { RVS[id] = v; DV[id].el.classList.toggle('vis', v); } }
        for (const k in BW) BW[k].classList.toggle('vis', !!RVS[k.split('>')[V.grow ? 1 : 0]]);
      };
      const paint = () => {
        reveal();
        if (SW) {
          const k = S.lo.toFixed(2) + '|' + S.hi.toFixed(2);
          if (k !== mkey) { mkey = k; const m = `linear-gradient(90deg,transparent ${(S.lo - BS).toFixed(2)}%,#000 ${(S.lo + BS).toFixed(2)}%,#000 ${(S.hi - BS).toFixed(2)}%,transparent ${(S.hi + BS).toFixed(2)}%)`; burnEl.style.webkitMaskImage = burnEl.style.maskImage = bevLit.style.webkitMaskImage = bevLit.style.maskImage = m; }
        } else {
          for (const id in PS) { const p = PS[id], k = p.r.toFixed(1) + '|' + p.ox + '|' + p.oy; if (k === p.k) continue; p.k = k; const m = p.r < 1 ? 'linear-gradient(transparent,transparent)' : `radial-gradient(circle at ${p.ox}px ${p.oy}px,#000 ${Math.max(0, p.r - 70).toFixed(1)}px,transparent ${(p.r + 70).toFixed(1)}px)`; p.el.style.webkitMaskImage = p.el.style.maskImage = m; if (p.el2) p.el2.style.webkitMaskImage = p.el2.style.maskImage = m; }
          bevLit.style.opacity = sat((PS.youR || PS.you).r / 700).toFixed(3);
        }
      };

      const timers = []; let t = 0;
      const later = (ms, f) => timers.push({ at: t + ms / 1000, f });
      const setCap = (k, m) => { capEl.classList.add('sw'); later(220, () => { capK.textContent = k; capM.innerHTML = m; capEl.classList.remove('sw'); }); };
      const devOn = id => { const e = DV[id].el; e.classList.add('on', 'hot'); later(1400, () => e.classList.remove('hot')); };
      const ignite = (pid, nid) => { const p = PS[pid], n = N[nid]; p.ox = Math.round(n.cx); p.oy = Math.round(n.cy); p.r = 0; tweenTo(p, 'r', 1500, 1.7, eo); };
      let today = P.you.today, bal = P.you.bal, barH = BARS[BARS.length - 1];
      const youGets = (note, row, amt) => {
        const D = DV.you, t0 = today; today += amt; tweenFn(t0, today, 1.0, x => { if (D.wv) D.wv.textContent = '+' + money(x); if (D.yt) D.yt.textContent = '+' + money(x); });
        if (D.nl) { D.nl.insertAdjacentHTML('afterbegin', nfHTML(note, true)); const f = D.nl.firstElementChild; requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('new'))); later(1700, () => f.classList.remove('hl')); }
        if (D.yl) {
          D.yl.insertAdjacentHTML('afterbegin', rowHTML(row, true)); const r = D.yl.firstElementChild; requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('new'))); later(1700, () => r.classList.remove('hl'));
          const b0 = bal; bal += amt; tweenFn(b0, bal, 1.0, x => { D.yb.textContent = money(x); });
          barH = Math.min(100, barH + amt * 8); D.bar.style.height = barH + '%';
        }
      };
      const stamp = id => {
        const D = DV[id], R = PR[id]; if (!D.pv || !R) return;
        tweenFn(R.bal, R.bal + R.amt, 1.0, x => { D.pv.textContent = money(x); }); D.pv.classList.add('bump');
        if (D.frm) { const c = P['c' + curK]; D.frm.innerHTML = avatar(c) + `<span>${c.name}</span>`; D.frm.classList.add('s'); }
      };
      const chipHTML = id => {
        if (PR[id] && PR[id].amt) { const c = P['c' + curK]; return `${avatar(c)}<span>${c.name}’s trade</span><b>+${money(PR[id].amt)}</b>`; }
        return `<span class="pic">${ICON}</span><span>Buy <b>${id === 'own' ? 'XAUUSD' : 'EURUSD'}</b> · ${id === 'own' ? '0.50' : '1.00'} lot</span>`;
      };
      const paneOf = id => /^c\d$/.test(id) ? 'cl' : id;
      const reach = (id, note, flow, row, amt) => {
        devOn(id);
        if (SW) {
          if (flow === 'net') tweenTo(S, 'hi', Math.max(S.hi, V.Z[/^c\d$/.test(id) ? 'c' : id]), 1.0);
          else tweenTo(S, 'lo', id === 'own' ? V.Z.own : V.Z.l1 + 1.5, 1.0);
        } else ignite(paneOf(id), id);
        later(300, () => { if (id === 'you') youGets(note, row, amt); else { const p = POP[id]; if (p.chip) p.el.innerHTML = chipHTML(id); else { p.t1.textContent = note.t; p.t2.innerHTML = note.b; } p.el.classList.add('s'); if (PRF) stamp(id); } });
      };
      const zk = id => /^c\d$/.test(id) ? 'c' : id;
      const say = (id, html, n) => { const p = POP[id]; if (!p) return; p.el.classList.remove('s'); later(140, () => { if (p.chip) p.el.innerHTML = html; else { p.t1.textContent = n.t; p.t2.innerHTML = n.b; } p.el.classList.add('s'); }); };
      const join = (id, html, n) => { if (!/^c\d$/.test(id)) devOn(id); if (SW) tweenTo(S, 'hi', Math.max(S.hi, V.Z[zk(id)]), 1.0); else ignite(paneOf(id), id); if (html) later(300, () => say(id, html, n)); };
      const earn = (id, note, row, amt) => { devOn(id); later(300, () => { if (id === 'you') youGets(note, row, amt); else { say(id, chipHTML(id), note); stamp(id); } }); };
      const fadeOut = () => {
        if (V.rv) { rvLock = true; for (const id in DV) { RVS[id] = false; DV[id].el.classList.remove('vis'); } for (const k in BW) BW[k].classList.remove('vis'); }
        for (const id in DV) DV[id].el.classList.remove('on', 'hot');
        for (const id in POP) POP[id].el.classList.remove('s');
        const els = SW ? [burnEl, bevLit] : [bevLit].concat(Object.values(PS).map(p => p.el), Object.values(PS).filter(p => p.el2).map(p => p.el2));
        els.forEach(e => { e.style.transition = 'opacity 1s'; e.style.opacity = 0; });
        waG.style.transition = 'opacity 1s'; waG.style.opacity = 0; hideDots();
      };
      const resetVis = flow => {
        rvLock = false;
        for (let i = tw.length - 1; i >= 0; i--) if (tw[i].o) tw.splice(i, 1);
        if (flow === 'net') { S.lo = -10; S.hi = -10; } else { S.lo = 110; S.hi = 112; }
        lastFront = flow === 'net' ? S.hi : S.lo;
        for (const id in PS) PS[id].r = 0;
        const els = SW ? [burnEl, bevLit] : Object.values(PS).map(p => p.el).concat(Object.values(PS).filter(p => p.el2).map(p => p.el2));
        els.forEach(e => { e.style.transition = 'none'; e.style.opacity = 1; });
        for (const k in W) setOff(k, W[k].len); chainReset();
        waG.style.transition = 'none'; waG.style.opacity = 1;
        dyn.youV.forEach(e => { e.textContent = V.grow ? '' : flow === 'net' ? '+$1.20' : '+$6.00'; });
        if (PRF) courier(flow === 'net' ? P['c' + curK] : PR.own);
        paint();
      };

      const plan = k => {
        const c = 'c' + k, nm = P[c].name;
        if (V.grow) {
          const J1 = { t: 'Partner invite accepted', b: 'Joined via <b>your link</b>' }, J2 = { t: 'Partner invite accepted', b: 'Invited by <b>Dominguero</b>' };
          return {
            end: V.fast ? 15.8 : 20.6,
            segs: [{ k: 'you>l1', t0: 1.2, d: 1.3, f: 'inv' }, { k: 'l1>l2', t0: 3.9, d: 1.1, f: 'inv' }].concat(['c0', 'c1', 'c2'].map(x => ({ k: 'l2>' + x, t0: 6.5, d: 1.1, f: 'inv' })), (V.fast ? [{ k: 'l2>' + c, t0: 10.8, d: .4, f: 'mon', lin: 1 }, { k: 'l1>l2', t0: 11.2, d: .4, f: 'mon', lin: 1 }, { k: 'you>l1', t0: 11.6, d: .4, f: 'mon', lin: 1 }] : [{ k: 'l2>' + c, t0: 11.3, d: 1.2, f: 'mon' }, { k: 'l1>l2', t0: 13.2, d: 1.0, f: 'mon' }, { k: 'you>l1', t0: 14.9, d: 1.0, f: 'mon' }])),
            ev: [
              [0, () => { setCap('01 / 05', 'You join as a partner and share your invite link'); join('you'); }],
              [2.6, () => { setCap('02 / 05', 'Dominguero joins with your link and becomes your sub-IB'); join('l1', `<span class="pic">${ICON}</span><span>Joined via <b>your link</b></span>`, J1); }],
              [5.2, () => { setCap('03 / 05', 'Dominguero invites Crypto Kingdom, one level deeper'); join('l2', `${avatar(PR.l1)}<span>Invited by <b>Dominguero</b></span>`, J2); }],
              [7.8, () => { setCap('04 / 05', 'Crypto Kingdom brings in clients of its own'); join(c); }],
              [10.4, () => { setCap('05 / 05', `${nm}, a client of Crypto Kingdom, opens a trade`); courier(P[c]); earn(c, NOTE.c); }],
              [V.fast ? 11.2 : 12.5, () => { setCap('05 / 05', V.fast ? 'The commission runs up every level at once' : 'Crypto Kingdom earns <b>+$2.40</b> on the trade'); earn('l2', NOTE.l2(nm)); }],
              [V.fast ? 11.6 : 14.2, () => { if (!V.fast) setCap('05 / 05', 'Dominguero earns <b>+$1.60</b> one level up'); earn('l1', NOTE.l1(nm)); }],
              [V.fast ? 12 : 15.9, () => { setCap('05 / 05', 'You earn <b>+$1.20</b> from a trade two levels down'); dyn.youV.forEach(e => { e.textContent = '+$1.20'; }); if (PS.youR) ignite('youR', 'you'); earn('you', NOTE.you(nm), { img: P[c].img, n: nm, r: 'via Crypto Kingdom', a: 1.2 }, 1.2); }],
              [V.fast ? 15 : 19.6, fadeOut]
            ]
          };
        }
        if (V.one) return {
          end: 17.4,
          segs: [{ k: c + '>l2', t0: 1.5, d: 1.3, f: 'net', cl: 17 }, { k: 'l2>l1', t0: 4.2, d: 1.0, f: 'net', cl: 17 }, { k: 'l1>you', t0: 6.6, d: 1.0, f: 'net', cl: 17 }, { k: 'own>you', t0: 11.7, d: 1.0, f: 'net', cl: 17 }],
          ev: [
            [0, () => { setCap('01 / 05', `${nm}, a client of Crypto Kingdom, opens a trade`); reach(c, NOTE.c, 'net'); }],
            [2.8, () => { setCap('02 / 05', `Crypto Kingdom earns <b>+$2.40</b> on its client’s trade`); reach('l2', NOTE.l2(nm), 'net'); }],
            [5.2, () => { setCap('03 / 05', `Dominguero earns <b>+$1.60</b> one level up`); reach('l1', NOTE.l1(nm), 'net'); }],
            [7.6, () => { setCap('04 / 05', `You earn <b>+$1.20</b> from a trade two levels down`); reach('you', NOTE.you(nm), 'net', { img: P[c].img, n: nm, r: 'via Crypto Kingdom', a: 1.2 }, 1.2); }],
            [10.4, () => { setCap('05 / 05', 'Sam P., your own client, opens a trade'); courier(PR.own); reach('own', NOTE.own, 'net'); }],
            [12.7, () => { setCap('05 / 05', 'You earn <b>+$6.00</b> directly, no levels between'); dyn.youV.forEach(e => { e.textContent = '+$7.20'; }); reach('you', NOTE.youDir, 'net', { ini: 'SP', n: 'Sam P.', r: 'Your direct client', a: 6.0 }, 6.0); }],
            [16.5, fadeOut]
          ]
        };
        return {
          end: 19.9,
          segs: [{ k: c + '>l2', t0: 1.5, d: 1.3, f: 'net', cl: 12 }, { k: 'l2>l1', t0: 4.2, d: 1.0, f: 'net', cl: 12 }, { k: 'l1>you', t0: 6.6, d: 1.0, f: 'net', cl: 12 }, { k: 'own>you', t0: 14.3, d: 1.0, f: 'dir', cl: 19 }],
          ev: [
            [0, () => { setCap('01 / 05', `${nm}, a client of Crypto Kingdom, opens a trade`); reach(c, NOTE.c, 'net'); }],
            [2.8, () => { setCap('02 / 05', `Crypto Kingdom earns <b>+$2.40</b> on its client’s trade`); reach('l2', NOTE.l2(nm), 'net'); }],
            [5.2, () => { setCap('03 / 05', `Dominguero earns <b>+$1.60</b> one level up`); reach('l1', NOTE.l1(nm), 'net'); }],
            [7.6, () => { setCap('04 / 05', `You earn <b>+$1.20</b> from a trade two levels down`); reach('you', NOTE.you(nm), 'net', { img: P[c].img, n: nm, r: 'via Crypto Kingdom', a: 1.2 }, 1.2); }],
            [12, fadeOut],
            [12.9, () => resetVis('dir')],
            [13, () => { setCap('05 / 05', 'Sam P., your own client, opens a trade'); reach('own', NOTE.own, 'dir'); }],
            [15.3, () => { setCap('05 / 05', 'You earn <b>+$6.00</b> directly, no levels between'); reach('you', NOTE.youDir, 'dir', { ini: 'SP', n: 'Sam P.', r: 'Your direct client', a: 6.0 }, 6.0); }],
            [19, fadeOut]
          ]
        };
      };
      const SC = V.grow ? [{ a: 0, b: 2.6, h: 2.5 }, { a: 2.6, b: 5.2, h: 5.1 }, { a: 5.2, b: 7.8, h: 7.7 }, { a: 7.8, b: 10.4, h: 10.3 }, { a: 10.4, b: V.fast ? 15.8 : 20.6, h: V.fast ? 14.9 : 19.4 }] : V.one ? [{ a: 0, b: 2.8, h: 2.7 }, { a: 2.8, b: 5.2, h: 5.1 }, { a: 5.2, b: 7.6, h: 7.5 }, { a: 7.6, b: 10.4, h: 10.3 }, { a: 10.4, b: 17.4, h: 16.3 }] : [{ a: 0, b: 2.8, h: 2.7 }, { a: 2.8, b: 5.2, h: 5.1 }, { a: 5.2, b: 7.6, h: 7.5 }, { a: 7.6, b: 12, h: 11.2 }, { a: 12, b: 19.9, h: 18.6 }];
      const SEQ = V.seq || [0, 1, 2];
      let cur = null, si = 1, gap = 0.6, fired = 0, curK = 0, paused = false, holdAt = null;
      const resetYou = () => {
        today = P.you.today; bal = P.you.bal; barH = BARS[BARS.length - 1];
        const D = DV.you;
        if (D.nl) { D.nl.innerHTML = OLD.map(n => nfHTML(n)).join(''); D.wv.textContent = '+' + money(today); }
        if (D.yl) { D.yl.innerHTML = ROWS0.map(r => rowHTML(r)).join(''); D.yb.textContent = money(bal); D.yt.textContent = '+' + money(today); D.bar.style.height = barH + '%'; }
      };
      const begin = k => {
        timers.length = 0; tw.length = 0; curK = k; cur = plan(k); t = 0; fired = 0;
        for (const id in DV) DV[id].el.classList.remove('on', 'hot');
        for (const id in POP) POP[id].el.classList.remove('s');
        for (const id in DV) { const D = DV[id]; if (D.pv) { D.pv.textContent = money(PR[id].bal); D.pv.classList.remove('bump'); if (D.frm) D.frm.classList.remove('s'); } }
        resetYou(); resetVis('net'); hideDots();
        dyn.names.forEach(e => { e.textContent = P['c' + k].name; });
        capEl.classList.remove('sw');
      };
      const play = k => { fadeOut(); begin(k); paused = false; holdAt = null; };
      const seek = tt => { begin(curK); let n = 0; while (t < tt - 1e-4 && n++ < 2000) frame(Math.min(1 / 30, tt - t)); };
      const sceneAt = () => { if (!cur) return 4; let c = 0; SC.forEach((s, i) => { if (t >= s.a) c = i; }); return c; };
      const go = i => { seek(SC[i].a); holdAt = SC[i].h; paused = false; };
      const nextScene = () => { const c = sceneAt(); if (cur && c < 4) go(c + 1); else { fadeOut(); begin(SEQ[si++ % SEQ.length]); holdAt = SC[0].h; paused = false; } };
      let ui = () => {};
      if (CTL) {
        const scEl = $('.scn'), tabs = [...root.querySelectorAll('.tab')], fills = tabs.map(x => x.querySelector('.bar b')), pp = $('.pp');
        pp.addEventListener('click', () => { if (paused) { paused = false; holdAt = null; } else paused = true; });
        $('.nx').addEventListener('click', nextScene);
        let down = null, moved = false;
        const pos = e => { const r = scEl.getBoundingClientRect(), fi = sat((e.clientX - r.left) / r.width) * 5, i = Math.min(4, Math.floor(fi)); return { i, fr: Math.min(1, fi - i) }; };
        scEl.addEventListener('pointerdown', e => { down = e.clientX; moved = false; scEl.setPointerCapture(e.pointerId); });
        scEl.addEventListener('pointermove', e => { if (down == null) return; if (Math.abs(e.clientX - down) > 4) moved = true; if (moved) { const { i, fr } = pos(e); seek(SC[i].a + fr * (SC[i].b - SC[i].a)); paused = true; holdAt = null; } });
        scEl.addEventListener('pointerup', e => { if (down != null && !moved) go(pos(e).i); down = null; });
        ui = () => {
          const c = sceneAt();
          tabs.forEach((tb, i) => { const s = SC[i], f = !cur ? 1 : sat((t - s.a) / (s.b - s.a)); fills[i].style.width = (f * 100).toFixed(1) + '%'; tb.classList.toggle('cur', i === c); });
          pp.classList.toggle('paused', paused); pp.setAttribute('aria-label', paused ? 'Play' : 'Pause');
        };
      }

      let gt = 0;
      const frame = dt => {
        gt += dt; if (gt > 0.083) { gt = 0; gr.style.backgroundImage = G[gi = (gi + 1) % G.length]; }
        for (let i = tw.length - 1; i >= 0; i--) { const x = tw[i]; x.t += dt; const q = sat(x.t / x.d), v = x.a + (x.b - x.a) * x.e(q); if (x.o) x.o[x.k] = v; else x.set(v); if (q >= 1) tw.splice(i, 1); }
        if (!cur) { paint(); gap -= dt; if (gap <= 0) begin(SEQ[si++ % SEQ.length]); return; }
        t += dt;
        if (timers.length) { const due = timers.filter(x => t >= x.at); due.forEach(x => timers.splice(timers.indexOf(x), 1)); due.forEach(x => x.f()); }
        while (fired < cur.ev.length && t >= cur.ev[fired][0]) { cur.ev[fired][1](); fired++; }
        let active = null;
        cur.segs.forEach(s => {
          if (t < s.t0 || t >= (s.cl || 99)) return; const p = sat((t - s.t0) / s.d), e = s.lin ? p : eio(p), w = W[s.k];
          if (s.f === 'inv') { if (w.lk) chainSet(s.k, Math.round(w.n * e), w.rd); else { so(w.hs, w, 'oh', w.len * (1 - e)); if (w.ts.length) { const o = TR - (w.len + TR) * e; w.ts.forEach(el => { el.style.strokeDashoffset = o; }); } } }
          else if (s.f === 'mon') { if (w.lk) chainSet(s.k, w.on, Math.round(w.n * e)); else so(w.cs, w, 'oc', -w.len * (1 - e)); }
          else setOff(s.k, w.len * (1 - e));
          if (p < 1) active = { s, p: e };
        });
        if (active) {
          const f = active.s.f, w = W[active.s.k], pt = w.c.getPointAtLength(w.len * (f === 'mon' ? 1 - active.p : active.p)), g = f === 'inv' ? invG : dotG;
          hideDots(); g.style.display = ''; g.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
          if (SW && f !== 'mon') { const xp = pt.x / 12.8; if (f === 'dir') S.lo = Math.min(S.lo, xp - 1.5); else S.hi = Math.max(S.hi, xp + 1.5); }
        } else hideDots();
        if (SW) {
          const front = S.hi > 100 || S.lo < 100 && S.lo > -5 ? (S.lo > -5 ? S.lo : S.hi) : S.hi;
          const sp = Math.abs(front - lastFront) / Math.max(dt, 1e-3); lastFront = front;
          embO += (sat(sp / 12) - embO) * Math.min(1, dt * 6); emb.style.left = front + '%'; emb.style.opacity = embO.toFixed(3);
        }
        paint();
        if (t >= cur.end) { cur = null; gap = 0.6; }
      };
      begin(SEQ[0]);
      let raf = 0, last = 0, running = false;
      const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) frame(dt * (V.spd || 1)); if (holdAt != null && cur && t >= holdAt) { paused = true; holdAt = null; } ui(); };
      const run = on => { if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); };
      const io = new IntersectionObserver(es => run(es[0].isIntersecting), { threshold: 0 }); io.observe(this);
      this._advance = sec => { for (let i = 0; i < sec * 30; i++) frame(1 / 30); };
      this._seek = tt => seek(tt); this._go = go;
      this._state = () => ({ t: +t.toFixed(2), paused, cur: !!cur, sc: sceneAt(), lo: +S.lo.toFixed(1), hi: +S.hi.toFixed(1) });
      this._stop = () => { run(false); io.disconnect(); ro.disconnect(); };
    }
  }
  customElements.define('glass-network', GlassNetwork);
})();

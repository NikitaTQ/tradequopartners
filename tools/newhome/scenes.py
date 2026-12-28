"""The ball's three drawn scenes on /new-home/ (the owner's designs A1, C2, D3), written into tools/i18n/newhome.html:
python3 tools/newhome/scenes.py. One picture each, 400 x 400 over the ball; the balls' fills are the partner tree's (#nt-k/-r/-w)."""
import math, re
P = 'tools/i18n/newhome.html'
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
LINK = 'M10 14a4.500 4.500 0 0 0 6.400.3l3-3a4.500 4.500 0 0 0-6.400-6.400l-1.500 1.500M14 10a4.500 4.500 0 0 0-6.400-.3l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.500-1.500'
def pop(i, x, y, s): return f'<g class="nt-n" style="--i:{i};transform-origin:{f(x)}px {f(y)}px">{s}</g>'
def ball(x, y, r, k): return f'<ellipse cx="{f(x)}" cy="{f(y+r*1.07)}" rx="{f(r*.74)}" ry="{f(r*.22)}" fill="url(#ns-s)"/><circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="url(#nt-{k})" stroke="{"#3c3d44" if k == "k" else "#fff"}" stroke-width="1.2"/>'
def shine(x, y, r): return f'<ellipse cx="{f(x-r*.34)}" cy="{f(y-r*.5)}" rx="{f(r*.32)}" ry="{f(r*.16)}" fill="#fff" opacity=".85" transform="rotate(-32 {f(x-r*.34)} {f(y-r*.5)})"/>'
def link(x, y, s, c, w=2.2): return f'<path d="{LINK}" transform="translate({f(x-12*s)} {f(y-12*s)}) scale({f(s)})" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def tile(x, y, w, h, rx): return f'<ellipse cx="{f(x)}" cy="{f(y+h/2+7)}" rx="{f(w*.42)}" ry="9" fill="url(#ns-s)"/><rect x="{f(x-w/2)}" y="{f(y-h/2+4)}" width="{w}" height="{h}" rx="{rx}" fill="#b4b8c4"/><rect x="{f(x-w/2)}" y="{f(y-h/2)}" width="{w}" height="{h}" rx="{rx}" fill="url(#ns-t)" stroke="#fff"/>'
def dot(path, dur, beg='0s', rep='indefinite', keys=''): return f'<g class="nt-p"><circle r="8" fill="#fff"/><circle r="5.600" fill="#e7131b"/><animateMotion dur="{dur}" begin="{beg}" repeatCount="{rep}" {keys}path="{path}"/></g>'
def svg(n, body, under=''): return f'<div class="nh-ic nh-sc{" is-on" if n == 0 else ""}" data-w="{n}">{under}<svg viewBox="0 0 400 400" fill="none" aria-hidden="true">{body}</svg></div>'

# A1: one ring (ring.py) from you and back to you. It fills step by step, and the middle says in words what is going on; the last
# step is money: a coin (coin.py), coins riding on to you, and what you earn. At rest the picture is the last step
cx, cy, R = 200, 200, 131
at = lambda a, r=R: (cx+r*math.sin(math.radians(a)), cy-r*math.cos(math.radians(a)))
ICON = [LINK, 'M12 11.200a3.900 3.900 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800M4.800 20.400c.3-4.200 3.200-6.300 7.200-6.300s6.900 2.100 7.200 6.300', 'M3.500 16.500 9 11l4 4 7.500-8M15.500 6.500h5.300v5.300', 'M12 4.500v15M16 8.300c-.7-1.200-2.200-1.900-4-1.900-2.300 0-4 1-4 2.700 0 3.900 8.200 1.900 8.200 5.800 0 1.700-1.800 2.800-4.200 2.800-2 0-3.700-.8-4.400-2.200']
def icon(i, c):
    x, y = at(72*i); return f'<path d="{ICON[i-1]}" transform="translate({f(x-15)} {f(y-15)}) scale(1.25)" stroke="{c}" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/>'
def pic(n, a, w): x, y = at(a); return f'<image href="{{{{root}}}}assets/newhome/{n}.webp" x="{f(x-w/2)}" y="{f(y-w/2)}" width="{w}" height="{w}"/>'
def num_(i):
    X, Y = at(72*i, 87 if i == 4 else 94); return f'<text x="{f(X)}" y="{f(Y+5.8)}" font-weight="700" font-size="16" fill="{("", "#1c0508", "#7a0a10", "#c40f16", "#e7131b")[i]}">{i}</text>'
say = lambda i, a, b, z=25: f'<g class="nr-t" style="--i:{i}" font-size="{z}"><text x="200" y="{f(212-z*.42)}">{a}</text><text x="200" y="{f(212+z*.76)}">{b}</text></g>'
A1 = ('<defs><linearGradient id="ns-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eceef3"/></linearGradient><radialGradient id="ns-s"><stop offset="0" stop-color="#14161f" stop-opacity=".34"/><stop offset=".55" stop-color="#14161f" stop-opacity=".17"/><stop offset="1" stop-color="#14161f" stop-opacity="0"/></radialGradient></defs>'
  + ''.join(f'<g class="nr-s" style="--i:{i}">{icon(i, "#fff") if i < 4 else pic("coin", 288, 82)}</g>' for i in range(1, 5))
  + '<g class="nr-you">' + pic('you', 0, 88) + f'<text x="{cx}" y="{f(at(0)[1]+6.5)}" text-anchor="middle" font-weight="700" font-size="19" fill="#fff">You</text></g><g text-anchor="middle">'
  + ''.join(num_(i) for i in range(1, 5))
  + '<g font-weight="700" letter-spacing="-.3" fill="#0c0d10">' + say(1, 'You share', 'your link') + say(2, 'Your client', 'signs up') + say(3, 'They engage', 'with the markets', 21.5) + '</g>'
  + '<g class="nr-e"><text x="200" y="166" font-weight="500" font-size="18" fill="#6d707c">You earn up to</text><text x="199" y="226" font-weight="700" font-size="62" letter-spacing="-2.200" fill="#0c0d10">87%</text><text x="200" y="250" font-weight="500" font-size="16" fill="#6d707c">of the spread</text></g></g>')
UNDER = '<span class="nr"><svg viewBox="0 0 400 400" fill="none">' + ''.join(icon(i, '#a2a5b1') for i in range(1, 5)) + '</svg><i><img src="{{root}}assets/newhome/ring.webp" alt=""></i>' + ''.join(f'<b style="--k:{k}"><img src="{{{{root}}}}assets/newhome/coin.webp" alt=""></b>' for k in range(3)) + '</span>'

# C2: one link, three channels
D = 116; H = (200, 206)
pt = lambda a: (H[0]+D*math.sin(math.radians(a)), H[1]-D*math.cos(math.radians(a)))
def chan(i, a, g):
    x, y = pt(a); return pop(1.6+i, x, y, tile(x, y, 78, 74, 22) + f'<g transform="translate({f(x)} {f(y)})">{g}</g>')
IG = '<rect x="-23" y="-23" width="46" height="46" rx="13" fill="url(#nt-k)"/><rect x="-14.500" y="-14.500" width="29" height="29" rx="9" stroke="#fff" stroke-width="3.400"/><circle r="6.800" stroke="#fff" stroke-width="3.400"/><circle cx="8.600" cy="-8.600" r="2.200" fill="#fff"/>'
TG = '<circle r="25" fill="url(#nt-k)"/><g transform="translate(-27 -27) scale(.52)"><path d="M73 30 24 49.500c-1.800.8-1.700 2.600.1 3.200l12 3.800 4.700 14.500c.6 1.700 2.300 1.900 3.400.7l6.500-6.500 12.300 9c1.500 1 3 .4 3.400-1.400L75.500 32c.5-2-.8-2.800-2.500-2Z" fill="#fff"/><path d="m37 56 27-17-21 20-1 11" fill="#24252b"/></g>'
YT = '<rect x="-27" y="-19" width="54" height="38" rx="11" fill="url(#nt-r)"/><path d="M-7-10v20L11 0Z" fill="#fff"/>'
C2 = ''
for i, a in enumerate((0, 120, 240)):
    x, y = pt(a); d = f'M{H[0]} {H[1]}L{f(x)} {f(y)}'
    C2 += f'<path class="nt-l" style="--i:{1+i}" pathLength="1" d="{d}" stroke="#e7131b" stroke-width="3.600"/>' + dot(d, '3.600s', '0s', 'indefinite', f'calcMode="linear" keyTimes="0;{f(.1+.3*i) if i else 0.001};{f(.4+.3*i)};1" keyPoints="0;0;1;1" ')
C2 += pop(0, *H, ball(*H, 46, 'r') + shine(*H, 46) + link(*H, 2.3, '#fff', 2.3)) + chan(0, 0, IG) + chan(1, 120, TG) + chan(2, 240, YT)

# D3: your brand on top of the three products
W, Hh, T, r = 122, 52, 17, .17
V = [(W, 0), (0, Hh), (-W, 0), (0, -Hh)]
mix = lambda p, q, t: (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t)
s = lambda p, dy=0: f'{f(p[0])} {f(p[1]+dy)}'
top = 'M' + 'L'.join(f'{s(mix(V[k], V[k-1], r))}Q{s(V[k])} {s(mix(V[k], V[(k+1) % 4], r))}' for k in range(4)) + 'Z'
a, b = mix(V[0], V[3], r), mix(V[0], V[1], r); m = mix(mix(a, V[0], .5), mix(V[0], b, .5), .5); q = mix(V[0], b, .5)   # the right corner's outermost point
c, d = mix(V[1], V[0], r), mix(V[1], V[2], r); neg = lambda p: (-p[0], p[1])
side = f'M{s(m)}V{f(m[1]+T)}Q{s(q, T)} {s(b, T)}L{s(c, T)}Q{s(V[1], T)} {s(d, T)}L{s(neg(b), T)}Q{s(neg(q), T)} {s(neg(m), T)}V{f(m[1])}Z'
def slab(i, y, name, red=False):
    t = '<g transform="translate(-11 -30)"><rect width="22" height="22" rx="6" fill="#fff"/><path d="m6.500 5.500 4.500 6.500 4.500-6.500M11 12v5" stroke="#e7131b" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g><text y="16" text-anchor="middle" font-weight="700" font-size="22" fill="#fff">YourBrand</text>' if red else f'<text y="28.500" text-anchor="middle" font-weight="700" font-size="16" fill="#15161b">{name}</text>'
    k = 'r' if red else 'w'
    return f'<g transform="translate(200 {f(y)})"><g class="ns-l" style="--i:{i}"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 {-7 if red else -3};0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" dur="5s" begin="{f(-.5*i)}s" repeatCount="indefinite"/><use href="#ns-e" fill="url(#ns-e{k})"/><use href="#ns-f" fill="url(#ns-f{k})" stroke="{"#ff8c90" if red else "#fff"}" stroke-width="1.200"/><use href="#ns-f" transform="scale(.93)" stroke="{"#fff" if red else "#aeb2be"}" stroke-opacity="{".45" if red else ".7"}"/>{t}</g></g></g>'
g = lambda i, xs, st: f'<linearGradient id="{i}" {xs}>' + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in st) + '</linearGradient>'
hz, dg = 'x1="0" y1="0" x2="1" y2="0"', 'x1="0" y1="0" x2=".7" y2="1"'
Y = [102, 162, 222, 282]
D3 = ('<defs>' + f'<path id="ns-f" d="{top}"/><path id="ns-e" d="{side}"/>'
  + g('ns-ew', hz, [(0, '#8f94a2'), (.14, '#eef0f5'), (.3, '#a4a9b6'), (.46, '#f4f5f8'), (.5, '#878c9a'), (.66, '#dfe2e9'), (.82, '#9a9fad'), (1, '#e9ebf0')]) + g('ns-fw', dg, [(0, '#fff'), (1, '#e9ebf0')])
  + g('ns-er', hz, [(0, '#7d060b'), (.3, '#d3141b'), (.48, '#ff6a6e'), (.52, '#b80d13'), (.8, '#e7131b'), (1, '#8a070c')]) + g('ns-fr', dg, [(0, '#ff4a50'), (.5, '#e7131b'), (1, '#b50c12')])
  + '</defs><ellipse cx="200" cy="352" rx="112" ry="13" fill="url(#ns-s)"/>'
  + ''.join(f'<path d="M{x} {Y[0]}V{Y[3]}" stroke="#9a9eaa" stroke-width="1.600" stroke-dasharray="5 5"/>' for x in (f(200-m[0]+8), f(200+m[0]-8)))
  + slab(0, Y[3], 'Communities') + slab(1.5, Y[2], 'Academy') + slab(3, Y[1], 'Brokerage') + slab(4.5, Y[0], '', True))

h = open(P, encoding='utf-8').read()
def put(n, new):
    global h
    if n == 0: old = r'<img class="nh-ic nh-ic--ib is-on" data-w="0"[^>]*>'
    if n == 2: old = r'<img class="nh-ic nh-ic--inf" data-w="2"[^>]*>'
    if n == 3: old = r'<div class="wl-shelf nh-ic nh-ic--shelf" data-w="3">.*?</div>'
    sc = rf'<div class="nh-ic nh-sc(?: is-on)?" data-w="{n}">.*?</svg></div>'
    h, k = re.subn(sc if re.search(sc, h) else old, lambda _: new, h, flags=re.S); assert k == 1, (n, k)
put(0, svg(0, A1, UNDER)); put(2, svg(2, C2)); put(3, svg(3, D3))
h = re.sub(r'<span class="nh-(?:orb|cli)[ "].*?</svg>(?:</b></i>)?</span>', '', h, flags=re.S)   # the first version's flying clients and channels
open(P, 'w', encoding='utf-8').write(h)

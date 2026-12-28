"""The ball's four told scenes on /new-home/ (after the owner's designs A1, C2, D3), written into tools/i18n/newhome.html:
python3 tools/newhome/scenes.py. One picture each, 400 x 400 over the ball, six seconds a round (--T in
newhome.css); at rest each shows its last step."""
import math, re
P = 'tools/i18n/newhome.html'
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
LINK = 'M10 14a4.500 4.500 0 0 0 6.400.3l3-3a4.500 4.500 0 0 0-6.400-6.400l-1.500 1.500M14 10a4.500 4.500 0 0 0-6.400-.3l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.500-1.500'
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
TREE = ''.join(f'<radialGradient id="nt-{k}" cx=".38" cy=".3" r="{r}"><stop offset="0" stop-color="{a}"/><stop offset="{m}" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for k, r, m, a, b, c in (('k', .8, .34, '#6b6c74', '#2a2a2f', '#08080a'), ('r', .8, .38, '#ff9a9d', '#ec2a31', '#a30a10'), ('w', .85, .42, '#fff', '#eeeff4', '#9da1b0')))   # the little tree on its tab uses these
A1 = ('<defs>' + TREE + '<linearGradient id="ns-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eceef3"/></linearGradient><radialGradient id="ns-s"><stop offset="0" stop-color="#14161f" stop-opacity=".34"/><stop offset=".55" stop-color="#14161f" stop-opacity=".17"/><stop offset="1" stop-color="#14161f" stop-opacity="0"/></radialGradient></defs>'
  + ''.join(f'<g class="nr-s" style="--i:{i}">{icon(i, "#fff") if i < 4 else pic("coin", 288, 82)}</g>' for i in range(1, 5))
  + '<g class="nr-you">' + pic('you', 0, 88) + f'<text x="{cx}" y="{f(at(0)[1]+6.5)}" text-anchor="middle" font-weight="700" font-size="19" fill="#fff">You</text></g><g text-anchor="middle">'
  + ''.join(num_(i) for i in range(1, 5))
  + '<g font-weight="700" letter-spacing="-.3" fill="#0c0d10">' + say(1, 'You share', 'your link') + say(2, 'Your client', 'signs up') + say(3, 'They engage', 'with the markets', 21.5) + '</g>'
  + '<g class="nr-e"><text x="200" y="166" font-weight="500" font-size="18" fill="#6d707c">You earn up to</text><text x="199" y="226" font-weight="700" font-size="62" letter-spacing="-2.200" fill="#0c0d10">87%</text><text x="200" y="250" font-weight="500" font-size="16" fill="#6d707c">of the spread</text></g></g>')
UNDER = '<span class="nr"><svg viewBox="0 0 400 400" fill="none">' + ''.join(icon(i, '#a2a5b1') for i in range(1, 5)) + '</svg><i><img src="{{root}}assets/newhome/ring.webp" alt=""></i>' + ''.join(f'<b style="--k:{k}"><img src="{{{{root}}}}assets/newhome/coin.webp" alt=""></b>' for k in range(3)) + '</span>'

# C2: your link goes round to three channels, followers come, the money rides back to you (ring.py thin, plates.py's tile)
N = '{{root}}assets/newhome/'
IG = '<rect x="-15" y="-15" width="30" height="30" rx="9" stroke="#111216" stroke-width="3"/><circle r="7" stroke="#111216" stroke-width="3"/><circle cx="8.400" cy="-8.400" r="1.900" fill="#111216"/>'
TG = '<path d="M16.500-12.500-15.500.2c-1.300.5-1.200 1.900.1 2.300l7.800 2.400 3 9.300c.4 1.100 1.500 1.300 2.200.5l4.300-4.200 7.900 5.800c1 .7 2 .3 2.300-.9l5.900-26.400c.3-1.300-.4-1.900-1.500-1.500Z" fill="#111216"/><path d="m-6 4.500 16.500-11.500L-2.500 6.500l-.8 6.500" fill="#dfe1e7"/>'
YT = '<rect x="-18" y="-12.500" width="36" height="25" rx="7.500" fill="#e7131b"/><path d="M-4.500-6.800v13.600L7.200 0Z" fill="#fff"/>'
def person(k, a):
    x, y = at(a); return f'<g class="ni-p" style="--k:{k}"><circle cx="{f(x)}" cy="{f(y+3)}" r="17" fill="#14161f" opacity=".16"/><circle cx="{f(x)}" cy="{f(y)}" r="17" fill="url(#ns-t)" stroke="#fff" stroke-width="1.500"/><circle cx="{f(x)}" cy="{f(y-4.2)}" r="4.700" fill="#1b1c21"/><path d="M{f(x-8.6)} {f(y+8.6)}c0-5.400 3.200-7.800 8.600-7.800s8.600 2.400 8.600 7.800c0 .9-.5 1.400-1.400 1.400h-14.400c-.9 0-1.400-.5-1.400-1.400Z" fill="#1b1c21"/></g>'
def chan(k, a, g):
    x, y = at(a); return f'<g class="ni-t" style="--k:{k}">{pic("tile", a, 98)}<g transform="translate({f(x)} {f(y)}) scale(1.12)">{g}</g></g>'
line = lambda k, a, b, z=25: f'<g class="nt-w{" nt-end" if k == 2 else ""}" style="--k:{k}" font-size="{z}"><text x="200" y="{f(212-z*.42)}">{a}</text><text x="200" y="{f(212+z*.76)}">{b}</text></g>'
YOU = '<g class="nr-you">' + pic('you', 0, 88) + f'<text x="{cx}" y="{f(at(0)[1]+6.5)}" text-anchor="middle" font-weight="700" font-size="19" fill="#fff">You</text></g>'
C2 = (chan(0, 90, YT) + chan(0, 270, IG) + chan(1, 180, TG) + YOU
  + '<g text-anchor="middle" font-weight="700" letter-spacing="-.3" fill="#0c0d10">' + line(0, 'You post', 'your link', 24) + line(1, 'Followers', 'sign up', 24) + line(2, 'You earn', 'commissions', 24) + '</g>')
U2 = f'<span class="nr ni"><i><img src="{N}ring-thin.webp" alt=""></i><svg viewBox="0 0 400 400" fill="none">' + ''.join(person(k, a) for k, a in enumerate((58, 302, 122, 238, 151, 209))) + '</svg>' + ''.join(f'<b class="{c}" style="--k:{k}"><img src="{N}coin.webp" alt=""></b>' for k in range(3) for c in ('r', 'l')) + '</span>'

# the network: three bands one in another (ring.py tiers): yours, theirs, and the next; what every tier brings runs to you
def put_(n, x, y, w): return f'<image href="{N}{n}.webp" x="{f(x-w/2)}" y="{f(y-w/2)}" width="{w}" height="{w}"/>'
TIER = ((92, (110, 235)), (124, (80, 160, 265)), (156, (55, 125, 195, 300)))
def partner(t, k, a):
    x, y = at(a, TIER[t][0]); return f'<g class="nn-p{t+1}" style="--k:{k}">{put_("token", x, y, 39)}<circle cx="{f(x)}" cy="{f(y-3.3)}" r="4" fill="#1b1c21"/><path d="M{f(x-7.2)} {f(y+7.2)}c0-4.600 2.700-6.500 7.200-6.500s7.200 1.900 7.200 6.500c0 .8-.4 1.200-1.200 1.200h-12c-.8 0-1.200-.4-1.200-1.200Z" fill="#1b1c21"/></g>'
yx, yy = at(0, 124)
B1 = (''.join(partner(t, k, a) for t, (r, aa) in enumerate(TIER) for k, a in enumerate(aa)) + f'<g class="nr-you">{put_("you", yx, yy, 118)}<text x="200" y="{f(yy+9)}" text-anchor="middle" font-weight="700" font-size="26" fill="#fff">You</text></g>'
  + '<g text-anchor="middle" font-weight="700" letter-spacing="-.3" fill="#0c0d10">' + line(0, 'You invite', 'partners', 22) + line(1, 'They invite', 'theirs', 22) + line(2, 'Every tier', 'pays you', 22) + '</g>')
U1 = '<span class="nn">' + ''.join(f'<u class="nn{t}"><i><img src="{N}ring-tiers.webp" alt=""></i></u>' for t in (1, 2, 3)) + ''.join(f'<b style="--k:{k};--a:{aa[-1]+14}deg;--y:{f((200-r)/4)}%"><img src="{N}coin.webp" alt=""></b>' for r, aa in TIER for k in (0, 1)) + '</span>'

# D3: white label told straight: a blank label over three ready products, then the client's own, and its mark on each of them
def glyph3(c, r): return (f'<g stroke-linecap="round" stroke-width="2.800"><path d="M-17-8V17M17-11V13" stroke="{c}"/><path d="M0-19V9" stroke="{r}"/></g><rect x="-22" y="-3" width="10" height="14" rx="2.500" fill="{c}"/><rect x="-5" y="-13" width="10" height="16" rx="2.500" fill="{r}"/><rect x="12" y="-5" width="10" height="12" rx="2.500" fill="{c}"/>',
  f'<path d="M-13 1v9c0 4 6 7 13 7s13-3 13-7V1L0 7Z" fill="{c}"/><path d="M-25-4 0-15 25-4 0 7Z" fill="{r}"/><path d="M21-2v12" stroke="{r}" stroke-width="2.400" stroke-linecap="round"/><circle cx="21" cy="12" r="2.600" fill="{r}"/>',
  f'<path d="M-2-3h17a7 7 0 0 1 7 7v7a7 7 0 0 1-7 7l3 6-8-6H-2a6 6 0 0 1-6-6V3a6 6 0 0 1 6-6Z" fill="{c}"/><path d="M-15-17H7a7 7 0 0 1 7 7v8a7 7 0 0 1-7 7H-10l-7 7 1-7.200a7 7 0 0 1-6-6.800v-8a7 7 0 0 1 7-7Z" fill="{r}" stroke="#f4f5f8" stroke-width="2"/><path d="M-12-6h.1M-4-6h.1M4-6h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')
grey, live = glyph3('#9da1ad', '#b9bcc6'), glyph3('#17181d', '#e7131b')
YM = '<path d="m-4.300-5.200 4.300 6.200 4.300-6.200M0 1v4.700" stroke="{}" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/>'
def product(k, name):
    x = 102 + 98*k; t = f'<text x="{x}" y="275" text-anchor="middle" font-weight="700" font-size="13.500" fill="{{}}">{name}</text>'
    return (f'<g class="nw-t" style="--k:{k}">{put_("tile", x, 219, 114)}<g transform="translate({x} 219)">{grey[k]}</g>{t.format("#7f8390")}</g><g class="nw-c" style="--k:{k}"><rect x="{x-31}" y="188" width="62" height="62" rx="16" fill="#eff0f5"/><g transform="translate({x} 219)">{live[k]}</g>{t.format("#24252c")}</g>'
      f'<g class="nw-y" style="--k:{k}">{put_("you", x+32, 250, 37)}<g transform="translate({x+32} 249.500) scale(1.050)">{YM.format("#fff")}</g></g>')
way3 = [f'M200 133C200 {158 if x != 200 else 150} {x} {158 if x != 200 else 160} {x} 184' for x in (102, 200, 298)]
D3 = (''.join(f'<path d="{d}" stroke="#aeb1bd" stroke-width="4"/>' for d in way3) + ''.join(f'<path class="nw-r" pathLength="1" d="{d}" stroke="#e7131b" stroke-width="4.400"/>' for d in way3) + ''.join(product(k, n) for k, n in enumerate(('Brokerage', 'Academy', 'Communities')))
  + put_('plate-w', 200, 104, 240) + '<rect x="112" y="82" width="176" height="44" rx="11" stroke="#a3a7b3" stroke-width="1.800" stroke-dasharray="6 5"/><text x="200" y="111" text-anchor="middle" font-weight="600" font-size="19" fill="#7f8390">Your logo here</text>'
  + '<g class="nw-b">' + put_('plate-k', 200, 104, 240) + '<g transform="translate(142 104) scale(1.350)"><rect x="-10.500" y="-10.500" width="21" height="21" rx="6" fill="#fff"/>' + YM.format('#c40f16') + '</g><text x="163" y="111.500" font-weight="700" font-size="22" fill="#fff">YourBrand</text></g>'
  + '<g text-anchor="middle" font-weight="700" font-size="20.500" letter-spacing="-.2" fill="#0c0d10">' + ''.join(f'<text class="nt-w{" nt-end" if k == 2 else ""}" style="--k:{k}" x="200" y="327">{t}</text>' for k, t in enumerate(('Pick your products', 'Add your brand', 'Launch as your own'))) + '</g>')

h = open(P, encoding='utf-8').read()
def put(n, new):
    global h
    sc = rf'<div class="nh-ic nh-sc(?: is-on)?" data-w="{n}">.*?</svg></div>' if n != 1 or 'data-w="1"><svg class="nh-tree"' not in h else r'<div class="nh-ic nh-ic--tree" data-w="1">.*?</svg></div>'
    h, k = re.subn(sc, lambda _: new, h, flags=re.S); assert k == 1, (n, k)
for n, a in enumerate(((A1, UNDER), (B1, U1), (C2, U2), (D3,))): put(n, svg(n, *a))
open(P, 'w', encoding='utf-8').write(h)

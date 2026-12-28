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

# the other three share a caption of three sentences (--k), the middle of the band or the foot of the ball
N = '{{root}}assets/newhome/'
def put_(n, x, y, w): return f'<image href="{N}{n}.webp" x="{f(x-w/2)}" y="{f(y-w/2)}" width="{w}" height="{w}"/>'
end = lambda k: ' nt-end' if k == 2 else ''
line = lambda k, a, b, z=21: f'<g class="nt-w{end(k)}" style="--k:{k}" font-size="{z}"><text x="200" y="{f(212-z*.42)}">{a}</text><text x="200" y="{f(212+z*.76)}">{b}</text></g>'
foot = lambda *t: '<g text-anchor="middle" font-weight="700" font-size="20" letter-spacing="-.2" fill="#0c0d10">' + ''.join(f'<text class="nt-w{end(k)}" style="--k:{k}" x="200" y="339">{x}</text>' for k, x in enumerate(t)) + '</g>'

# the network: a tunnel of tiers that never ends (glass.py's lens; the tunnel is drawn live by newhome.js)
B1 = '<g class="nr-you"><text x="200" y="61" text-anchor="middle" font-weight="700" font-size="17" fill="#fff">You</text></g>' + foot('You invite partners', 'They invite theirs', 'Every tier pays you')
U1 = f'<span class="nn"><canvas data-live="1"></canvas><img src="{N}lens.webp" alt=""></span>'

# C2: your link goes round to three channels (ring.py channels), and round them breathes the audience, drawn live by newhome.js
CHAN = {270: 'M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500ZM12 8.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400M16.900 7.100h.01',
  90: 'M6.500 5.500h11a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4ZM10 9l5.200 3L10 15Z', 180: 'M21 3.500 2.800 10.600l6 2.300M21 3.500l-3.200 16-9-6.600M21 3.500 8.800 12.900v6.300l3.300-3.800'}
def chan(a, c): x, y = at(a, 104); return f'<path d="{CHAN[a]}" transform="translate({f(x-15)} {f(y-15)}) scale(1.250)" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
C2 = (''.join(f'<g class="ni-t" style="--k:{int(a == 180)}">{chan(a, "#fff")}</g>' for a in CHAN) + f'<g class="nr-you">{put_("you", 200, 96, 84)}<text x="200" y="102" text-anchor="middle" font-weight="700" font-size="18" fill="#fff">You</text></g>'
  + '<g text-anchor="middle" font-weight="700" letter-spacing="-.3" fill="#0c0d10">' + line(0, 'You post', 'your link') + line(1, 'Followers', 'sign up') + line(2, 'You earn', 'commissions') + '</g>')
U2 = f'<span class="nr ni"><canvas data-live="2"></canvas><svg viewBox="0 0 400 400" fill="none">' + ''.join(chan(a, '#a2a5b1') for a in CHAN) + f'</svg><i><img src="{N}ring-channels.webp" alt=""></i>' + ''.join(f'<b class="{c}" style="--k:{k}"><img src="{N}coin.webp" alt=""></b>' for k in range(3) for c in ('r', 'l')) + '</span>'

# D3: the platform taken apart (glass.py): three sheets of black glass, on top the blank white label, which becomes the client's own;
# the words lie on the glass: the plane is turned 45 degrees and seen from 33
LIE = 'matrix(.7071 .3851 -.7071 .3851 200 200)'
def sheet(k, dy, name): return f'<b class="nw nw{k}" style="--y:{dy/4}%"><img src="{N}sheet.webp" alt=""><img class="nw-on" style="--k:{k}" src="{N}sheet-lit.webp" alt=""><svg viewBox="0 0 400 400" fill="none"><text transform="{LIE}" y="67" text-anchor="middle" font-weight="600" font-size="16.500" letter-spacing=".3" fill="#fff">{name}</text></svg></b>'
def top(c, n, body): return f'<b class="nw {c}" style="--y:-18%"><img src="{N}{n}.webp" alt=""><svg viewBox="0 0 400 400" fill="none"><g transform="{LIE}">{body}</g></svg></b>'
U3 = ('<span class="nw-s">' + sheet(1, 38, 'Communities') + sheet(2, 4, 'Academy') + sheet(3, -30, 'Brokerage')
  + top('nw4', 'blank', '<rect x="-64" y="-64" width="128" height="128" rx="24" stroke="#a9adb9" stroke-width="2" stroke-dasharray="7 6"/><text y="7" text-anchor="middle" font-weight="600" font-size="20" fill="#8b8f9c">Your logo</text>')
  + top('nw5', 'brand', '<g transform="translate(0 -20) scale(2.250)"><rect x="-10.500" y="-10.500" width="21" height="21" rx="6" fill="#fff"/><path d="m-4.300-5.200 4.300 6.200 4.300-6.200M0 1v4.700" stroke="#d3121a" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round"/></g><text y="37" text-anchor="middle" font-weight="700" font-size="24" fill="#fff">YourBrand</text>') + '</span>')
D3 = foot('Pick your products', 'Add your brand', 'Launch as your own')

h = open(P, encoding='utf-8').read()
def put(n, new):
    global h
    sc = rf'<div class="nh-ic nh-sc(?: is-on)?" data-w="{n}">.*?</svg></div>' if n != 1 or 'data-w="1"><svg class="nh-tree"' not in h else r'<div class="nh-ic nh-ic--tree" data-w="1">.*?</svg></div>'
    h, k = re.subn(sc, lambda _: new, h, flags=re.S); assert k == 1, (n, k)
for n, a in enumerate(((A1, UNDER), (B1, U1), (C2, U2), (D3, U3))): put(n, svg(n, *a))
open(P, 'w', encoding='utf-8').write(h)

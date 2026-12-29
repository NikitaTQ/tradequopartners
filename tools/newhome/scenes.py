"""The ball's four told scenes on /new-home/ (after the owner's designs A1, C2, D3), written into tools/i18n/newhome.html:
python3 tools/newhome/scenes.py. One picture each, 400 x 400 over the ball, six seconds a round (--T in
newhome.css); at rest each shows its last step."""
import math, re
P = 'tools/i18n/newhome.html'
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
LINK = 'M10 14a4.500 4.500 0 0 0 6.400.3l3-3a4.500 4.500 0 0 0-6.400-6.400l-1.500 1.500M14 10a4.500 4.500 0 0 0-6.400-.3l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.500-1.500'
def img(n, cls=''): return f'<picture><source srcset="{{{{root}}}}assets/newhome/{n}.avif" type="image/avif"><img{cls} src="{{{{root}}}}assets/newhome/{n}.webp" alt=""></picture>'
def svg(n, body, under=''): return f'<div class="nh-ic nh-sc{" is-on" if n == 0 else ""}" data-w="{n}">{under}<svg viewBox="0 0 400 400" fill="none" aria-hidden="true">{body}</svg></div>'

# A1: one ring (ring.py) from you and back to you. It fills step by step, and the middle shows what is going on; the last
# step is money: a coin (coin.py), coins riding on to you, and what you earn. At rest the picture is the last step
cx, cy, R = 200, 200, 131
at = lambda a, r=R: (cx+r*math.sin(math.radians(a)), cy-r*math.cos(math.radians(a)))
ICON = [LINK, 'M12 11.200a3.900 3.900 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800M4.800 20.400c.3-4.200 3.200-6.300 7.200-6.300s6.900 2.100 7.200 6.300', 'M3.500 16.500 9 11l4 4 7.500-8M15.500 6.500h5.300v5.300', 'M12 4.500v15M16 8.300c-.7-1.200-2.200-1.900-4-1.900-2.300 0-4 1-4 2.700 0 3.900 8.200 1.900 8.200 5.800 0 1.700-1.800 2.800-4.200 2.800-2 0-3.700-.8-4.400-2.200']
def icon(i, c):
    x, y = at(72*i); return f'<path d="{ICON[i-1]}" transform="translate({f(x-15)} {f(y-15)}) scale(1.25)" stroke="{c}" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/>'
def pic(n, a, w): x, y = at(a); return f'<image href="{{{{root}}}}assets/newhome/{n}.webp" x="{f(x-w/2)}" y="{f(y-w/2)}" width="{w}" height="{w}"/>'
def num_(i):
    X, Y = at(72*i, 87 if i == 4 else 94); return f'<text x="{f(X)}" y="{f(Y+5.8)}" font-weight="700" font-size="16" fill="{("", "#1c0508", "#7a0a10", "#c40f16", "#e7131b")[i]}">{i}</text>'
# the pieces the middle is made of: a disc with its shadow, a person, the glass candles (candles.py)
N = '{{root}}assets/newhome/'
def put_(n, x, y, w): return f'<image href="{N}{n}.webp" x="{f(x-w/2)}" y="{f(y-w/2)}" width="{w}" height="{w}"/>'
disc = lambda c: f'<ellipse cx="200" cy="254" rx="50" ry="13" fill="url(#ns-s)"/><circle cx="200" cy="200" r="50" fill="{c}" stroke="#fff" stroke-width="4"/>'
man_ = lambda x, y, r, c: f'<circle cx="{f(x)}" cy="{f(y-r*.26)}" r="{f(r*.31)}" fill="{c}"/><path d="M{f(x-r*.55)} {f(y+r*.55)}c0-{f(r*.35)} {f(r*.21)}-{f(r*.5)} {f(r*.55)}-{f(r*.5)}s{f(r*.55)} {f(r*.15)} {f(r*.55)} {f(r*.5)}Z" fill="{c}"/>'
CANDLES = lambda x, y, dx, dy: (('candle-red', x-dx, y+dy), ('candle-clear', x, y), ('candle-red', x+dx, y-dy))
A1 = ('<defs><linearGradient id="ns-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eceef3"/></linearGradient><radialGradient id="ns-s"><stop offset="0" stop-color="#14161f" stop-opacity=".34"/><stop offset=".55" stop-color="#14161f" stop-opacity=".17"/><stop offset="1" stop-color="#14161f" stop-opacity="0"/></radialGradient></defs>'
  + ''.join(f'<g class="nr-s" style="--i:{i}">{icon(i, "#fff") if i < 4 else pic("coin", 288, 82)}</g>' for i in range(1, 5))
  + '<g class="nr-you">' + pic('you', 0, 88) + f'<text x="{cx}" y="{f(at(0)[1]+6.5)}" text-anchor="middle" font-weight="700" font-size="19" fill="#fff">You</text></g><g text-anchor="middle">'
  + ''.join(num_(i) for i in range(1, 5))
  + '<g class="nr-t" style="--i:1">' + disc('url(#np-a)') + f'<path d="{LINK}" transform="translate(167 167) scale(2.750)" stroke="#fff" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/></g>'
  + '<g class="nr-t" style="--i:2">' + disc('url(#ns-t)') + man_(200, 203, 46, '#17181d') + '<circle cx="233" cy="231" r="16" fill="#e7131b" stroke="#fff" stroke-width="4"/><path d="m226 231.500 5 5 9-10" stroke="#fff" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></g>'
  + '<g class="nr-t" style="--i:3">' + ''.join(put_(n, x, y, 104) for n, x, y in CANDLES(200, 200, 42, 21)) + '</g>'
  + '<g class="nr-e"><text x="200" y="166" font-weight="500" font-size="18" fill="#6d707c">You earn up to</text><text x="199" y="226" font-weight="700" font-size="62" letter-spacing="-2.200" fill="#0c0d10">87%</text><text x="200" y="250" font-weight="500" font-size="16" fill="#6d707c">of the spread</text></g></g>')
UNDER = '<span class="nr"><svg viewBox="0 0 400 400" fill="none">' + ''.join(icon(i, '#a2a5b1') for i in range(1, 5)) + '</svg><i>' + img('ring') + '</i>' + ''.join(f'<b style="--k:{k}"><img src="{{{{root}}}}assets/newhome/coin.webp" alt=""></b>' for k in range(3)) + '</span>'

# the network: a tunnel of tiers that never ends (glass.py's lens; the tunnel, and the coin every tier sends you, are drawn live by newhome.js)
B1 = f'<g class="nr-you">{put_("you", 200, 75, 88)}<text x="200" y="81.500" text-anchor="middle" font-weight="700" font-size="19" fill="#fff">You</text></g>'
U1 = f'<span class="nn">{img("lens")}<canvas data-live="1" data-coin="{N}coin.webp"></canvas></span>'

# C2: your link goes round to three channels (ring.py channels); people come out of the audience round them and take their seats on the
# band, their coins run to you (all live, newhome.js). The phone in the middle shows each step without a word: post, sign-ups, market, money
CHAN = {270: 'M8 3.500h8A4.500 4.500 0 0 1 20.500 8v8a4.500 4.500 0 0 1-4.500 4.500H8A4.500 4.500 0 0 1 3.500 16V8A4.500 4.500 0 0 1 8 3.500ZM12 8.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400M16.900 7.100h.01',
  90: 'M6.500 5.500h11a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4ZM10 9l5.200 3L10 15Z', 180: 'M21 3.500 2.800 10.600l6 2.300M21 3.500l-3.200 16-9-6.600M21 3.500 8.800 12.900v6.300l3.300-3.800'}
def chan(a, c): x, y = at(a, 104); return f'<path d="{CHAN[a]}" transform="translate({f(x-16.800)} {f(y-16.800)}) scale(1.400)" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
def scr(k, body, bg): return f'<g class="{"nr-e" if k == 4 else "nr-t"} np" style="--i:{k}"><rect x="160" y="128" width="80" height="148" fill="{bg}"/>{body}</g>'
row = lambda k, y: f'<g class="np-r" style="--k:{k}"><rect x="167" y="{y}" width="66" height="25" rx="8" fill="#fff"/><circle cx="180" cy="{y+12.500}" r="8.500" fill="#e9ebf0"/>{man_(180, y+12.800, 8.500, "#1b1c21")}<rect x="193" y="{y+9.500}" width="17" height="6" rx="3" fill="#c9ccd6"/><circle cx="222.500" cy="{y+12.500}" r="6.500" fill="#e7131b"/><path d="m{219.300} {y+12.600} 2.400 2.500 4-4.700" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></g>'
SCREEN = ['<defs><clipPath id="np-s"><rect x="161" y="129" width="78" height="146" rx="14.500"/></clipPath><linearGradient id="np-a" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ff4a50"/><stop offset="1" stop-color="#a80a11"/></linearGradient><linearGradient id="np-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe2ea"/></linearGradient></defs>',
  scr(1, f'<circle cx="174" cy="152" r="6.500" fill="#e7131b"/>{man_(174, 152.300, 6.500, "#fff")}<rect x="184" y="149.500" width="30" height="5" rx="2.500" fill="#c9ccd6"/><rect x="167" y="163" width="66" height="60" rx="9" fill="url(#np-a)"/>{man_(200, 199, 34, "#fff")}<path d="M175.500 236.800c-6.400-4-6.900-9-3.300-10 1.700-.4 2.900.6 3.300 1.700.4-1.100 1.600-2.100 3.300-1.700 3.600 1 3.100 6-3.300 10Z" fill="#e7131b"/><rect x="186" y="229" width="38" height="5" rx="2.500" fill="#d9dbe2"/><g class="np-l"><rect x="167" y="244" width="66" height="22" rx="11" fill="#e7131b"/><path d="{LINK}" transform="translate(190 245) scale(.830)" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></g>', '#fff'),
  scr(2, row(0, 150) + row(1, 180) + row(2, 210) + row(3, 240), '#dfe1e8'),
  scr(3, '<rect x="160" y="128" width="80" height="148" fill="url(#np-w)"/>' + ''.join(f'<g class="np-c" style="--k:{k}">{put_(n, x, y, 64)}</g>' for k, (n, x, y) in enumerate(CANDLES(200, 210, 26, 28.5))), '#fff'),
  scr(4, put_('coin', 200, 192, 92) + '<path class="np-u" d="M200 262v-22M191 248.500l9-9.500 9 9.500" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>', 'url(#np-a)')]
C2 = ('<g transform="translate(14 17.500) scale(.930)">' + put_('phone', 200, 200, 400) + '</g>' + ''.join(f'<g class="ni-t" style="--k:{int(a == 180)}">{chan(a, "#fff")}</g>' for a in CHAN) + f'<g class="nr-you">{put_("you", 200, 96, 84)}<text x="200" y="102" text-anchor="middle" font-weight="700" font-size="18" fill="#fff">You</text></g>'
  + f'<g transform="translate(14 17.500) scale(.930)"><g clip-path="url(#np-s)"><rect x="160" y="128" width="80" height="148" fill="#eceef3"/>{"".join(SCREEN)}</g><rect x="187" y="{f(134)}" width="26" height="6.500" rx="3.200" fill="#050506"/></g>')
U2 = f'<span class="nr ni"><canvas data-live="2"></canvas><svg viewBox="0 0 400 400" fill="none">' + ''.join(chan(a, '#a2a5b1') for a in CHAN) + f'</svg><i>{img("ring-channels")}</i><canvas data-live="2" data-people data-coin="{N}coin.webp"></canvas></span>'

# D3: the platform (glass.py): three sheets of smoked glass and the blank white label, which becomes the client's own; the words lie on
# the glass: the plane is turned 45 degrees and seen from 33
LIE = 'matrix(.7071 .3851 -.7071 .3851 200 200)'
WORK = {'Brokerage': 'M4 19.500V4.500M4 19.500h16M8 15.500l3.600-4.200 2.800 2.400L19.500 7.500M15.500 7.500h4v4', 'Academy': 'M2.500 9 12 5l9.500 4L12 13 2.500 9ZM6.500 11.200v4.600c3 2.200 8 2.200 11 0v-4.600M21.500 9v5.500', 'Communities': 'M4 5h11.500v8.500H9l-3.500 3v-3H4V5ZM18.500 9H20v8.500h-1.500v3l-3.500-3H9.500'}
def sheet(r, x, y, name): return f'<b class="nw nw{r+1}" data-r="{r}" style="--x:{x}%;--y:{y}%">{img("sheet")}{img("sheet-lit", ' class="nw-on"')}<svg viewBox="0 0 400 400" fill="none"><g transform="{LIE}"><text x="2" y="55" text-anchor="middle" font-weight="600" font-size="19" letter-spacing=".2" fill="#fff">{name}</text><path d="{WORK[name]}" transform="translate(-29 -43) scale(2.400)" stroke="#fff" stroke-width="1.350" stroke-linecap="round" stroke-linejoin="round"/></g></svg></b>'
# three products, each of them enough: the brand comes down on one after another and stays on the third (newhome.js turns the order round)
U3 = ('<span class="nw-s"><b class="nw nw4" style="--x:0%;--y:-17.500%">' + f'{img("blank")}<svg viewBox="0 0 400 400" fill="none"><g transform="{LIE}"><rect x="-60" y="-68" width="120" height="120" rx="24" stroke="#a9adb9" stroke-width="2" stroke-dasharray="7 6"/><text y="0" text-anchor="middle" font-weight="600" font-size="22" fill="#8b8f9c">Your logo</text></g></svg></b>'
  + sheet(0, -22, -5.5, 'Brokerage') + sheet(1, 22, -5.5, 'Academy') + sheet(2, 0, 6.5, 'Communities') + f'<b class="nw nw5" data-brand>{img("brand")}</b></span>')
D3 = ''

# the caption under the ball: the step's number and words, and a line that fills up as the round goes on
SAY = (('You share your link', 'Your client signs up', 'They engage with the markets', 'You get paid daily'), ('You invite partners', 'They invite theirs', 'Every tier pays you'),
  ('You post your link', 'Followers sign up', 'They engage with the markets', 'You earn commissions'), ('Pick one or combine', 'Add your brand', 'Launch as your own'))
WAY = (('Refer Clients', ''), ('Build a Network', 'partner-network/'), ('Monetize Your Audience', 'for-influencers/'), ('Launch Your Brand', 'white-label/'))   # on phones the beads have no words: the way's name stands over its steps and leads to its page
def cap(n, t):
    m = len(t); c = lambda i: ('nr-e' if i == 3 else 'nr-t') if m == 4 else 'nt-w' + ' nt-end' * (i == 2)
    return f'<div class="nh-cap{" is-on" if n == 0 else ""}" data-w="{n}"><a class="nh-name" href="{{{{root}}}}{WAY[n][1]}">{WAY[n][0]}<svg viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 7h17M12.500 1.500 18 7l-5.500 5.500"/></svg></a>' + ''.join(f'<b aria-hidden="true" class="{c(i)}" style="--i:{i+1};--k:{i}"><em>{i+1}</em>{x}</b>' for i, x in enumerate(t)) + f'<i class="nh-bar" style="--n:{m}"></i></div>'

h = open(P, encoding='utf-8').read()
def put(n, new):
    global h
    sc = rf'<div class="nh-ic nh-sc(?: is-on)?" data-w="{n}">.*?</svg></div>' if n != 1 or 'data-w="1"><svg class="nh-tree"' not in h else r'<div class="nh-ic nh-ic--tree" data-w="1">.*?</svg></div>'
    h, k = re.subn(sc, lambda _: new, h, flags=re.S); assert k == 1, (n, k)
for n, a in enumerate(((A1, UNDER), (B1, U1), (C2, U2), (D3, U3))): put(n, svg(n, *a))
h, k = re.subn(r'(<div class="nh-caps"[^>]*>).*?(</div><!-- /caps -->)', lambda m: m[1] + ''.join(cap(n, t) for n, t in enumerate(SAY)) + m[2], h, flags=re.S); assert k == 1
open(P, 'w', encoding='utf-8').write(h)

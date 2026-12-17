#!/usr/bin/env python3
"""The home page's first screen on desktops, third design (owner, 18 December 2026: tools/hero4/design.webp, 1774 x 887):
white silk waves, "HOW IT WORKS" and three steps in large type on the left (01 INVITE CLIENTS + a glass pill "VIA YOUR
LINK"; 02 THEY ENGAGE WITH THE MARKETS; 03 EARN UP TO 87% OF THE SPREAD. GET PAID DAILY.), the request card on the
right (the page's glass card, site.css .tq-gcard). The words are the page's (18 languages); this cuts the pictures:

  site/assets/hero4/bg-l.webp   the background in two layers: the design with its words, numbers and pill wiped, its
  site/assets/hero4/bg-r.webp   card and the card's shadow wiped and the ripple rings carried on through their place
                                (the ripples and the folds round it stay exactly as drawn), 32 rows above (its top
                                reflected, under the header's shadow) and 110 below (the waves run on and fade), cut
                                along its whitest path between the steps and the card; the page lays the left layer at
                                the screen's left edge and the right one at its right edge, its blocks centred between
  site/assets/hero4/pill.webp   the glass pill (2x), its icon and words wiped (each row blended from the glass either
                                side), transparent round it: its shading and shadow taken as a grey veil over the
                                design's white (254), so it sits on any light ground; the page lays it as a 9-slice
                                border-image under its own icon and words

Run: python3 tools/hero4/make.py
"""
import os
import numpy as np
from PIL import Image
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero4')
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
H, W = D.shape[:2]


def laplace_fill(img, mask):
    m = mask.copy()
    m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    ys, xs = np.nonzero(m)
    idx = -np.ones(m.shape, int)
    idx[ys, xs] = np.arange(len(ys))
    n = len(ys)
    rows, cols, vals = [np.arange(n)], [np.arange(n)], [np.full(n, 4.0)]
    b = np.zeros((n, img.shape[2]))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = ys + dy, xs + dx
        inner = idx[ny, nx] >= 0
        rows.append(np.nonzero(inner)[0]); cols.append(idx[ny[inner], nx[inner]]); vals.append(-np.ones(int(inner.sum())))
        b[~inner] += img[ny[~inner], nx[~inner]]
    A = sp.csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsc()
    out = img.copy()
    out[ys, xs] = spsolve(A, b)
    return out


def box(x0, y0, x1, y1, h=H, w=W):
    m = np.zeros((h, w), bool)
    m[y0:y1, x0:x1] = True
    return m


# ---- the background ------------------------------------------------------------------------------------------------
# 1. the words, numbers and the pill wiped: only their own pixels (dark or red, 5 px more) and the pill with its shadow,
#    so the folds that run under the steps stay whole (a box wiped with them cut the folds off: owner, 18 Dec 2026)
from scipy.ndimage import binary_dilation
L = D.mean(2)
RED = (D[..., 0] - D[..., 1] > 60) & (D[..., 0] > 120)
ink = box(55, 188, 1050, 722) & ((L < 200) | RED)
ink = binary_dilation(ink, iterations=5) | box(558, 284, 1032, 404)
bg = laplace_fill(D, ink)
# 2. the design's card with its shadow under it (1060..1756 x 30..887) wiped and the ripple rings carried on through
#    its place, so the page's card can sit anywhere over the right layer (owner, 19 Dec 2026: the two blocks centred,
#    the waves in the corners untouched). The rings around the card run round a centre under it (CX, CY: where the
#    visible arcs above, left and right of the card point to); the place is unrolled round that centre and each ring is
#    carried through it from where it shows either side (linear along the ring); the middle, which no ring outside
#    reaches, is the rings' own mean. The ground below the design is white, so the rings fade into it. Then only the
#    swirl's outer arcs and the arcs at the card's right edge keep their relief (below).
from scipy.ndimage import map_coordinates
CX, CY = 1554.0, 587.0
PADB = 200
img = np.concatenate([bg, np.full((PADB, W, 3), 254.0)], axis=0)
HP = img.shape[0]
yy, xx = np.mgrid[0:HP, 0:W]
hole = (xx >= 1060) & (xx <= 1756) & (yy >= 30) & (yy <= H + 110)
R = int(np.hypot(max(CX - 1060, 1756 - CX), max(CY - 30, H + 110 - CY))) + 40
NT = int(2 * np.pi * R)
rr_ = np.arange(R)[:, None]
th_ = np.linspace(-np.pi, np.pi, NT, endpoint=False)[None, :]
py = CY + rr_ * np.sin(th_)
px = CX + rr_ * np.cos(th_)
inside = (px >= 0) & (px <= W - 1) & (py >= 0) & (py <= HP - 1)
known = inside & (map_coordinates(hole.astype(float), [py, px], order=0, mode='nearest') < 0.5)
P = np.stack([map_coordinates(img[..., c], [py, px], order=1, mode='nearest') for c in range(3)], -1)
F = P.copy()
has = np.zeros(R, bool)
idx = np.arange(NT)
for i_ in range(R):
    k = np.nonzero(known[i_])[0]
    if len(k) < 3:
        continue
    has[i_] = True
    kk = np.concatenate([k - NT, k, k + NT])
    for c in range(3):
        F[i_, :, c] = np.interp(idx, kk, np.concatenate([P[i_, k, c]] * 3))
first = int(np.argmax(has))
F[:first] = F[first].mean(0)
hy, hx = np.nonzero(hole)
rh = np.hypot(hx - CX, hy - CY)
ti = (np.arctan2(hy - CY, hx - CX) + np.pi) / (2 * np.pi) * NT
filled = img.copy()
for c in range(3):
    Fc = np.concatenate([F[..., c], F[:, :1, c]], 1)
    filled[hy, hx, c] = map_coordinates(Fc, [rh, ti], order=1, mode='nearest')
# the swirl as if the design had no card (owner, 19 Dec 2026): its arcs go on as a fan over the rings' middle, the way
# they show above, left and right of the card, and fade out below the middle and at the very middle (no whole rings, no
# bullseye: "not like water"); where arcs come up to the place's edge (its top half) they run on a little.
from scipy.ndimage import distance_transform_edt, gaussian_filter as _gf
dist = distance_transform_edt(hole)
kn = (~hole).astype(float)
rr2 = np.hypot(xx - CX, yy - CY)
wr = np.clip((rr2 - 330.0) / 110.0, 0, 1)           # only the outer arcs: a band along the top and the right side
wr = wr * wr * (3 - 2 * wr)
wv = np.clip((CY - 110.0 - yy) / 200.0, 0, 1)       # the arcs as a fan over the middle, down to where the design's end
wv = wv * wv * (3 - 2 * wv)                         # above, left and right of its card; none below (silk is smooth there)

# the ground under it: a smooth sheet drawn from what is round the place (harmonic, at half size, from the outside
# pixels blurred 20 px), with no shading of the rings
kn3 = kn[..., None]
mu3 = np.stack([_gf(img[..., c] * kn, 20) for c in range(3)], -1) / np.maximum(_gf(kn, 20), 1e-3)[..., None]
mu3 = np.where(kn3 > 0, mu3, 254.0)
h2, w2 = HP // 2, W // 2
from scipy.ndimage import zoom as _zoom
muh = mu3[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2, 3).mean((1, 3))      # half size, kept in fractions (no banding)
holeh = hole[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2).any((1, 3))
sheet = laplace_fill(muh, binary_dilation(holeh, iterations=1))
sheet = np.stack([_zoom(sheet[..., c], 2, order=3) for c in range(3)], -1)
sheet = np.pad(sheet, ((0, HP - sheet.shape[0]), (0, W - sheet.shape[1]), (0, 0)), mode='edge')
# the rings' fill itself meets what is round the place exactly (each ring starts from its own pixels there), so it is
# kept whole along the place's edge where arcs come in (fading over ~40 px); elsewhere the smooth sheet
em = np.clip((560.0 - yy) / 160.0, 0, 1)            # the arcs come in at the top half only (lower down, all round
em = em * em * (3 - 2 * em)                          # the place is smooth and the sheet meets it by itself)
# the fan's arcs go on as relief only (the fill less its 30 px blur) on the sheet, so their band has no edge of its own
ring_d = filled - np.stack([_gf(filled[..., c], 30) for c in range(3)], -1)
eg = (np.exp(-dist / 40.0) * em)[..., None]
fan = (wr * wv)[..., None]
filled = np.where(hole[..., None], sheet + eg * (filled - sheet) + (1 - eg) * fan * ring_d, filled)
bg = filled[:H]
ring_below = filled[H:H + 110]          # the rings' run on below the design (x 1060..1756), fading into the white ground

# 3. the page keeps the blocks at their 1440 px size and lays the design's two halves against the screen's two edges
#    (owner, 19 Dec 2026: the waves at the very edges, one fold bottom left and one swirl top right, and no block bigger):
#    the design is cut along its whitest path between the steps and the card into a left and a right layer, each fading
#    out over FADE px either side of that path, where the design is white anyway; the page lays the left one at the
#    screen's left edge (at the blocks' scale, at most 1440 / 1774) and the right one, the swirl, at its right edge (at
#    the screen's own scale, so it keeps hugging the centred card), white between them; up to 1440 px the two meet into
#    the design exactly.
#    Below: BELOW rows where the folds run on down to the right (about 1 in 3 at the foot) and fade to white.
#    Above: TOP rows where the arcs run on up along their own direction: they lie under the header's shadow, so the
#    ripples go on up under it with no line where the picture starts.
BELOW, TOP, FADE = 110, 32, 36
foot = bg[H - 1]
xsd = np.arange(W)
below = np.stack([foot[np.clip(np.round(xsd - k * 3.0).astype(int), 0, W - 1)] for k in range(1, BELOW + 1)], axis=0)
tb = np.clip(np.arange(1, BELOW + 1) / float(BELOW), 0, 1)
tb = (tb * tb * (3 - 2 * tb))[:, None, None]
# the folds end at about x 900 at the foot; going on down to the right they melt away before x 990, so they never
# reach the cut between the two layers (the design's foot is white from 920 to past the card)
hx = np.clip((990.0 - xsd) / 90.0, 0, 1)
hx = (hx * hx * (3 - 2 * hx))[None, :, None]
below = 255.0 - (255.0 - below) * (1 - tb) * hx
# under the card's place: the rings' own run on (step 2), faded the same way
rb = (xsd >= 1060) & (xsd <= 1756)
below[:, rb] = 255.0 - (255.0 - ring_below[:, rb]) * (1 - tb)
# above the design: each arc goes on up along its own direction (not a mirror, which folded the arcs into chevrons
# under the header: owner, 19 Dec 2026). The arcs' direction at the top is read from the design's first 40 rows (the
# structure of its detail), each column's row 2 carried up along it.
from scipy.ndimage import sobel as _sobel, gaussian_filter1d as _g1
Lt = bg[:60].mean(2)
ht = _gf(Lt - _gf(Lt, 12), 1.5)
gxt, gyt = _sobel(ht, 1), _sobel(ht, 0)
Jxx, Jyy, Jxy = (_gf(gxt * gxt, 6)[2:40].sum(0), _gf(gyt * gyt, 6)[2:40].sum(0), _gf(gxt * gyt, 6)[2:40].sum(0))
thn = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy)            # the across-the-arc direction, per column
coh = np.hypot(Jxx - Jyy, 2 * Jxy)
tx, ty = -np.sin(thn), np.cos(thn)                    # along the arc
slope = np.clip(tx / np.where(np.abs(ty) < 1e-3, 1e-3, ty), -3, 3)
slope = _g1(slope * coh, 10) / np.maximum(_g1(coh, 10), 1e-6)
xs_ = np.arange(W, dtype=np.float64)
row2 = bg[2]
above = np.stack([np.stack([np.interp(xs_ + (k + 2) * slope, xs_, row2[:, c]) for c in range(3)], -1) for k in range(TOP, 0, -1)], 0)
full = np.concatenate([above, bg, below], axis=0)
HH = full.shape[0]
# the whitest path from top to bottom between x 700 and 1000 (at most 1 px across per row), then smoothed
from scipy.ndimage import gaussian_filter, gaussian_filter1d, minimum_filter1d
dark = gaussian_filter(255.0 - full.min(2), 3)
X0, X1 = 700, 1000
cost = dark[:, X0:X1] + 0.02                       # a little for the length, so the path goes straight where all is white
acc = cost.copy()
for y in range(1, HH):
    acc[y] += minimum_filter1d(acc[y - 1], 3, mode='nearest')
path = np.zeros(HH, int)
path[-1] = int(np.argmin(acc[-1]))
for y in range(HH - 2, -1, -1):
    c = path[y + 1]
    lo, hi = max(0, c - 1), min(X1 - X0, c + 2)
    path[y] = lo + int(np.argmin(acc[y, lo:hi]))
seam = gaussian_filter1d(path.astype(np.float64) + X0, 25, mode='nearest')
yy, xx = np.mgrid[0:HH, 0:W]
t = np.clip((xx - seam[:, None] + FADE) / (2.0 * FADE), 0, 1)
t = t * t * (3 - 2 * t)                            # 0 left of the path, 1 right of it
zone = np.abs(xx - seam[:, None]) <= FADE
dz = np.where(zone, 255 - full.min(2), 0)
yz, xz = np.unravel_index(np.argmax(dz), dz.shape)
print('seam x %d..%d; darkest in the fade zone %.1f (of 255) at x %d, row %d of the design; mean %.2f' % (seam.min(), seam.max(), dz.max(), xz, yz - TOP, (255 - full.min(2))[zone].mean()))
xl = int(np.ceil(seam.max() + FADE)) + 2
xr = int(np.floor(seam.min() - FADE)) - 2
# the left layer lies on the panel's foot and the right one at its top, so on tall windows the left one's top edge and
# the right one's foot lie on the page's white (255; the design's white is 254): both fade out there over 60 px
ry = np.arange(HH)[:, None]
e = np.clip(ry / 60.0, 0, 1); e = e * e * (3 - 2 * e)
f = np.clip((HH - 1 - ry) / 60.0, 0, 1); f = f * f * (3 - 2 * f)
tR = t * f                                         # the right layer's alpha fades out at its foot
t = 1 - (1 - t) * e                                # the left layer's alpha (1 - t) fades in from its top edge
rgb = np.clip(full + 0.5, 0, 255).astype(np.uint8)
aL = np.clip((1 - t) * 255 + 0.5, 0, 255).astype(np.uint8)
aR = np.clip(tR * 255 + 0.5, 0, 255).astype(np.uint8)
os.makedirs(OUT, exist_ok=True)
Image.fromarray(np.dstack([rgb[:, :xl], aL[:, :xl]]), 'RGBA').save(os.path.join(OUT, 'bg-l.webp'), 'WEBP', quality=88, alpha_quality=100, method=6)
Image.fromarray(np.dstack([rgb[:, xr:], aR[:, xr:]]), 'RGBA').save(os.path.join(OUT, 'bg-r.webp'), 'WEBP', quality=88, alpha_quality=100, method=6)
print('layers: left 0..%d, right %d..%d, %d rows (%d above the design, %d below)' % (xl, xr, W, HH, TOP, BELOW))

# ---- the pill ------------------------------------------------------------------------------------------------------
PX0, PY0, PX1, PY1 = 560, 288, 1028, 400                           # the pill (face 574..1013 x 299..376) and its shadow
p = D[PY0:PY1, PX0:PX1].copy()
ph, pw = p.shape[:2]
x0, x1, y0, y1 = 598 - PX0, 996 - PX0, 311 - PY0, 366 - PY0       # the icon and the words
xs = np.arange(x0, x1)
tt = ((xs - x0) / max(1, x1 - 1 - x0))[:, None]
for y in range(y0, y1):
    lft = np.median(p[y, x0 - 10:x0], 0); rgt = np.median(p[y, x1:x1 + 10], 0)
    p[y, x0:x1] = lft * (1 - tt) + rgt * tt
WH = 254.0
a = np.clip((WH - p.min(2)) / 134.0, 0, 1)                         # a grey veil over the design's white
c = (p - (1 - a[..., None]) * WH) / np.maximum(a[..., None], 1e-3)
c = np.where(a[..., None] > 0.01, c, 255.0)
ex = np.clip(np.minimum.reduce([np.mgrid[0:ph, 0:pw][1], pw - 1 - np.mgrid[0:ph, 0:pw][1], np.mgrid[0:ph, 0:pw][0], ph - 1 - np.mgrid[0:ph, 0:pw][0]]) / 5.0, 0, 1)
a = a * ex
im = Image.fromarray(np.clip(np.dstack([np.clip(c, 0, 255), a * 255]) + 0.5, 0, 255).astype(np.uint8), 'RGBA')
im = im.resize((pw * 2, ph * 2), Image.LANCZOS)
im.save(os.path.join(OUT, 'pill.webp'), 'WEBP', quality=92, alpha_quality=100, method=6)
for f in ('bg-l.webp', 'bg-r.webp', 'pill.webp'):
    print(f, Image.open(os.path.join(OUT, f)).size, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')

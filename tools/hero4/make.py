#!/usr/bin/env python3
"""The home page's first screen on desktops, third design (owner, 18 December 2026: tools/hero4/design.webp, 1774 x 887):
white silk waves, "HOW IT WORKS" and three steps in large type on the left (01 INVITE CLIENTS + a glass pill "VIA YOUR
LINK"; 02 THEY ENGAGE WITH THE MARKETS; 03 EARN UP TO 87% OF THE SPREAD. GET PAID DAILY.), the request card on the
right (the page's glass card, site.css .tq-gcard). The words are the page's (18 languages); this cuts the pictures:

  site/assets/hero4/bg.webp     the background (2974 x 997): the design with its words, numbers, pill and its card's glass
                                wiped (only those: the ripples, the card's shadow and the folds stay exactly as drawn), 600
                                px more either side and 110 below (the waves run on, below), the far edges to white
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
# 2. the card itself (its glass rim, 1090..1729 x 44..829, 4 px more) wiped: the page's card lies exactly there; its
#    shadow and the ripples above and beside it stay as drawn (wiping them took the ripples off: owner, 18 Dec 2026)
cmask = box(1086, 40, 1734, 834)
q = 4
small = np.asarray(Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).resize((W // q, H // q), Image.BOX)).astype(np.float64)
msmall = np.asarray(Image.fromarray(cmask.astype(np.uint8) * 255).resize((W // q, H // q), Image.BOX)) > 0
fill = laplace_fill(small, msmall)
fill = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float64)
bg = np.where(cmask[..., None], fill, bg)
# 3. wider than the design (MARGIN px either side) and taller (BELOW px), so the waves reach the screen's corners on
#    screens wider than the panel and the folds run on under its foot; the design's own box is left exactly as drawn.
#    Left: the folds at the design's left edge run down to the right at about 1 px in 2 (measured between its columns 10
#    and 60); further left each column is column 10 lifted along that slope (its first 40 columns eased into that run).
#    Right: the design's own last 80 columns reflected, then white (the page lays the design across the whole screen, so
#    the sides only show past 2560 px).
#    Below: the folds go on down to the right along their slope (about 1 in 3 at the foot); then fade to white.
MARGIN, BELOW = 600, 110
ys = np.arange(H)
left = np.stack([bg[np.clip(ys + int(round(0.5 * (m + 10))), 0, H - 1), 10] for m in range(MARGIN)][::-1], axis=1)
bg2 = bg.copy()
for x in range(40):
    ext = bg[np.clip(ys + int(round(0.5 * (10 - x))), 0, H - 1), 10]
    w = x / 40.0
    bg2[:, x] = ext * (1 - w) + bg[:, x] * w
reflect = np.stack([bg2[:, W - 1 - min(m, 79)] for m in range(MARGIN)], axis=1)   # the design's last 80 columns, reflected
wr = np.clip((np.arange(MARGIN) - 40) / 60.0, 0, 1)
wr = (wr * wr * (3 - 2 * wr))[None, :, None]
right = reflect * (1 - wr) + 255.0 * wr
wide = np.concatenate([left, bg2, right], axis=1)
HH0, WW = wide.shape[:2]
foot = wide[HH0 - 1]
xsw = np.arange(WW)
below = np.stack([foot[np.clip(np.round(xsw - k * 3.0).astype(int), 0, WW - 1)] for k in range(1, BELOW + 1)], axis=0)
tb = np.clip(np.arange(1, BELOW + 1) / float(BELOW), 0, 1)
tb = (tb * tb * (3 - 2 * tb))[:, None, None]
below = below * (1 - tb) + 255.0 * tb
wide = np.concatenate([wide, below], axis=0)
HH = wide.shape[0]
# 4. only the far outer edges (beyond the design, on the widest screens) faded to the page's white
yy, xx = np.mgrid[0:HH, 0:WW]
fx = np.clip(np.minimum(xx, WW - 1 - xx) / 140.0, 0, 1)[..., None]
fx = fx * fx * (3 - 2 * fx)
wide = wide * fx + 255.0 * (1 - fx)
os.makedirs(OUT, exist_ok=True)
Image.fromarray(np.clip(wide + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'bg.webp'), 'WEBP', quality=86, method=6)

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
for f in ('bg.webp', 'pill.webp'):
    print(f, Image.open(os.path.join(OUT, f)).size, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')

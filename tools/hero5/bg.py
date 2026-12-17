#!/usr/bin/env python3
"""The right layer of the home page's desktop first screen (the ripples top right), from the owner's fourth design
(19 December 2026, tools/hero5/design.webp, 1828 x 860); the left layer (the folds bottom left) stays the third
design's (tools/hero4/make.py, site/assets/hero4/bg-l.webp).

Writes site/assets/hero5/bg-r.webp: the design from x 740 to its right edge, with
  - the card and its shadow wiped (1028..1722 x 14..860), and the steps' words and the pill where they reach into it,
    and the ripple rings carried on through those places, as if the design had no card: the rings run round a centre
    under the card's lower right (1660, 680: where the visible arcs point); the place is unrolled round it and each ring
    carried through from where it shows either side; only the rings' outer arcs (r > 420) above y ~ 470 keep their
    relief (laid on a smooth sheet drawn from round the place), so there is no bullseye and nothing "like water";
  - 32 rows above (the rings run on up under the header) and 110 below (fading to white);
  - its ground's tone eased to the third design's white towards its left side (from x 1060 to 760, the ripples' relief
    kept), and its left side fading out between x 760 and 880, its foot over 60 px.
The page lays it at the screen's right edge, at the screen's width / 1828 (site.css --ub).

Run: python3 tools/hero5/bg.py
"""
import os
import numpy as np
from PIL import Image
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import binary_dilation, map_coordinates, distance_transform_edt, gaussian_filter as gf, zoom

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero5', 'bg-r.webp')
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
H, W = D.shape[:2]
TOP, BELOW, PADB, XL = 32, 110, 200, 740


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


# the picture padded: TOP rows above (to be filled), white below
img = np.concatenate([D[TOP:0:-1], D, np.full((PADB, W, 3), 245.0)], axis=0)
HP = img.shape[0]
yy, xx = np.mgrid[0:HP, 0:W]
yd = yy - TOP
Ld = img.mean(2)
# the places to carry the rings through: the card and its shadow, the words and the pill right of XL, the rows above
words = (xx >= XL - 20) & (xx < 1040) & (yd >= 150) & (yd < 620) & (Ld < 205)
pill = (xx >= XL - 20) & (xx < 968) & (yd >= 252) & (yd < 414)   # the pill and its shadow
hole = ((xx >= 1028) & (xx <= 1722) & (yd >= 14) & (yd <= H + BELOW)) | binary_dilation(words, iterations=4) | pill | (yd < 0) & (xx >= XL - 20)
CX, CY = 1660.0, 680.0 + TOP
R = int(np.hypot(max(CX - (XL - 20), W - CX), max(CY, HP - CY))) + 40
NT = int(2 * np.pi * R)
rr_ = np.arange(R)[:, None]
th_ = np.linspace(-np.pi, np.pi, NT, endpoint=False)[None, :]
py, px = CY + rr_ * np.sin(th_), CX + rr_ * np.cos(th_)
inside = (px >= 0) & (px <= W - 1) & (py >= 0) & (py <= HP - 1)
known = inside & (map_coordinates(hole.astype(float), [py, px], order=0, mode='nearest') < 0.5)
P = np.stack([map_coordinates(img[..., c], [py, px], order=1, mode='nearest') for c in range(3)], -1)
F = P.copy()
has = np.zeros(R, bool)
idx = np.arange(NT)
for i in range(R):
    k = np.nonzero(known[i])[0]
    if len(k) < 3:
        continue
    has[i] = True
    kk = np.concatenate([k - NT, k, k + NT])
    for c in range(3):
        F[i, :, c] = np.interp(idx, kk, np.concatenate([P[i, k, c]] * 3))
first = int(np.argmax(has))
F[:first] = F[first].mean(0)
hy, hx = np.nonzero(hole)
rh = np.hypot(hx - CX, hy - CY)
ti = (np.arctan2(hy - CY, hx - CX) + np.pi) / (2 * np.pi) * NT
filled = img.copy()
for c in range(3):
    Fc = np.concatenate([F[..., c], F[:, :1, c]], 1)
    filled[hy, hx, c] = map_coordinates(Fc, [rh, ti], order=1, mode='nearest')
# the smooth sheet under it, from round the place (harmonic at half size, from the outside blurred 20 px)
kn = (~hole).astype(float)
mu3 = np.stack([gf(img[..., c] * kn, 20) for c in range(3)], -1) / np.maximum(gf(kn, 20), 1e-3)[..., None]
mu3 = np.where(kn[..., None] > 0, mu3, 242.0)
h2, w2 = HP // 2, W // 2
muh = mu3[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2, 3).mean((1, 3))
holeh = hole[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2).any((1, 3))
sheet = laplace_fill(muh, binary_dilation(holeh, iterations=1))
sheet = np.stack([zoom(sheet[..., c], 2, order=3) for c in range(3)], -1)
sheet = np.pad(sheet, ((0, HP - sheet.shape[0]), (0, W - sheet.shape[1]), (0, 0)), mode='edge')
# the rings: their outer arcs above y ~470 as relief; at the place's edge (its upper part) the fill itself
dist = distance_transform_edt(hole)
r2 = np.hypot(xx - CX, yy - CY)
wr = np.clip((r2 - 420.0) / 110.0, 0, 1); wr = wr * wr * (3 - 2 * wr)
wv = np.clip((CY - 110.0 - yy) / 200.0, 0, 1); wv = wv * wv * (3 - 2 * wv)
em = np.clip((560.0 - yd) / 160.0, 0, 1); em = em * em * (3 - 2 * em)
ring_d = filled - np.stack([gf(filled[..., c], 30) for c in range(3)], -1)
eg = (np.exp(-dist / 40.0) * em)[..., None]
filled = np.where(hole[..., None], sheet + eg * (filled - sheet) + (1 - eg) * (wr * wv)[..., None] * ring_d, filled)
# below the design: each column runs on down and fades to white (the card's place: the rings' own run on, faded)
full = filled[:TOP + H + BELOW].copy()
tb = np.clip(np.arange(1, BELOW + 1) / float(BELOW), 0, 1); tb = (tb * tb * (3 - 2 * tb))[:, None, None]
foot = filled[TOP + H - 1][None]
run = np.where(hole[TOP + H:TOP + H + BELOW][..., None], filled[TOP + H:TOP + H + BELOW], foot)
full[TOP + H:] = 255.0 - (255.0 - run) * (1 - tb)
HH = full.shape[0]
# the ground's tone eased to the left layer's white towards the layer's left side (the third design's white is ~253,
# this design's ground ~245 there), only the blur of it, so its ripples keep their relief: no grey band where they meet
lowf = np.stack([gf(full[..., c], 40) for c in range(3)], -1)
xw = np.clip((1060.0 - np.arange(W, dtype=np.float64)) / 300.0, 0, 1); xw = (xw * xw * (3 - 2 * xw))[None, :, None]
full = full + (253.0 - lowf) * xw
# alpha: the left side fades out between x 760 and 880, the foot over its last 60 rows
xs = np.arange(W, dtype=np.float64)
ax = np.clip((xs - 760.0) / 120.0, 0, 1); ax = ax * ax * (3 - 2 * ax)
ry = np.arange(HH, dtype=np.float64)
ay = np.clip((HH - 1 - ry) / 60.0, 0, 1); ay = ay * ay * (3 - 2 * ay)
a = ay[:, None] * ax[None, :]
rgba = np.dstack([np.clip(full, 0, 255), a * 255])[:, XL:]
os.makedirs(os.path.dirname(OUT), exist_ok=True)
Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(OUT, 'WEBP', quality=88, alpha_quality=100, method=6)
print(os.path.relpath(OUT), (W - XL, HH), os.path.getsize(OUT) // 1024, 'KB')

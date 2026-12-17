#!/usr/bin/env python3
"""The glass request card of the home page's first screen (the owner's form design, 16-17 December 2026).

Source: tools/glasscard/card-src.png, the card cut from the owner's design of the first screen (1494 px wide; the box
892,230 - 1396,948 of it: the card and 10 px round it). In the design the card's chrome rim runs from (902, 240) to
(1386, 938), its corners rounded 53 px, its glass frosted white and lit red at the bottom.
Writes site/assets/glasscard/card.webp (2x, 968 x 1396): the card alone, transparent outside its rim (the page draws
its shadow), with everything written on it wiped (the heading, the 24-hour line, the labels, the fields, the button and
its glow, the consent): their pixels refilled from the glass round them (a harmonic fill), so the glass keeps its own
shading between. The page lays it as a 9-slice border-image (site.css .tq-gcard): corners and edges as drawn, the
middle stretched to the card's size; the page writes the words, the CRM's form sits on it.

Run: python3 tools/glasscard/card.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import binary_dilation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'glasscard', 'card.webp')
OX, OY = 892, 230                                     # the source's origin in the design
X0, Y0, X1, Y1, R = 902, 240, 1386, 938, 53           # the rim's outer edge, in the design
img = np.asarray(Image.open(os.path.join(HERE, 'card-src.png')).convert('RGB')).astype(np.float64)
H, W = img.shape[:2]
L = img.mean(2)
yy, xx = np.mgrid[0:H, 0:W]


def rrect_dist(x, y, x0, y0, x1, y1, r):
    """Signed distance to a rounded rectangle (negative inside), in px."""
    cx = np.clip(x, x0 + r, x1 - r); cy = np.clip(y, y0 + r, y1 - r)
    qx = np.abs(x - cx); qy = np.abs(y - cy)
    inside_core = (x >= x0 + r) & (x <= x1 - r) | (y >= y0 + r) & (y <= y1 - r)
    d_round = np.hypot(qx, qy) - r
    d_box = np.maximum(np.maximum(x0 - x, x - x1), np.maximum(y0 - y, y - y1))
    return np.where(inside_core, d_box, d_round)


def laplace_fill(im, mask):
    m = mask.copy()
    m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    ys, xs = np.nonzero(m)
    idx = -np.ones(m.shape, int)
    idx[ys, xs] = np.arange(len(ys))
    n = len(ys)
    rows, cols, vals = [np.arange(n)], [np.arange(n)], [np.full(n, 4.0)]
    b = np.zeros((n, im.shape[2]))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = ys + dy, xs + dx
        inner = idx[ny, nx] >= 0
        rows.append(np.nonzero(inner)[0]); cols.append(idx[ny[inner], nx[inner]]); vals.append(-np.ones(int(inner.sum())))
        b[~inner] += im[ny[~inner], nx[~inner]]
    A = sp.csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsc()
    out = im.copy()
    out[ys, xs] = spsolve(A, b)
    return out


gx, gy = xx + OX, yy + OY                              # design coordinates
dist = rrect_dist(gx + 0.5, gy + 0.5, X0, Y0, X1, Y1, R)
glass = dist < -16                                     # inside the rim (about 13 px thick) and a little more


def box(x0, y0, x1, y1):
    return (gx >= x0) & (gx < x1) & (gy >= y0) & (gy < y1)


red = (img[..., 0] - img[..., 1] > 60) & (img[..., 0] > 110)
ink = (L < 205) | red
# the fields (each 393 x 55 from x 948), the button and its glow, the flag
for fy in (467, 573, 679):
    ink |= box(944, fy - 4, 1346, fy + 60)
ink |= box(934, 752, 1356, 850)
ink = binary_dilation(ink & glass, iterations=3) & glass
print('wiping', int(ink.sum()), 'px')
img = laplace_fill(img, ink)

# the card alone: its rounded outline, anti-aliased (coverage from the signed distance), cropped to the rim
a = np.clip(0.5 - rrect_dist(gx + 0.5, gy + 0.5, X0 + .5, Y0 + .5, X1 - .5, Y1 - .5, R), 0, 1)
cy0, cy1, cx0, cx1 = Y0 - OY, Y1 - OY, X0 - OX, X1 - OX
rgba = np.dstack([img, a * 255])[cy0:cy1, cx0:cx1]
im = Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), 'RGBA')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=40, threshold=2))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
im.save(OUT, 'WEBP', quality=90, alpha_quality=100, method=6)
print(os.path.relpath(OUT), im.size, os.path.getsize(OUT) // 1024, 'KB')

#!/usr/bin/env python3
"""The glass request card of the home page's first screen, from the owner's fourth design of it (19 December 2026:
tools/hero5/design.webp, 1828 x 860): a clear crystal rim, frosted glass inside, red light in its lower corners.

In the design the card's rim runs from (1045, 30) to (1653, 779), its corners rounded 60 px, the rim about 16 px.
Writes site/assets/hero5/card.webp (2x): the card alone, transparent outside its rim (the page draws its shadow), with
everything written on it wiped (the heading, the labels, the fields, the button and its glow, the line under it): their
pixels refilled from the glass round them (a harmonic fill), so the glass keeps its own shading between. The page lays
it as a 9-slice border-image (site.css .tq-gcard): corners and edges as drawn, the middle stretched to the card's size.

Run: python3 tools/hero5/card.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import binary_dilation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero5', 'card.webp')
X0, Y0, X1, Y1, R = 1045, 30, 1653, 779, 60           # the rim's outer edge, in the design
OX, OY = X0 - 6, Y0 - 6                               # the part of the design worked on: the card and 6 px round it
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
img = D[OY:Y1 + 6, OX:X1 + 6].copy()
H, W = img.shape[:2]
L = img.mean(2)
yy, xx = np.mgrid[0:H, 0:W]
gx, gy = xx + OX, yy + OY                              # design coordinates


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


def box(x0, y0, x1, y1):
    return (gx >= x0) & (gx < x1) & (gy >= y0) & (gy < y1)


dist = rrect_dist(gx + 0.5, gy + 0.5, X0, Y0, X1, Y1, R)
glass = dist < -18                                     # inside the rim (about 16 px thick) and a little more
sat = img.max(2) - img.min(2)
red = (img[..., 0] - img[..., 1] > 50) & (img[..., 0] > 110)
content = box(1092, 52, 1608, 745)                     # where the words, the fields and the button are
ink = content & (L < 205) & (sat < 60)                 # the heading, the labels, the icons, the field words, the line
ink |= box(1098, 222, 1602, 294) | box(1098, 348, 1602, 420) | box(1098, 474, 1602, 547)   # the three fields
ink |= box(1096, 570, 1604, 704)                       # the button and its red glow under it
ink |= box(1100, 62, 1442, 160)                        # the heading and its red full stop, whole (its letters' soft edges too)
ink |= box(1100, 190, 1252, 220) | box(1100, 314, 1172, 345) | box(1100, 440, 1252, 471)   # the labels
ink |= box(1178, 700, 1522, 742)                       # the line under the button (its clock, its words, "2 minutes.")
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

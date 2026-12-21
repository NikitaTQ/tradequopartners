#!/usr/bin/env python3
"""The crystal pill under "VIA YOUR LINK" (step 01), from the owner's fourth design (tools/hero5/design.webp): its face
runs from (511, 269) to (917, 352), ends round, a heavy soft shadow under it. Writes site/assets/hero5/pill.webp (at the design's own size):
the pill and its shadow as see-through glass, its icon and words wiped (the page draws its own), so it lies on any
light ground: the ground under it is taken out (the design's ground there, drawn in from round it) and what is left is
kept as a dark veil where the pill darkens that ground (its rim's lines, its shadow) and a white one where it lights it
(its highlights). The page lays it as a 9-slice border-image round the words (site.css .tq-hs__pill).

Run: python3 tools/hero5/pill.py
"""
import os
import numpy as np
from PIL import Image
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import binary_dilation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero5', 'pill.webp')
CX0, CY0, CX1, CY1 = 499, 257, 929, 397               # the part of the design: the pill, 12 px round it, its shadow below
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
P = D[CY0:CY1, CX0:CX1].copy()
H, W = P.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
gx, gy = xx + CX0, yy + CY0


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


# 1. the icon and the words wiped, from the glass round them
ink = box(527, 281, 902, 341) & (P.mean(2) < 180)
P = laplace_fill(P, binary_dilation(ink, iterations=3) & box(522, 277, 906, 345))
# 2. the ground under the pill: drawn in from round it
B = laplace_fill(P, box(503, 261, 925, 393))
Lp, Lb = P.mean(2), B.mean(2)
dark = Lp < Lb
a = np.where(dark, (Lb - Lp) / np.maximum(Lb, 1), (Lp - Lb) / np.maximum(255 - Lb, 1))
a = np.clip(a, 0, 1)
# fade to nothing at the very edge of the cut (the ground round it is the page's own)
e = np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy]).astype(np.float64)
a *= np.clip(e / 6.0, 0, 1)
rgb = np.where(dark[..., None], 0.0, 255.0) * np.ones(3)
im = Image.fromarray(np.clip(np.dstack([rgb, a * 255]) + 0.5, 0, 255).astype(np.uint8), 'RGBA')
# (kept at the design's own size: drawn about 41-60 CSS px tall, it is sharp on 3x screens; twice as large weighed 72 KB)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
im.save(OUT, 'WEBP', quality=92, alpha_quality=100, method=6)
print(os.path.relpath(OUT), im.size, os.path.getsize(OUT) // 1024, 'KB')

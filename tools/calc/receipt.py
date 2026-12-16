#!/usr/bin/env python3
"""The black payout calculator (home, Partner Terms): pictures cut from the owner's design (tools/calc/design.webp,
1859 x 846, December 2026). The page draws the panel, the terminal and every word itself; from the design it takes:

  site/assets/calc/printer.webp  the printer: the silver bar and the receipt coming out of it (its shade under the bar,
                                 the curled corner, the torn bottom edge, the black round it), every word and dashed
                                 line wiped from the paper (harmonic fill: the paper's own shading carries on under them).
                                 Design px 980-1782 x 145-772, upscaled 1.5x; the page draws it as a 9-slice border-image
                                 (the middle stretches when a language needs a taller receipt).
  site/assets/calc/button.webp   the light glass "Become a partner" button, words and chevron wiped (design px 131-899 x
                                 621-729: the button 137-893 x 627-723 and the dark round it), upscaled 1.5x.
  site/assets/calc/knob.webp     the brushed-metal slider knob with its red mark (round, 59 design px, transparent round
                                 it; the page adds its shadow). Upscaled 2x.

Run: python3 tools/calc/receipt.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import binary_dilation

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'calc')
SRC = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)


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


def save(arr, name, up, mode='RGB', q=88):
    im = Image.fromarray(np.clip(arr + 0.5, 0, 255).astype(np.uint8), mode)
    if up != 1:
        im = im.resize((round(im.width * up), round(im.height * up)), Image.LANCZOS)
    im.save(os.path.join(OUT, name), 'WEBP', quality=q, alpha_quality=100, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)), 'bytes')


os.makedirs(OUT, exist_ok=True)

# ---- the printer ------------------------------------------------------------------------------------------
X0, Y0, X1, Y1 = 980, 145, 1782, 772
crop = SRC[Y0:Y1, X0:X1].copy()
L = crop.mean(2)
# the paper's words and dashed lines: darker than the paper (225-242 there; its shade under the bar ends above), or red
inside = np.zeros(L.shape, bool)
inside[(226 - Y0):(744 - Y0), (1030 - X0):(1730 - X0)] = True        # the written part of the paper (not its edges)
inside[(676 - Y0):, (1630 - X0):] = False                            # not the curled corner
red = (crop[..., 0] > 140) & (crop[..., 1] < 100)
ink = inside & ((L < 214) | red)
ink = binary_dilation(ink, iterations=3) & inside
crop = laplace_fill(crop, ink)
save(crop, 'printer.webp', 1.5)

# ---- the button ------------------------------------------------------------------------------------------
# the light glass "Become a partner" with its red corners, as the design draws it (756 x 96 design px, 137-893 x 627-723),
# its words and chevron wiped: the page writes them (every language), the glass keeps the design's exact proportions
BX0, BY0, BX1, BY1 = 131, 621, 899, 729
btn = SRC[BY0:BY1, BX0:BX1].copy()
# the face is lit evenly across: each row of the written strip is rebuilt between the face just left and just right of
# the words (row medians there), blended in over 6 px at the strip's ends
TX0, TX1, TY0, TY1 = 326, 796, 646, 708
for y in range(TY0, TY1):
    row = btn[y - BY0]
    lft = np.median(SRC[y, TX0 - 24:TX0], 0); rgt = np.median(SRC[y, TX1:TX1 + 24], 0)
    xs = np.arange(TX0, TX1)
    t = ((xs - TX0) / (TX1 - TX0))[:, None]
    fill = lft * (1 - t) + rgt * t
    e = np.clip(np.minimum(xs - TX0, TX1 - 1 - xs) / 6, 0, 1)[:, None]
    v = np.clip(min(y - TY0, TY1 - 1 - y) / 4, 0, 1)
    w = e * v
    row[TX0 - BX0:TX1 - BX0] = fill * w + row[TX0 - BX0:TX1 - BX0] * (1 - w)
save(btn, 'button.webp', 1.5)

# ---- the knob ---------------------------------------------------------------------------------------------
sub = SRC[400:492, 260:352]
Ls, sat = sub.mean(2), sub.max(2) - sub.min(2)
metal = (Ls > 70) & (sat < 45)
yy, xx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]]
cy, cx = yy[metal].mean(), xx[metal].mean()
r = 28.4
cy, cx = cy + 400, cx + 260
S = 64
ky0, kx0 = int(round(cy)) - S // 2, int(round(cx)) - S // 2
k = SRC[ky0:ky0 + S, kx0:kx0 + S]
yy, xx = np.mgrid[0:S, 0:S].astype(np.float64)
d = np.hypot(yy + ky0 - cy, xx + kx0 - cx)
alpha = np.clip(r + 0.5 - d, 0, 1) * 255
print('knob centre', round(cx, 1), round(cy, 1))
save(np.dstack([k, alpha]), 'knob.webp', 2, 'RGBA', 92)

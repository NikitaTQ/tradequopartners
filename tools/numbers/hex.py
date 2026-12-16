#!/usr/bin/env python3
"""The home page's "The program in numbers" glass, cut from the owner's design (tools/numbers/design.webp).

The design is one picture: six thick clear-glass hexagons with their figures and captions, and under them
a glass pill "Estimate your earnings" ending in a glass hexagon with a "%". The page shows the same
glass with its own live text, so every language reads its captions:

  site/assets/numbers/hex-1..6.webp  each hexagon as the design draws it (its own reflections), words
                                     wiped from the face; one crop size for all six, so the page lays
                                     the text out once. Crops abut as the design's do (3 across, rows
                                     385 design px apart), edges feathered into the white page.
  site/assets/numbers/cta.webp       the pill: left cap | one clean column of pill repeated | the hex
                                     end with its "%" (kept: a sign, the same in every language). The
                                     page stretches the middle with border-image to fit each label.
                                     Slices in design px: left 62, right 173, height 167. Since 16 December
                                     2026 the pill is red (its own light mapped to reds), the hexagon
                                     clear, the picture transparent round them (RGBA).

The page is white (#fff) where the block sits and the design's white is 254, so the picture is lifted
by 255/254: no box shows around the glass. Run: python3 tools/numbers/hex.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'numbers')
SRC = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
UP = 1.5                      # the design is 1402 wide; the page shows a hex up to ~290 css px (2x screens)

# hex boxes in the design: glass x runs and the rows' tops; figure/caption rows and columns (measured)
HEX = [  # x0, x1, top, text rows (y0, y1), text cols (x0, x1)
    (70, 471, 179, (276, 398), (160, 393)),
    (497, 902, 179, (268, 425), (555, 845)),
    (928, 1331, 179, (275, 428), (1004, 1272)),
    (71, 471, 564, (666, 787), (129, 415)),
    (498, 903, 564, (668, 787), (559, 846)),
    (927, 1332, 564, (667, 785), (993, 1270)),
]
PAD_X, PAD_TOP, CROP_H = 13, 8, 388      # crop = glass box + 13 px each side; rows are 385 apart


def wipe(img, mask):
    """Harmonic fill: the masked pixels take the smooth face around them (Laplace, solved exactly)."""
    import scipy.sparse as sp
    from scipy.sparse.linalg import spsolve
    out = img.copy()
    m = mask.astype(bool)
    m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    ys, xs = np.nonzero(m)
    idx = -np.ones(m.shape, int)
    idx[ys, xs] = np.arange(len(ys))
    n = len(ys)
    rows, cols, vals = [], [], []
    b = np.zeros((n, 3))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = ys + dy, xs + dx
        inner = idx[ny, nx] >= 0
        rows += list(np.nonzero(inner)[0]); cols += list(idx[ny[inner], nx[inner]]); vals += [-1.0] * int(inner.sum())
        outer = ~inner
        b[outer] += img[ny[outer], nx[outer]]
    rows += list(range(n)); cols += list(range(n)); vals += [4.0] * n
    A = sp.csr_matrix((vals, (rows, cols)), shape=(n, n))
    sol = spsolve(A.tocsc(), b)
    out[ys, xs] = sol
    return out


def text_mask(crop, rows, cols):
    L = crop.mean(2)
    sat = crop.max(2) - crop.min(2)
    m = np.zeros(L.shape, bool)
    (r0, r1), (c0, c1) = rows, cols
    box = (slice(r0, r1), slice(c0, c1))
    m[box] = (L[box] < 236) | (sat[box] > 18)
    img = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
    return np.asarray(img) > 0


def finish(crop, feather=12):
    """Lift the design's white (254) to the page's, feather the crop's edges into white."""
    out = np.clip(crop * 255.0 / 254.0, 0, 255)
    h, w = out.shape[:2]
    yy = np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]
    xx = np.minimum(np.arange(w), np.arange(w)[::-1])[None, :]
    k = np.clip(np.minimum(yy, xx) / feather, 0, 1)[..., None]
    k = k * k * (3 - 2 * k)
    return 255 - (255 - out) * k


def save(arr, name, up=UP, mode='RGB'):
    im = Image.fromarray(np.clip(arr + 0.5, 0, 255).astype(np.uint8), mode)
    if up != 1:
        im = im.resize((round(im.width * up), round(im.height * up)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=1))
    im.save(os.path.join(OUT, name), 'WEBP', quality=88, method=6)
    print(name, im.size)


os.makedirs(OUT, exist_ok=True)
for i, (x0, x1, top, rows, cols) in enumerate(HEX, 1):
    cx0, cy0 = x0 - PAD_X, top - PAD_TOP
    crop = SRC[cy0:cy0 + CROP_H, cx0:cx0 + 428].copy()
    m = text_mask(crop, (rows[0] - cy0, rows[1] - cy0), (cols[0] - cx0, cols[1] - cx0))
    crop = wipe(crop, m)
    save(finish(crop), 'hex-%d.webp' % i)

# ---- the pill ------------------------------------------------------------------------------------
CX0, CY0, CX1, CY1 = 400, 945, 1015, 1112          # crop (with the shadow under it)
LEFT, RIGHT = 462, 842          # left cap ends | hex end starts (design x); the words end at 830
cta = SRC[CY0:CY1, CX0:CX1].copy()
# the pill's clean columns between the last letter and the hex: one column, repeated over the middle
prof = np.median(SRC[CY0:CY1, 832:842], 1)
cta[:, LEFT - CX0:RIGHT - CX0] = prof[:, None, :]
# the left cap's last columns ease into that column (its shadow is lighter than the middle's)
n = 24
for j in range(n):
    t = (j + 1) / n
    t = t * t * (3 - 2 * t)
    x = LEFT - CX0 - n + j
    cta[:, x] = cta[:, x] * (1 - t) + prof * t
print('cta slices (design px): left', LEFT - CX0, 'right', CX1 - RIGHT, 'height', CY1 - CY0)

# the owner's wish (16 December 2026): the pill red, its words white; the "%" hexagon stays clear glass. The pill's glass
# is recoloured by its own light (a gradient map: its dark rim lines dark red, its flat face the site's red, its
# highlights pink to white), so its rims and shading stay as drawn. Round the pill and the hexagon the picture is
# transparent, the shadow under them a dark tint with opacity: no box shows on any background.
SS = 4                                                         # masks drawn 4x finer, for smooth edges
yy, xx = np.mgrid[0:(CY1 - CY0) * SS, 0:(CX1 - CX0) * SS].astype(np.float64)
X, Y = xx / SS + CX0 + 0.5 / SS, yy / SS + CY0 + 0.5 / SS
HEXP = [(841.5, 1014), (873, 952.5), (953, 952.5), (984.5, 1014), (954, 1076.5), (871, 1076.5)]   # the hexagon (+1.5 px)


def inside(poly):
    m = np.ones(X.shape, bool)
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        m &= (x1 - x0) * (Y - y0) - (y1 - y0) * (X - x0) >= 0
    return m


def down(m):
    h, w = m.shape[0] // SS, m.shape[1] // SS
    return m.reshape(h, SS, w, SS).mean((1, 3))


hexm = down(inside(HEXP).astype(np.float64))
PX0, PX1, PY0, PY1 = 408, 905, 966, 1063.5                     # the pill (its end goes on under the hexagon)
R_ = (PY1 - PY0) / 2
cx = np.clip(X, PX0 + R_, PX1 - R_); cy = (PY0 + PY1) / 2
pillm = down(((X - cx) ** 2 + (Y - cy) ** 2 <= R_ * R_).astype(np.float64))
w = (pillm * (1 - hexm))[..., None]
Lc = cta.mean(2)
STOPS = [(150, (96, 4, 10)), (175, (128, 8, 14)), (205, (172, 12, 20)), (230, (206, 17, 25)), (245, (225, 22, 30)),
         (249.5, (230, 24, 32)), (252, (235, 38, 46)), (254.5, (246, 118, 124)), (256, (255, 206, 208))]   # the face's
# tiny steps of light (247-251) kept close together, so its rows do not show as streaks
red = np.stack([np.interp(Lc, [s_[0] for s_ in STOPS], [s_[1][c] for s_ in STOPS]) for c in range(3)], 2)
rgb = cta * (1 - w) + red * w
obj = np.maximum(pillm, hexm)[..., None]
TINT = np.array([40, 44, 52], np.float64)
# the shadow: only what is darker than the design's paper round it (252: its faint mottling dropped), and fading out
# over the last 16 design px to the picture's edges, so it never ends in a line
hh, ww = Lc.shape
dist = np.minimum.reduce([np.arange(hh)[:, None] + 0 * np.arange(ww)[None, :], (hh - 1 - np.arange(hh))[:, None] + 0 * np.arange(ww)[None, :],
                          np.arange(ww)[None, :] + 0 * np.arange(hh)[:, None], (ww - 1 - np.arange(ww))[None, :] + 0 * np.arange(hh)[:, None]])
fade = np.clip(dist / 16, 0, 1); fade = fade * fade * (3 - 2 * fade)
sh = (np.clip((252 - Lc) / (252 - TINT.mean()), 0, 1) * fade)[..., None]
alpha = obj + (1 - obj) * sh
col = (obj * rgb + (1 - obj) * sh * TINT) / np.maximum(alpha, 1e-6)
save(np.dstack([col, alpha[..., 0] * 255]), 'cta.webp', mode='RGBA')

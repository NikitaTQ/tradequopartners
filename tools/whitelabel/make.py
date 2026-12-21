"""White Label first screen (21 Dec 2026), from the owner's design hero-design.webp (1834x858, the white/red variant).
Keeps the glass card, the brand pill and the glass ribbons; clears the text on the left and the inside of the card and
the pill (the page writes those live, so the typed brand name reaches them). Output, in design pixels x 580..1834 (the bottom ribbon reaches x ~600):
  art-1x.png  - the cleared art (input for the 2x upscale: node sr.js art-1x.raw 1254 858 art-2x.raw)
Then cut.py writes site/assets/whitelabel/hero.webp (desktop) and hero-m.webp (phones)."""
import numpy as np, cv2, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
X0 = 580
im = np.asarray(Image.open(os.path.join(HERE, 'hero-design.webp')).convert('RGB')).astype(np.float64)
H, W = im.shape[:2]
BG = 254.0

def rrect(x0, y0, x1, y1, r):
    m = np.zeros((H, W), np.uint8)
    cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), 1, -1)
    cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), 1, -1)
    for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
        cv2.circle(m, (cx, cy), r, 1, -1)
    return m.astype(bool)

def clear(mask, lo, hi):
    """fill the mask with a smooth surface fitted to its plain grey background pixels (text, rows, logo left out)"""
    ys, xs = np.nonzero(mask)
    px = im[ys, xs]
    L = px.mean(1); sat = px.max(1) - px.min(1)
    plain = np.zeros((H, W), np.uint8)
    plain[ys, xs] = ((L >= lo) & (L <= hi) & (sat < 7)).astype(np.uint8)
    busy = (mask & (plain == 0)).astype(np.uint8)
    busy = cv2.dilate(busy, np.ones((11, 11), np.uint8))
    ok = mask & (plain == 1) & (busy == 0)
    sy, sx = np.nonzero(ok)
    cx, cy, s = xs.mean(), ys.mean(), max(np.ptp(xs), np.ptp(ys)) / 2
    def basis(x, y):
        u, v = (x - cx) / s, (y - cy) / s
        return np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u ** 3, v ** 3, u * u * v, u * v * v], 1)
    A = basis(sx, sy); fit = np.zeros((len(ys), 3))
    for c in range(3):
        b = im[sy, sx, c]; keep = np.ones(len(b), bool)
        for _ in range(4):
            coef, *_ = np.linalg.lstsq(A[keep], b[keep], rcond=None)
            res = A @ coef - b; keep = np.abs(res) < max(2.0, 2.5 * res[keep].std())
        fit[:, c] = basis(xs, ys) @ coef
    # feather 3 px into the original at the mask's edge
    d = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5)[ys, xs]
    w = np.clip(d / 3.0, 0, 1)[:, None]
    im[ys, xs] = w * fit + (1 - w) * px
    return len(sy)

# the text on the left (it never meets the ribbons: they pass x < 850 only below y 770)
im[:762, :850] = BG
im[100:185, 850:910] = BG   # the end of the heading's first line (to x 896)
n1 = clear(rrect(973, 167, 1670, 709, 44), 220, 249)      # inside the card
n2 = clear(rrect(1049, 55, 1507, 103, 24), 240, 255)      # inside the brand pill
print('background samples', n1, n2)
# the header rule's ends reach into the rim (x ~970 and ~1672, y ~258): the rim runs straight down there, so bridge the rows
for xa, xb in ((962, 986), (1656, 1682)):
    top, bot = im[252, xa:xb].copy(), im[265, xa:xb].copy()
    for y in range(253, 265):
        t = (y - 252) / 13.0
        im[y, xa:xb] = (1 - t) * top + t * bot
out = np.clip(np.round(im), 0, 255).astype(np.uint8)[:, X0:]
Image.fromarray(out).save(os.path.join(HERE, 'art-1x.png'))
print('art', out.shape)

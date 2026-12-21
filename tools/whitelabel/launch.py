"""White Label "What do you want to launch?" picture (21 Dec 2026), from the owner's design launch-design.webp (1751x898,
the green variant): the glass slab, its ribbon and glow, turned from green to the site's red, the text on the left and
everything inside the slab's face cleared (the page writes the three screens live). Output, design pixels x 760..1751:
  launch-1x.png  (then 2x: node sr.js launch-1x.raw 991 898 launch-2x.raw; then cut.py)"""
import numpy as np, cv2, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
X0 = 760
rgb = np.asarray(Image.open(os.path.join(HERE, 'launch-design.webp')).convert('RGB'))
H, W = rgb.shape[:2]

# green -> red: every greenish-teal pixel turns to the site's red hue, saturation and brightness kept
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float64)      # H 0..255
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
teal = (h > 85) & (h < 150) & (s > 10)                                     # ~120..210 degrees
w = np.clip((s - 10) / 25.0, 0, 1) * teal
hsv[..., 0] = np.where(teal, 254.0, h)                                     # ~358 degrees
hsv[..., 1] = np.where(teal, np.minimum(255, s * 1.08), s)
red = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float64)
im = rgb.astype(np.float64) * (1 - w[..., None]) + red * w[..., None]

BG = 254.0
im[:690, :806] = BG                       # the heading, the line, the tabs and the list (they end at x 800)
im[690:790, :430] = BG                    # the link

# the slab's face (inside its rim): a quad, wider on the right (x 913..1550)
quad = np.float32([[913, 217], [1550, 171], [1550, 706], [913, 672]])
def face_mask(inset, r):
    w_, h_ = 1000, 1000
    m = np.zeros((h_, w_), np.uint8)
    rr = int(r)
    cv2.rectangle(m, (rr, 0), (w_ - 1 - rr, h_ - 1), 1, -1); cv2.rectangle(m, (0, rr), (w_ - 1, h_ - 1 - rr), 1, -1)
    for cx, cy in ((rr, rr), (w_ - 1 - rr, rr), (rr, h_ - 1 - rr), (w_ - 1 - rr, h_ - 1 - rr)):
        cv2.circle(m, (cx, cy), rr, 1, -1)
    q = quad.copy(); q[0] += (inset, inset); q[1] += (-inset, inset); q[2] += (-inset, -inset); q[3] += (inset, -inset)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w_ - 1, 0], [w_ - 1, h_ - 1], [0, h_ - 1]]), q)
    return cv2.warpPerspective(m, M, (W, H), flags=cv2.INTER_NEAREST).astype(bool)
mask = face_mask(2, 60)

ys, xs = np.nonzero(mask)
px = im[ys, xs]
L = px.mean(1); sat = px.max(1) - px.min(1)
plain = np.zeros((H, W), np.uint8); plain[ys, xs] = ((L > 222) & (sat < 9)).astype(np.uint8)
busy = cv2.dilate((mask & (plain == 0)).astype(np.uint8), np.ones((13, 13), np.uint8))
ok = mask & (plain == 1) & (busy == 0)
sy, sx = np.nonzero(ok)
cx, cy, sc = xs.mean(), ys.mean(), max(np.ptp(xs), np.ptp(ys)) / 2
def basis(x, y):
    u, v = (x - cx) / sc, (y - cy) / sc
    return np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u ** 3, v ** 3, u * u * v, u * v * v], 1)
A = basis(sx, sy); fit = np.zeros((len(ys), 3))
for c in range(3):
    b = im[sy, sx, c]; keep = np.ones(len(b), bool)
    for _ in range(4):
        coef, *_ = np.linalg.lstsq(A[keep], b[keep], rcond=None)
        res = A @ coef - b; keep = np.abs(res) < max(2.0, 2.5 * res[keep].std())
    fit[:, c] = basis(xs, ys) @ coef
d = cv2.distanceTransform(mask.astype(np.uint8), cv2.DIST_L2, 5)[ys, xs]
wt = np.clip(d / 4.0, 0, 1)[:, None]
im[ys, xs] = wt * fit + (1 - wt) * px
print('background samples', len(sy))
out = np.clip(np.round(im), 0, 255).astype(np.uint8)[:, X0:]
Image.fromarray(out).save(os.path.join(HERE, 'launch-1x.png'))
print('art', out.shape)

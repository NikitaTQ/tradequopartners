"""White Label "What do you want to launch?" without the ribbon (owner, 21 Dec 2026): in the slab picture (launch-2x.png,
the design's x 760..1751) the ribbon leaving the slab's right side and running up to the corner is painted over with the
page's white (right of the slab's outer side above the floor, and over its top edge on the right). The floor's red light
is the slab's own and stays. Writes site/assets/whitelabel/launch.webp."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
K, X0, BG = 2, 760, 254.0
im = np.asarray(Image.open(os.path.join(HERE, 'launch-2x.png')).convert('RGB')).astype(np.float64)
H, W = im.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float64)
X, Y = xx / K + X0, yy / K
# the slab's own outline on the right, read off the design (its x, y): the front's top edge, its rounded corner, then the
# thick side's (25 Dec 2026: the earlier outline, a straight line and a circle, cut 7 px off the rim: a step in the top edge)
pts = np.float64([(1470, 139.2), (1480, 138.4), (1490, 137.8), (1500, 137.9), (1510, 139.2), (1520, 142.2), (1530, 146.6), (1540, 151.6),
    (1552, 154.0), (1564, 157.4), (1575, 162.4), (1585, 169.2), (1594, 178.2), (1602, 189.6), (1608, 202.0), (1612, 215.0), (1614.2, 230.0), (1615, 246.0), (1615, 700)])
d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
from scipy.interpolate import PchipInterpolator
u = np.linspace(0, d[-1], 1500); line = np.c_[PchipInterpolator(d, pts[:, 0])(u), PchipInterpolator(d, pts[:, 1])(u)]
S = 4                                                # drawn 4 times as large, for a smooth edge
big = np.zeros((700 * S, 400 * S), np.uint8)          # the design's x 1400..1800, y 0..700
poly = np.r_[line, [(1400, 700), (1400, 100)], [(1470, 100)]]
cv2.fillPoly(big, [np.round((poly - (1400, 0)) * S).astype(np.int32)], 255)
cv2.rectangle(big, (0, 0), (70 * S, 700 * S), 255, -1)   # left of x 1470 the picture stays as it is (no ribbon there)
keep = np.asarray(Image.fromarray(big).resize((400 * K, 700 * K), Image.BOX)).astype(np.float64) / 255
w = np.zeros((H, W)); x0 = (1400 - X0) * K; n = min(400 * K, W - x0)
w[:690 * K, x0:x0 + n] = 1 - keep[:690 * K, :n]
out = im * (1 - w[..., None]) + BG * w[..., None]
Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'launch.webp'), quality=84, method=6)
Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8)).resize((W // 2, H // 2)).save(os.path.join(HERE, 'slab-check.png'))
print('launch.webp', W, H, os.path.getsize(os.path.join(OUT, 'launch.webp')))

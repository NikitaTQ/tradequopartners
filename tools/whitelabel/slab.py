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
top = lambda x: 190 - (x - 880) * (50.0 / 680)     # the slab's outer top edge, rising to the right
# the slab's silhouette on the right: its top edge, the rounded corner of its thick side (radius 80), that side (x 1612)
pts = [(1440, top(1440) + 1), (1532, top(1532) + 2)]
for k in range(1, 19):
    t = -np.pi / 2 + k * (np.pi / 2) / 18
    pts.append((1532 + 80 * np.cos(t), top(1532) + 2 + 80 + 80 * np.sin(t)))
pts += [(1612, 700), (1440, 700)]
keep = np.zeros((H, W), np.uint8)
cv2.fillPoly(keep, [np.array([[(x - X0) * K, y * K] for x, y in pts], np.int32)], 1)
zone = ((X > 1440) & (Y < 690)).astype(np.float64)
gone = zone * (1 - keep)
w = cv2.GaussianBlur(gone, (0, 0), 3 * K)[..., None] * zone[..., None] + gone[..., None] * 0
w = np.clip(cv2.GaussianBlur(gone, (0, 0), 2.5 * K) * 1.6 - 0.3, 0, 1)
w = np.maximum(w, gone)[..., None] * (1 - keep[..., None] * 0.0)
w = np.where(keep[..., None] > 0, np.clip(cv2.GaussianBlur(gone, (0, 0), 1.2 * K)[..., None] * 0.6, 0, 1), w)
out = im * (1 - w) + BG * w
Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'launch.webp'), quality=84, method=6)
Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8)).resize((W // 2, H // 2)).save(os.path.join(HERE, 'slab-check.png'))
print('launch.webp', W, H, os.path.getsize(os.path.join(OUT, 'launch.webp')))

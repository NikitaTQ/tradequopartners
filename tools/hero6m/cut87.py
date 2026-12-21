"""The phone first screen's red crystal "87%" (owner's design, 23 Dec 2026, tools/hero6m/design.webp, 985 px wide):
cut from the design with its soft shadow, made see-through against the design's white ("color to alpha": the least
opacity that gives the drawn colour over white), so on the page's white it is the design's pixels. Also "%87" for
Turkish (the same glyphs: the "%" moved before "87"). site/assets/hero6m/87.webp and 87-tr.webp."""
import numpy as np, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = np.asarray(Image.open(os.path.join(ROOT, 'tools/hero6m/design.webp')).convert('RGB')).astype(float)
X0, Y0, X1, Y1 = 188, 366, 808, 601            # the figure, its glints and its reflection ("EARN UP TO" ends at 348, "OF THE SPREAD." starts at 602)
c = D[Y0:Y1, X0:X1]
W = 254.0                                        # the design's white round it
a = np.clip((W - c).max(2) / W, 0, 1)            # colour to alpha against white
a = np.where(a < .035, 0, (a - .035) / (1 - .035))   # the white's own grain: none
a = np.clip(a, 0, 1)
col = np.where(a[..., None] > 0, W - (W - c) / np.maximum(a[..., None], 1e-3), 255)
col = np.clip(col, 0, 255)
# the edges of the crop: nothing (the shadow fades out before them)
h, w = a.shape
yy, xx = np.mgrid[0:h, 0:w]
edge = np.clip(np.minimum.reduce([xx, w - 1 - xx, yy]) / 6.0, 0, 1) * np.clip((h - 1 - yy) / 14.0, 0, 1)   # its reflection fades out at the foot
a = a * edge
rgba = np.dstack([col, a * 255]).round().astype(np.uint8)
out = os.path.join(ROOT, 'site/assets/hero6m'); os.makedirs(out, exist_ok=True)
Image.fromarray(rgba).save(os.path.join(out, '87.webp'), quality=92, alpha_quality=100, method=6)
Image.fromarray(rgba).save(os.path.join(out, '87.avif'), quality=70, speed=2)   # 33 KB against the WebP's 78: what the page asks for first (site.css image-set)
# Turkish: "%87" - the "%" before "87"; the two are in italics and nearly touch, so they are parted along the gap
# between them row by row (the faintest column between x 575 and 605 of the design, the path smoothed), not by a straight cut
al = rgba[..., 3].astype(float)
path = np.array([575 - X0 + int(np.argmin(al[y, 575 - X0:605 - X0])) for y in range(h)], float)
k = np.ones(9) / 9; path = np.convolve(np.pad(path, 4, mode='edge'), k, mode='valid')
left = xx < path[:, None]
n = np.where(left[..., None], rgba, 0).astype(np.uint8)      # "87"
p = np.where(left[..., None], 0, rgba).astype(np.uint8)      # "%"
nx = np.nonzero(n[..., 3].max(0) > 8)[0]; px = np.nonzero(p[..., 3].max(0) > 8)[0]
n = n[:, nx.min():nx.max() + 1]; p = p[:, px.min():px.max() + 1]
gap = 4; pad = 10
tr = np.zeros((h, pad + p.shape[1] + gap + n.shape[1] + pad, 4), np.uint8)
tr[:, pad:pad + p.shape[1]] = p
x = pad + p.shape[1] + gap
seg = tr[:, x:x + n.shape[1]]
m = n[..., 3] > seg[..., 3]
seg[m] = n[m]
Image.fromarray(tr).save(os.path.join(out, '87-tr.webp'), quality=92, alpha_quality=100, method=6)
Image.fromarray(tr).save(os.path.join(out, '87-tr.avif'), quality=70, speed=2)
print('87', rgba.shape, '87-tr', tr.shape)

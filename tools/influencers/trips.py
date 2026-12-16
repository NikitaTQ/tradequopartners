"""The /for-influencers/ "Incentive trips" block, its picture: three stories of a partner trip in Dubai in glass phones
(arrivals, on the water, a sunset dinner; "TRADEQUO PARTNERS" in their headers). Since 16 December 2026 the owner's
third picture (trips-design-2.webp, 1332 x 1181; the second, trips-design.webp, 1763 x 892, with the text drawn
beside the phones, is kept). The phones are the design's own picture: cut out with their glow and shadow (the same
proportions as before, 1.212, so the block's layout does not move), their background (a light grey, a shade darker
toward the corners) brought to the page's flat #f3f2f7 (the design's background measured round the phones, a smooth
surface; every pixel scaled by it: up to it, above it eased to white), so the picture's edge does not show; its edges
fade on the page too (influencers.css). The text is the page's own (live, translatable).
Writes site/assets/influencers/trips-{520,780,1040}.webp.
Run:  python3 tools/influencers/trips.py   (CHECK=/path/file.png also saves the picture for a look)"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')
CROP = (20, 175, 1150, 1107)                      # the phones, their glow and shadow, some air (1130 x 932)
TO = np.array([243, 242, 247])

a = np.asarray(Image.open(os.path.join(HERE, 'trips-design-2.webp')).convert('RGB')).astype(float)
H, W = a.shape[:2]
x0, y0, x1, y1 = CROP
yy, xx = np.mgrid[0:H, 0:W]
# the background: the picture's margins (its top above the phones, its sides and the foot below the shadows), where it
# is close to a smooth field
band = (yy < 200) | (xx < 45) | (xx > 1160) | (yy > 1110)
sm = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((W // 8, H // 8), Image.BILINEAR).resize((W, H), Image.BILINEAR)).astype(float)
band &= np.abs(a - sm).max(2) < 6
u, v = (xx - W / 2) / W, (yy - H / 2) / H
basis = lambda m: np.stack([np.ones(m.sum()), u[m], v[m], u[m] ** 2, v[m] ** 2, u[m] * v[m]], 1)
allm = np.ones((H, W), bool)
bg = np.stack([(basis(allm) @ np.linalg.lstsq(basis(band), a[..., c][band], rcond=None)[0]).reshape(H, W) for c in range(3)], 2)
out = np.where(a <= bg, a * TO / bg, TO + (a - bg) * (255 - TO) / np.maximum(255 - bg, 1))
pic = Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8)).crop(CROP)
if os.environ.get('CHECK'):
    pic.save(os.environ['CHECK'])
for w in (520, 780, 1040):
    p = pic.resize((w, round(pic.height * w / pic.width)), Image.LANCZOS)
    fn = os.path.join(OUT, 'trips-%d.webp' % w)
    p.save(fn, quality=84, method=6)
    print(os.path.basename(fn), p.size, os.path.getsize(fn) // 1024, 'KB')

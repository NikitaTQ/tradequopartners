#!/usr/bin/env python3
"""The /for-influencers/ hero scene (owner's design, second version, 16 December 2026: hero-design-v2.webp, 1331 x 1182):
Instagram, Telegram and YouTube posts of "your channel" in bright glass with red-lit rims, wired to the dark "Your
commissions" panel (Instagram, Telegram, YouTube referrals). Used as drawn, at the design's own pixels, every word and
logo as it is (the posts already carry the TRADEQUO PARTNERS lockup and "TradeQuo Partners"). Made ready:
  - its wall (lit from the top left: about 247 there, 227 at the right) brought to the hero's flat #f3f2f7: the wall
    measured round the scene (a thin-plate surface through the margins), every pixel's channels scaled by it (up to
    it; above it eased to white, so no glint clips): the picture's edge does not show on the page, the shadows, the
    reflection under the panel and the red glows stay as drawn;
  - cut to the scene (design px 30-1301 x 130-1182) and 30px of the flat background added at each side, for the page's
    faded edges (influencers.css).
Writes site/assets/influencers/hero-{666,998,1331}.webp (1331 = the design's own pixels; webp quality 93, so the type
and the thin rims stay sharp).   Run:  python3 tools/influencers/hero_v2.py   (CHECK=/path/file.png saves a copy)"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')
CROP = (30, 130, 1301, 1182)
PAD = 30
TO = np.array([243, 242, 247], float)                               # the hero's background

a = np.asarray(Image.open(os.path.join(HERE, 'hero-design-v2.webp')).convert('RGB')).astype(float)
H, W = a.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
band = (yy < 150) | (xx < 80) | (xx >= W - 120) | ((yy >= 1100) & ((xx < 200) | (xx >= 1110)))
# the wall: a thin-plate surface through samples of the margins (every 12 px; its light falls off fast near the top
# left corner, which a low polynomial does not follow), evaluated on a coarse grid and smoothly enlarged
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import zoom as _zoom
sy, sx = np.nonzero(band[::12, ::12]); sy, sx = sy * 12, sx * 12
pts = np.stack([sy / H, sx / W], 1)
G = 8
gy, gx = np.mgrid[0:H:G, 0:W:G]
grid = np.stack([gy.ravel() / H, gx.ravel() / W], 1)
bg = np.zeros((H, W, 3))
for c in range(3):
    f = RBFInterpolator(pts, a[sy, sx, c], kernel='thin_plate_spline', smoothing=2.0)
    g = f(grid).reshape(gy.shape)
    bg[..., c] = _zoom(g, (H / g.shape[0], W / g.shape[1]), order=3)[:H, :W]
out = np.where(a <= bg, a * TO / bg, TO + (a - bg) * (255 - TO) / np.maximum(255 - bg, 1))
pic = Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8)).crop(CROP)
full = Image.new('RGB', (pic.width + 2 * PAD, pic.height), tuple(int(c) for c in TO))
full.paste(pic, (PAD, 0))
if os.environ.get('CHECK'):
    full.save(os.environ['CHECK'])
for w in (666, 998, full.width):
    p = full if w == full.width else full.resize((w, round(full.height * w / full.width)), Image.LANCZOS)
    fn = os.path.join(OUT, 'hero-%d.webp' % w)
    p.save(fn, quality=93, method=6)
    p.save(fn[:-4] + 'avif', quality=66, speed=3, subsampling='4:4:4')   # half the weight, what the page asks for first
    print(os.path.basename(fn), p.size, os.path.getsize(fn) // 1024, 'KB')

"""White Label "Everything your brand runs on" pictures: site/assets/whitelabel/add-1..4.webp from addons-1x.png (addons.py) or,
when present, its 2x upscale addons-2x.png. (The other pictures: card.webp <- card.py from art-2x.png (make.py, then 2x);
launch.webp <- slab.py from launch-2x.png (launch.py, then 2x); tag.webp <- tag.py.)"""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
os.makedirs(OUT, exist_ok=True)
# "Everything your brand runs on": the four illustrations (addons.py), on pure white, all in one frame
import numpy as np
src = os.path.join(HERE, 'addons-2x.png')
k = 2 if os.path.exists(src) else 1
strip = np.asarray(Image.open(src if k == 2 else os.path.join(HERE, 'addons-1x.png')).convert('RGB')).astype(np.float64)
w, h = 420 * k, strip.shape[0]
for i in range(4):
    a = strip[:, i * w:(i + 1) * w]
    # the dirty near-white halo of the shadow goes to pure white, darker tones stay (25 Dec 2026: the cards multiply them)
    t = np.clip((a.min(2) - 226) / 21.0, 0, 1); t = (t * t * (3 - 2 * t))[..., None]
    a = a * (1 - t) + 255 * t
    ys, xs = np.where(a.min(2) < 215); m = 26
    x0, x1, y0, y1 = max(0, xs.min() - m), min(w, xs.max() + m), max(0, ys.min() - m), min(h, ys.max() + m)
    a = a[y0:y1, x0:x1]; H, W = a.shape[:2]
    f = np.minimum(np.minimum(np.arange(W), np.arange(W)[::-1])[None, :], np.minimum(np.arange(H), np.arange(H)[::-1])[:, None])
    f = np.clip(f / 22.0, 0, 1)[..., None]; a = a * f + 255 * (1 - f)
    im = Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8))
    s = min(640 / W, 500 / H); im = im.resize((round(W * s), round(H * s)), Image.LANCZOS)
    o = Image.new('RGB', (640, 500), 'white'); o.paste(im, ((640 - im.width) // 2, (500 - im.height) // 2))
    o.save(os.path.join(OUT, 'add-%d.webp' % (i + 1)), quality=86, method=6)
for n in ('add-1.webp', 'add-2.webp', 'add-3.webp', 'add-4.webp'):
    p = os.path.join(OUT, n); print(n, Image.open(p).size, os.path.getsize(p))

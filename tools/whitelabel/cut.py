"""White Label "Everything your brand runs on" pictures: site/assets/whitelabel/add-1..4.webp from addons-1x.png (addons.py) or,
when present, its 2x upscale addons-2x.png. (The other pictures: card.webp <- card.py from art-2x.png (make.py, then 2x);
launch.webp <- slab.py from launch-2x.png (launch.py, then 2x); tag.webp <- tag.py.)"""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
os.makedirs(OUT, exist_ok=True)
# "Everything your brand runs on": the four illustrations (addons.py), their edges faded into the page's white
import numpy as np
src = os.path.join(HERE, 'addons-2x.png')
k = 2 if os.path.exists(src) else 1
strip = np.asarray(Image.open(src if k == 2 else os.path.join(HERE, 'addons-1x.png')).convert('RGB')).astype(np.float64)
w, h = 420 * k, strip.shape[0]
fx = np.clip(np.minimum(np.arange(w), np.arange(w)[::-1]) / (36.0 * k), 0, 1)
fy = np.clip(np.minimum(np.arange(h), np.arange(h)[::-1]) / (20.0 * k), 0, 1)
fade = (np.minimum(fx[None, :], fy[:, None]))[..., None]
for i in range(4):
    part = strip[:, i * w:(i + 1) * w]
    part = part * fade + 253.0 * (1 - fade)
    Image.fromarray(np.clip(np.round(part), 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'add-%d.webp' % (i + 1)), quality=84, method=6)
for n in ('add-1.webp', 'add-2.webp', 'add-3.webp', 'add-4.webp'):
    p = os.path.join(OUT, n); print(n, Image.open(p).size, os.path.getsize(p))

"""White Label first screen pictures from art-1x.png (make.py) or, when present, its 2x upscale art-2x.png.
  site/assets/whitelabel/hero.webp    the design's x 580..1834 (computers)
  site/assets/whitelabel/hero-m.webp  the design's x 940..1710 (below 1100 px)
  site/assets/whitelabel/launch.webp  from launch-1x.png / launch-2x.png (launch.py)
  site/assets/whitelabel/add-1..4.webp  from addons-1x.png / addons-2x.png (addons.py)"""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
os.makedirs(OUT, exist_ok=True)
src = os.path.join(HERE, 'art-2x.png')
k = 2 if os.path.exists(src) else 1
im = Image.open(src if k == 2 else os.path.join(HERE, 'art-1x.png')).convert('RGB')
im.save(os.path.join(OUT, 'hero.webp'), quality=84, method=6)
im.crop((360 * k, 0, 1130 * k, 858 * k)).save(os.path.join(OUT, 'hero-m.webp'), quality=84, method=6)
# "What do you want to launch?" (launch.py; the page crops it itself on phones)
src = os.path.join(HERE, 'launch-2x.png')
im = Image.open(src if os.path.exists(src) else os.path.join(HERE, 'launch-1x.png')).convert('RGB')
im.save(os.path.join(OUT, 'launch.webp'), quality=84, method=6)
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
for n in ('hero.webp', 'hero-m.webp', 'launch.webp', 'add-1.webp', 'add-2.webp', 'add-3.webp', 'add-4.webp'):
    p = os.path.join(OUT, n); print(n, Image.open(p).size, os.path.getsize(p))

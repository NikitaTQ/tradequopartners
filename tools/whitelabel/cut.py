"""White Label first screen pictures from art-1x.png (make.py) or, when present, its 2x upscale art-2x.png.
  site/assets/whitelabel/hero.webp    the design's x 580..1834 (computers)
  site/assets/whitelabel/hero-m.webp  the design's x 940..1710 (below 1100 px)
  site/assets/whitelabel/launch.webp  from launch-1x.png / launch-2x.png (launch.py)"""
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
for n in ('hero.webp', 'hero-m.webp', 'launch.webp'):
    p = os.path.join(OUT, n); print(n, Image.open(p).size, os.path.getsize(p))

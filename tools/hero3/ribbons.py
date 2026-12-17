#!/usr/bin/env python3
"""The home page's first screen on desktops (owner's design, 18 December 2026: tools/hero3/design.webp, 2000 x 985):
"HOW IT WORKS" and three glass ribbons on the left (01 INVITE clients & sub-partners via your link; 02 CLIENTS ENGAGE,
you earn up to 87% of the spread; 03 GET PAID DAILY), the glass request card on the right (the page's: site.css
.tq-gcard, its glass tools/glasscard/card.py).

Writes site/assets/hero3/ribbons-{1270,1905}.webp: the ribbons as drawn (their words are part of the picture, as in
the design), the box 30,190 - 1300,940 of the design, on its white; its near-white (244-253) taken to pure white and its last
16 px faded to white, so it meets the page's white without an edge. 1905 is the same upscaled 1.5x (Lanczos, a light unsharp) for sharp screens. The line
"HOW IT WORKS" over them is the page's text (it translates).

Run: python3 tools/hero3/ribbons.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero3')
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
x0, y0, x1, y1 = 30, 190, 1300, 940
img = D[y0:y1, x0:x1]
h, w = img.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
# the design's near-white round the ribbons (244-253) taken to the page's pure white, so no box shows round the picture
w_ = np.clip((img.min(2) - 244.0) / 9.0, 0, 1)[..., None]
img = img * (1 - w_) + 255.0 * w_
edge = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / 16.0
t = np.clip(edge, 0, 1)[..., None]
t = t * t * (3 - 2 * t)
img = img * t + 255.0 * (1 - t)
os.makedirs(OUT, exist_ok=True)
base = Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGB')
for W in (1270, 1905):
    im = base if W == w else base.resize((W, round(h * W / w)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
    p = os.path.join(OUT, 'ribbons-%d.webp' % W)
    im.save(p, 'WEBP', quality=90, method=6)
    print(os.path.relpath(p), im.size, os.path.getsize(p) // 1024, 'KB')

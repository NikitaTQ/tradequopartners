#!/usr/bin/env python3
"""The home page's first screen on desktops (owner's design, 18 December 2026: tools/hero3/design.webp, 2000 x 985):
"HOW IT WORKS" and three glass ribbons on the left (01 INVITE clients & sub-partners via your link; 02 CLIENTS ENGAGE,
you earn up to 87% of the spread; 03 GET PAID DAILY), the glass request card on the right (the page's: site.css
.tq-gcard, its glass tools/glasscard/card.py).

Writes site/assets/hero3/ribbons-{1270,1905,2540}.webp: the ribbons as drawn (their words are part of the picture, as
in the design), the box 30,190 - 1300,940 of the design, on its white. The design is soft (an upscaled render), so the
pictures come from tools/hero3/ribbons-sr2x.webp, that box made twice as large by ESRGAN (tools/hero3/sr.js: crisp glass
edges) and scaled down from there (Lanczos) for the smaller sizes; its near-white (244-253) taken to pure white and its last
16 px faded to white, so it meets the page's white without an edge. 2540 is for sharp screens, 1905 and 1270 for the rest. The line
"HOW IT WORKS" over them is the page's text (it translates).

Run: python3 tools/hero3/ribbons.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'hero3')
SR = os.path.join(HERE, 'ribbons-sr2x.webp')
img = np.asarray(Image.open(SR).convert('RGB')).astype(np.float64)          # 2540 x 1500: the design's box, 2x
h, w = img.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
# the design's near-white round the ribbons (244-253) taken to the page's pure white, so no box shows round the picture
w_ = np.clip((img.min(2) - 244.0) / 9.0, 0, 1)[..., None]
img = img * (1 - w_) + 255.0 * w_
edge = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / 32.0
t = np.clip(edge, 0, 1)[..., None]
t = t * t * (3 - 2 * t)
img = img * t + 255.0 * (1 - t)
os.makedirs(OUT, exist_ok=True)
base = Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGB')
for W in (1270, 1905, 2540):
    im = base if W == w else base.resize((W, round(h * W / w)), Image.LANCZOS)
    p = os.path.join(OUT, 'ribbons-%d.webp' % W)
    im.save(p, 'WEBP', quality=90, method=6)
    print(os.path.relpath(p), im.size, os.path.getsize(p) // 1024, 'KB')

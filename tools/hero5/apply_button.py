#!/usr/bin/env python3
"""The red glass button of the request form "TQP-IB" (GoHighLevel), from the owner's fourth design of the home page's
first screen (19 December 2026, tools/hero5/design.webp), for tools/ghl/tqp-ib.css.

In the design the button's face runs from (1104, 580) to (1596, 660), its ends rounded 14 px, its words "APPLY NOW ->"
in the strip 1234..1470 x 603..634, a red glow on the card's glass under it. Writes site/assets/ghl/apply-545.webp (2x,
just the button's width): the words wiped (each row of their strip blended from the red face either side), the card's
glass round the button taken out of its glow (alpha from how much darker or redder a pixel is than the glass), the glow
faded to nothing at the picture's edges and towards the button's ends (the CRM's iframe is the fields' width and would
cut a glow beside it off square), and kept to 17 px under the face (the iframe ends soon under the button).
The CSS lays it as a border-image: its rounded ends (24 px each, 2x 48) kept, the middle stretched, 12 px of the
picture over the face and 17 under it outside the box.

Run: python3 tools/hero5/apply_button.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'ghl', 'apply-545.webp')
OX, OY, X1, Y1 = 1092, 568, 1608, 677                 # the part of the design: the button, 12 px over it, 17 under it
D = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float64)
btn = D[OY:Y1, OX:X1].copy()
h, w = btn.shape[:2]


def rowfill(img, x0, y0, x1, y1, pad=12, feather=5):
    out = img.copy()
    xs = np.arange(x0, x1)
    t = ((xs - x0) / max(1, x1 - 1 - x0))[:, None]
    e = np.clip(np.minimum(xs - x0, x1 - 1 - xs) / feather, 0, 1)[:, None]
    for y in range(y0, y1):
        lft = np.median(img[y, x0 - pad:x0], 0); rgt = np.median(img[y, x1:x1 + pad], 0)
        v = min(1.0, min(y - y0, y1 - 1 - y) / 3.0)
        wt = e * v
        out[y, x0:x1] = (lft * (1 - t) + rgt * t) * wt + img[y, x0:x1] * (1 - wt)
    return out


btn = rowfill(btn, 1234 - OX - 6, 603 - OY - 4, 1470 - OX + 6, 634 - OY + 4)
face = np.array([241.0, 235.0, 237.0])                 # the card's glass round the button
d = np.clip((face - btn).max(2) / 120.0, 0, 1)
yy, xx = np.mgrid[0:h, 0:w]
bx0, by0, bx1, by1, br = 1104 - OX, 580 - OY, 1596 - OX, 660 - OY, 14.0
cx = np.clip(xx + .5, bx0 + br, bx1 - br); cy = np.clip(yy + .5, by0 + br, by1 - br)
inside = np.hypot(xx + .5 - cx, yy + .5 - cy) <= br
fade = np.clip(np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / 6.0, 0, 1)
glow = np.clip((d - 0.1) / 0.9, 0, 1) * fade
fx = np.clip(np.minimum(xx - bx0, bx1 - xx) / 14.0, 0, 1)
a = np.where(inside, 1.0, glow * fx)
cb = (btn - (1 - d[..., None]) * face) / np.maximum(d[..., None], 1e-3)   # the glow's colour without the glass under it
cb = np.where(inside[..., None], btn, np.where(d[..., None] > 0.02, cb, btn))
rgba = np.dstack([np.clip(cb, 0, 255), a * 255])[:, bx0:bx1]        # just the button's width
im = Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), 'RGBA')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
im.save(OUT, 'WEBP', quality=92, alpha_quality=100, method=6)
print(os.path.relpath(OUT), im.size, os.path.getsize(OUT) // 1024, 'KB')

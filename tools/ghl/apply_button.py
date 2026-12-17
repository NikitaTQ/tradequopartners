#!/usr/bin/env python3
"""The red glass button of the request form "TQP-IB" (GoHighLevel), for tools/ghl/tqp-ib.css.

Source: tools/ghl/apply-src.png, the button "APPLY NOW ->" with its glow, cut from the owner's design of the home page's
first screen (16 December 2026, 1494 px wide; the box 938,756 - 1352,846).
Writes site/assets/ghl/apply-792.webp (2x, just the button's width; apply-828.webp is the earlier cut, with room for
its glow either side, kept for forms still pasted with the CSS that names it): the words and arrow wiped (each row of their strip blended from the red face
either side), the card's face round the button taken out of its glow (alpha from how much darker or redder a pixel is
than the face), and that glow faded to nothing at the picture's edges, so no box shows round the button on any card.
The CSS lays it as a border-image: its rounded ends (40 px each, 2x) kept, the middle stretched, the glow above and
under the box (10 / 15 px outset), none beside it.

Run: python3 tools/ghl/apply_button.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'ghl', 'apply-792.webp')
btn = np.asarray(Image.open(os.path.join(HERE, 'apply-src.png')).convert('RGB')).astype(np.float64)
h, w = btn.shape[:2]          # 90 x 414, design px; the box's origin was (938, 756)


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


# the words and arrow: the strip 1046..1250 x 784..808 in the design
btn = rowfill(btn, 1046 - 938 - 6, 784 - 756 - 4, 1250 - 938 + 6, 808 - 756 + 4)
# alpha: the card's face (about 244) taken out; inside the button's own box fully opaque
face = np.array([244.0, 243.0, 243.0])
d = np.clip((face - btn).max(2) / 120.0, 0, 1)
yy, xx = np.mgrid[0:h, 0:w]
# the button's own face: its box 947..1342 x 766..831 with rounded ends (radius 16), so the card's light colour in the
# box's corners is not kept as part of the button (it showed as light corners on the glass card)
bx0, by0, bx1, by1, br = 947 - 938, 766 - 756, 1342 - 938, 831 - 756, 16.0
cx = np.clip(xx + .5, bx0 + br, bx1 - br); cy = np.clip(yy + .5, by0 + br, by1 - br)
inside = np.hypot(xx + .5 - cx, yy + .5 - cy) <= br
# outside it: the faint even tint the card leaves (its own shading, up to ~0.1) is dropped, and the glow fades to 0 over
# the last 6 px to each edge of the picture
fade = np.clip(np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / 6.0, 0, 1)
glow = np.clip((d - 0.1) / 0.9, 0, 1) * fade
# and the glow above and under the button tapers off over its last 14 px towards either end, so the picture needs no
# room beside the button: the CRM's iframe is exactly the fields' width and would cut a glow there off square
fx = np.clip(np.minimum(xx - 9, 404 - xx) / 14.0, 0, 1)
a = np.where(inside, 1.0, glow * fx)
cb = (btn - (1 - d[..., None]) * face) / np.maximum(d[..., None], 1e-3)   # colour of the glow without the card under it
cb = np.where(inside[..., None], btn, np.where(d[..., None] > 0.02, cb, btn))
rgba = np.dstack([np.clip(cb, 0, 255), a * 255])[:, 9:405]          # just the button's width: x 947 - 1342 in the design
im = Image.fromarray(np.clip(rgba + 0.5, 0, 255).astype(np.uint8), 'RGBA')
im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=45, threshold=2))
im.save(OUT, 'WEBP', quality=92, alpha_quality=100, method=6)
print(os.path.relpath(OUT), im.size, os.path.getsize(OUT) // 1024, 'KB')

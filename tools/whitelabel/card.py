"""White Label first screen without the ribbons (owner, 21 Dec 2026): the glass card and the brand pill cut out of the 2x
art (art-2x.png, the design's x 580..1834) along their outer rims, on transparency, with a soft shadow and the red light
of the rim's lower corners on the floor drawn in (the floor of the design carried the ribbons). Writes
site/assets/whitelabel/card.webp: the design's x 900..1740, y 20..820 at 2x."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
K, X0 = 2, 580
art = np.asarray(Image.open(os.path.join(HERE, 'art-2x.png')).convert('RGB')).astype(np.float64)
BX0, BY0, BX1, BY1 = 900, 20, 1740, 820                # the box written (design pixels)
H, W = (BY1 - BY0) * K, (BX1 - BX0) * K
rgb = art[BY0 * K:BY1 * K, (BX0 - X0) * K:(BX1 - X0) * K]

def rrect(x0, y0, x1, y1, r, s=4):
    """an antialiased rounded rectangle (design pixels) as an alpha in this box"""
    m = np.zeros((H * s, W * s), np.uint8)
    f = lambda v, o: int(round((v - o) * K * s))
    a0, b0, a1, b1, rr = f(x0, BX0), f(y0, BY0), f(x1, BX0), f(y1, BY0), int(r * K * s)
    cv2.rectangle(m, (a0 + rr, b0), (a1 - rr, b1), 255, -1); cv2.rectangle(m, (a0, b0 + rr), (a1, b1 - rr), 255, -1)
    for cx, cy in ((a0 + rr, b0 + rr), (a1 - rr, b0 + rr), (a0 + rr, b1 - rr), (a1 - rr, b1 - rr)):
        cv2.circle(m, (cx, cy), rr, 255, -1)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float64) / 255

card = np.maximum(rrect(941, 144, 1698, 743, 80), rrect(1034, 49, 1523, 116, 33))   # a hair inside the rim at the top right, where ribbons ran behind it
# the floor: a soft shadow under the card and the red light of its lower corners
yy, xx = np.mgrid[0:H, 0:W] / K
yy += BY0; xx += BX0
shadow = np.exp(-(((xx - 1321) / 190) ** 2 + ((yy - 754) / 20) ** 2)) * .24   # inside the box: gone well before its sides
red = (np.exp(-(((xx - 1000) / 42) ** 2 + ((yy - 747) / 10) ** 2)) + np.exp(-(((xx - 1648) / 46) ** 2 + ((yy - 747) / 10) ** 2))) * .34   # under the rim's lit corners, inside the box
floor_a = np.clip(shadow + red, 0, 1)
floor_rgb = (np.stack([30 * np.ones_like(xx), 30 * np.ones_like(xx), 36 * np.ones_like(xx)], -1) * (shadow / np.maximum(floor_a, 1e-6))[..., None]
             + np.stack([231 * np.ones_like(xx), 30 * np.ones_like(xx), 38 * np.ones_like(xx)], -1) * (red / np.maximum(floor_a, 1e-6))[..., None])
alpha = card + floor_a * (1 - card)
out_rgb = (rgb * card[..., None] + floor_rgb * (floor_a * (1 - card))[..., None]) / np.maximum(alpha, 1e-6)[..., None]
img = np.dstack([np.clip(out_rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
Image.fromarray(img, 'RGBA').save(os.path.join(OUT, 'card.webp'), quality=86, method=6)
Image.fromarray(img, 'RGBA').save(os.path.join(HERE, 'card-check.png'))
print('card.webp', img.shape, os.path.getsize(os.path.join(OUT, 'card.webp')))

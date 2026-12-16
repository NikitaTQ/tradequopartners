"""The "TRADEQUO PARTNERS" lockup for everywhere the site shows its logo with a wordmark (owner, 16 December 2026: "find
everywhere TradeQuo is written as a logo and put TradeQuo Partners there, as in the header"). Made from the header's
own design (design.webp: the mark, TRADEQUO in silver, PARTNERS in red metal, on black), so the letters are exactly the
header's.
  logo-partners-dark.png    flat, for light grounds: the mark and TRADEQUO #0a0a0a, the mark's dot and PARTNERS #e7131b
  logo-partners-light.png   flat, for dark grounds: the mark and TRADEQUO white, the dot and PARTNERS #e7131b
  logo-partners-metal.webp  the header's metal itself, larger (for big dark places: the film's last card)
in site/assets/. The flat ones: each letter's shape is the design's ink (a soft threshold of its brightest channel,
smoothed a touch), filled with one colour.
Run:  python3 tools/head-logo/lockups.py"""
import os
import numpy as np
import cv2
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets')
src = np.asarray(Image.open(os.path.join(HERE, 'design.webp')).convert('RGB')).astype(np.float32)
MARK, WORD1, WORD2 = (96, 242, 292, 398), (320, 266, 1114, 376), (1146, 266, 1913, 376)   # as make.py
PAD = 6
x0, y0, x1, y1 = MARK[0] - PAD, MARK[1] - PAD, WORD2[2] + PAD, MARK[3] + PAD

m = src.max(2)
ink = np.clip((cv2.GaussianBlur(m, (0, 0), 1.1) - 18) / 36, 0, 1)        # the letters' shapes, edges anti-aliased
ink = ink[y0:y1, x0:x1]
h, w = ink.shape
# which colour where: the mark's dot (its round piece at the lower right of the mark), PARTNERS
red = np.zeros((h, w), np.float32)
red[:, WORD2[0] - 14 - x0:] = 1
mk = (ink[:, :MARK[2] - x0 + PAD] > 0.5).astype(np.uint8)
n, lab, stats, cent = cv2.connectedComponentsWithStats(mk)
dot = max(range(1, n), key=lambda i: cent[i][0] + cent[i][1] if stats[i][4] > 200 else -1)   # the lowest-right piece
dmask = cv2.dilate((lab == dot).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
red[:, :dmask.shape[1]] = np.maximum(red[:, :dmask.shape[1]], dmask)


def flat(base, out_name, width):
    rgb = np.where(red[..., None] > 0.5, np.array([231, 19, 27], np.float32), np.array(base, np.float32))
    rgba = np.dstack([rgb, ink * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((width, round(h * width / w)), Image.LANCZOS)
    im.save(os.path.join(OUT, out_name), optimize=True)
    print(out_name, im.size, os.path.getsize(os.path.join(OUT, out_name)), 'bytes')


flat((10, 10, 10), 'logo-partners-dark.png', 1200)
flat((255, 255, 255), 'logo-partners-light.png', 1200)

# the metal: as make.py cuts the header's (PARTNERS' red lifted; alpha its brightest channel), at the design's size
s = src.copy()
part = s[:, 1140:]
r = part[..., 0]; r2 = 255 * np.tanh(r * 2.2 / 255) / np.tanh(2.2); f = r2 / np.maximum(r, 1)
part[..., 0] = r2; part[..., 1] = np.clip(part[..., 1] * f * .85, 0, 255); part[..., 2] = np.clip(part[..., 2] * f * .85, 0, 255)
mm = s.max(2)
a = np.clip((mm - 7) / (255 - 7), 0, 1)
rgb = np.where(a[..., None] > 0, np.clip(s / np.maximum(mm, 1)[..., None] * 255, 0, 255), 0)
metal = Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA').crop((x0, y0, x1, y1))
metal = metal.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70, threshold=2))
metal.save(os.path.join(OUT, 'logo-partners-metal.webp'), quality=92, alpha_quality=100, method=6)
print('logo-partners-metal.webp', metal.size)

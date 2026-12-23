"""White Label "Connected out of the box" marks (owner's design, 23 Dec 2026: tools/whitelabel/int-design.png, 1745x251).
Each service's mark is cut from the design as black on transparency (alpha from how dark the pixel is, so white inside a
mark, like Telegram's plane, shows the page's white), drawn at twice the design's size with its edges kept crisp.
The names next to them are live text on the page.  -> site/assets/whitelabel/int-*.webp"""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
L = np.asarray(Image.open(os.path.join(HERE, 'int-design.png')).convert('L')).astype(np.float64)
# x0, x1 of each mark in the design (measured), rows 140..210 hold them all
MARKS = {'tv': (39, 104), 'sumsub': (386, 450), 'coinsbuy': (656, 706), 'telegram': (935, 989), 'discord': (1217, 1278), 'whatsapp': (1478, 1530)}
for n, (x0, x1) in MARKS.items():
    a = np.clip((250 - L[140:212, x0 - 3:x1 + 4]) / 225.0, 0, 1)
    ys = np.nonzero(a.max(1) > 0.02)[0]; a = a[max(ys[0] - 2, 0):ys[-1] + 3]
    big = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((a.shape[1] * 2, a.shape[0] * 2), Image.LANCZOS)) / 255.0
    big = np.clip((big - .5) * 1.35 + .5, 0, 1)          # firmer edges after the upscale
    rgba = np.dstack([np.full(big.shape, 11.0), np.full(big.shape, 11.0), np.full(big.shape, 12.0), big * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA'); im.save(os.path.join(OUT, 'int-%s.webp' % n), lossless=True, method=6)
    print(n, im.size, 'design', a.shape[1], 'x', a.shape[0])

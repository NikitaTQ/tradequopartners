"""Partner Network glass buttons (owner's designs, 22 Dec 2026): earn-design.webp ("Start earning · paid daily, every tier",
three stacked glass pills, a red bead left, a red ball with an arrow right) and move-design.webp ("Move my network · 2 min",
a glass pill with a red rim, a six-dot grip left). The words are taken off the face (each row filled straight across
from the clean glass on its left: the face is lit the same all along) so the page can write them in any language; the
pictures are then used as three-slice backgrounds (network.css: the ends kept, the middle stretched to the words).
Writes site/assets/network/cta-earn.webp and cta-move.webp at half the design's size, and mirrored -rtl ones."""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', '..', 'site', 'assets', 'network')
# name: (words' rows, words' columns, crop box)
JOBS = {'earn': ((300, 410), (240, 1640), (28, 128, 1972, 514)),
        'move': ((275, 405), (360, 1800), (48, 148, 1952, 514))}
for name, ((y0, y1), (xa, xb), box) in JOBS.items():
    im = np.asarray(Image.open(os.path.join(HERE, name + '-design.webp')).convert('RGBA')).astype(np.float64)
    # the clean glass left of the words, carried across; only the last 80 px blend into the right side (the red ball's
    # glow there would otherwise tint the whole face pink)
    left = im[y0:y1, xa - 10:xa].mean(1); right = im[y0:y1, xb:xb + 6].mean(1)
    f = np.clip((np.arange(xb - xa) - (xb - xa - 80)) / 80, 0, 1)[None, :, None]
    im[y0:y1, xa:xb] = left[:, None] * (1 - f) + right[:, None] * f
    out = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGBA').crop(box)
    out.save(os.path.join(HERE, name + '-check.png'))
    half = out.resize((out.width // 2, out.height // 2), Image.LANCZOS)
    half.save(os.path.join(OUT, 'cta-%s.webp' % name), quality=90, method=6)
    half.transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(OUT, 'cta-%s-rtl.webp' % name), quality=90, method=6)   # Arabic: the arrow points the way it reads
    print(name, half.size, os.path.getsize(os.path.join(OUT, 'cta-%s.webp' % name)))

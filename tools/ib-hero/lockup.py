"""IB Tools hero (hero-vs.webp, hero-vs-m.webp): our card's logo "'r. TRADEQUO" becomes the site's TRADEQUO PARTNERS
lockup (owner, 16 December 2026; site/assets/logo-partners-dark.png, tools/head-logo/lockups.py), as tall as the old
logo's mark and on its left edge: the old logo is wiped (a smooth fill through the card's glass round it) and the lockup
laid on. Run after compose.py (and unglow.py):  python3 tools/ib-hero/lockup.py"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', '..', 'site')
LOCK = Image.open(os.path.join(SITE, 'assets', 'logo-partners-dark.png')).convert('RGBA')
la = np.asarray(LOCK)[..., 3]
ly, lx = np.nonzero(la > 40)
LB = (lx.min(), ly.min(), lx.max() + 1, ly.max() + 1)          # the lockup's ink box


def harmonic(img, mask, iters=900):
    ys, xs = np.nonzero(mask)
    for y in np.unique(ys):
        row = mask[y]; idx = np.arange(row.size)
        for c in range(3):
            img[y, row, c] = np.interp(idx[row], idx[~row], img[y, ~row, c])
    par = (ys + xs) % 2
    for _ in range(iters):
        for p in (0, 1):
            s = par == p; Y, X = ys[s], xs[s]
            img[Y, X] += 1.9 * ((img[Y - 1, X] + img[Y + 1, X] + img[Y, X - 1] + img[Y, X + 1]) / 4 - img[Y, X])
    return img


for name, box in (('hero-vs.webp', (640, 150, 980, 230)), ('hero-vs-m.webp', (200, 90, 640, 150))):
    p = os.path.join(SITE, 'assets', 'ib', name)
    im = Image.open(p).convert('RGB'); a = np.asarray(im).astype(np.float32).copy()
    x0, y0, x1, y1 = box
    reg = a[y0:y1, x0:x1]
    ink = (reg.mean(-1) < 150) | ((reg[..., 0] - reg[..., 1]) > 60)    # the old logo: dark letters and mark, the red dot
    ys, xs = np.nonzero(ink)
    bx0, by0, bx1, by1 = x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1
    m = np.zeros(a.shape[:2], bool); m[by0 - 4:by1 + 4, bx0 - 4:bx1 + 4] = True
    a = harmonic(a, m)
    # the lockup: its mark as tall as the old mark (the old logo's ink box height), from the old logo's left edge
    h = by1 - by0
    k = h / (LB[3] - LB[1])
    lk = LOCK.crop(LB)
    lk = lk.resize((round(lk.width * k), round(lk.height * k)), Image.LANCZOS)
    out = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).convert('RGBA')
    out.alpha_composite(lk, (bx0, by0))
    out.convert('RGB').save(p, quality=92, method=6)
    print(name, 'old logo', (bx0, by0, bx1, by1), 'lockup', lk.size)

"""The social preview (site/og.png, 1200 x 630): its logo "'r. TRADEQUO" becomes the site's TRADEQUO PARTNERS lockup
(owner, 16 December 2026; site/assets/logo-partners-dark.png), its mark as tall as the old one's, from the old logo's
left edge. From og-src.png (the picture as it was): the old logo wiped (a smooth fill through the card round it), the
lockup laid on.   python3 tools/og/lockup.py"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', '..', 'site')
LOCK = Image.open(os.path.join(SITE, 'assets', 'logo-partners-dark.png')).convert('RGBA')
la = np.asarray(LOCK)[..., 3]; ly, lx = np.nonzero(la > 40)
LB = (lx.min(), ly.min(), lx.max() + 1, ly.max() + 1)
a = np.asarray(Image.open(os.path.join(HERE, 'og-src.png')).convert('RGB')).astype(np.float32).copy()
x0, y0, x1, y1 = 90, 80, 360, 135
reg = a[y0:y1, x0:x1]
ink = (reg.mean(-1) < 150) | ((reg[..., 0] - reg[..., 1]) > 60)
ys, xs = np.nonzero(ink)
bx0, by0, bx1, by1 = x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1
m = np.zeros(a.shape[:2], bool); m[by0 - 4:by1 + 4, bx0 - 4:bx1 + 4] = True
yy, xx = np.nonzero(m)
for y in np.unique(yy):
    row = m[y]; idx = np.arange(row.size)
    for c in range(3):
        a[y, row, c] = np.interp(idx[row], idx[~row], a[y, ~row, c])
par = (yy + xx) % 2
for _ in range(900):
    for p in (0, 1):
        s = par == p; Y, X = yy[s], xx[s]
        a[Y, X] += 1.9 * ((a[Y - 1, X] + a[Y + 1, X] + a[Y, X - 1] + a[Y, X + 1]) / 4 - a[Y, X])
k = (by1 - by0) / (LB[3] - LB[1])
lk = LOCK.crop(LB); lk = lk.resize((round(lk.width * k), round(lk.height * k)), Image.LANCZOS)
out = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).convert('RGBA')
out.alpha_composite(lk, (bx0, by0))
out.convert('RGB').save(os.path.join(SITE, 'og.png'), optimize=True)
print('old logo', (bx0, by0, bx1, by1), 'lockup', lk.size)

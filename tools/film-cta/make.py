"""Run: python3 tools/film-cta/make.py  -> site/assets/film/cta-glass.webp
The dark glass plate of "Become a partner" under the home page's film (owner, 25 Dec 2026: "in glass, our favourite kind"):
the owner's dark pill "Discuss Pro" (tools/whitelabel/discuss-design.webp) without its stack, words and line (each row filled
from the clean face on either side), cut off the black. site.css .tq-film-cta lays it on as a three-part border-image: the
ends keep their shape, the middle stretches."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
im = np.asarray(Image.open(os.path.join(ROOT, 'tools/whitelabel/discuss-design.webp')).convert('RGB')).astype(np.float64)[186:490, 1008:1992]
L = im.mean(2); H, W = L.shape
sil = np.zeros((H, W), np.uint8)
for y in range(H):
    xs = np.nonzero(L[y] > 30)[0]
    if len(xs) > 40: sil[y, xs[0]:xs[-1] + 1] = 1
sil = cv2.morphologyEx(sil, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
x0, x1 = 100, 896                      # the face between: stack, words, line
t = np.linspace(0, 1, x1 - x0)[:, None]
t = t * t * (3 - 2 * t)
for y in range(40, 266):
    l, r = im[y, x0 - 6:x0].mean(0), im[y, x1:x1 + 6].mean(0)
    im[y, x0:x1] = l * (1 - t) + r * t
face = im[44:262, x0:x1]; im[44:262, x0:x1] = cv2.GaussianBlur(face, (0, 0), 3)   # no row stripes
core = cv2.erode(sil, np.ones((5, 5), np.uint8)).astype(np.float64)
a = cv2.GaussianBlur(np.maximum(core, sil * np.clip(im.mean(2) / 90, 0, 1)), (0, 0), .8) * sil
ys, xs = np.nonzero(sil); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
out = Image.fromarray(np.dstack([im, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').crop(box)
out = out.resize((round(out.width * 230 / out.height), 230), Image.LANCZOS)
p = os.path.join(ROOT, 'site/assets/film/cta-glass.webp'); out.save(p, quality=88, method=6)
print(out.size, os.path.getsize(p))

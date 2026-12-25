"""Run: python3 tools/whitelabel/wordless.py  -> clears the English words baked into three button pictures, so the page
writes them live in every language (owner, 25 Dec 2026). Each row between two clean columns is redrawn as the blend of
the columns' own colours. Run once on pictures fresh from buttons.py: their words come back when that tool is run."""
import os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'site', 'assets', 'whitelabel')
for name, x0, x1, y0, y1 in (('btn-pair-demo', 205, 435, 42, 100), ('btn-pair-see', 149, 398, 34, 88), ('btn-demo-cap', 262, 818, 66, 158), ('btn-plan', 148, 660, 94, 184)):
    f = os.path.join(D, name + '.webp')
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float)
    L, R = a[y0:y1, x0 - 6:x0].mean(1), a[y0:y1, x1:x1 + 6].mean(1)
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    a[y0:y1, x0:x1] = L[:, None] * (1 - t) + R[:, None] * t
    Image.fromarray(a.round().clip(0, 255).astype('uint8')).save(f, quality=92, method=6)
    print(name, 'cleared')

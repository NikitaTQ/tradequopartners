"""Run: python3 tools/head-logo/cta_white.py  -> site/assets/head/cta.webp, the header's "Become a partner" plate in white
glass (owner, 25 Dec 2026; it was a glossy red one). It is White Label's "Discuss Lite" plate (assets/whitelabel/btn-lite.webp)
with its small icon cleared: the rows across it are redrawn as the blend of the clean columns either side."""
import os
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'site', 'assets')
a = np.asarray(Image.open(os.path.join(A, 'whitelabel', 'btn-lite.webp')).convert('RGBA')).astype(float)
x0, x1, y0, y1 = 48, 132, 42, 104
t = np.linspace(0, 1, x1 - x0)[None, :, None]
a[y0:y1, x0:x1] = a[y0:y1, x0 - 6:x0].mean(1)[:, None] * (1 - t) + a[y0:y1, x1:x1 + 6].mean(1)[:, None] * t
Image.fromarray(a.round().clip(0, 255).astype('uint8')).save(os.path.join(A, 'head', 'cta.webp'), quality=86, method=6)

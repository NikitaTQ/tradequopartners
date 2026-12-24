"""Smaller copies of pictures PageSpeed flagged as too big for where they show (owner, 24 Dec 2026), and one re-encode.
- logo-partners-dark.webp (720 px, shown 117-291 px wide): -360 and -480 copies, picked with srcset/sizes
- numbers/hex-1..6.webp (642 px, shown 144-263 px): -321 and -482 copies
- hero6m/87.avif: re-encoded smaller (34.5 -> 28 KB), same size on screen (the phone header logo gained nothing, left as is)
Run from the repo root; the build stamps the new files like any others."""
import os
from PIL import Image
S = 'site/assets/'


def copy(src, w):
    im = Image.open(S + src)
    h = round(im.height * w / im.width)
    out = S + src.replace('.webp', '-%d.webp' % w)
    im.resize((w, h), Image.LANCZOS).save(out, quality=88, alpha_quality=95, method=6)
    print(out, (w, h), os.path.getsize(out))


for w in (360, 480):
    copy('logo-partners-dark.webp', w)
for i in range(1, 7):
    for w in (321, 482):
        copy('numbers/hex-%d.webp' % i, w)

a = S + 'hero6m/87.avif'
b0 = os.path.getsize(a)
Image.open(a).save(a, quality=62, speed=2)
print(a, b0, '->', os.path.getsize(a))

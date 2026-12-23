"""White Label first screen: the pair of buttons (owner's design, 23 Dec 2026, pair-design.webp on transparency): the dark
"Request a demo" with its glass tag, ending in a point, and the light "See what you can launch" with a notch the point
sits in. Cut apart along the gap between them (row by row, at its middle; above and below the pills at x 800) so each is
a link of its own; the page sets them side by side again with a little more room in the gap (whitelabel.css).
The page is English only, so the words stay in the pictures. -> btn-pair-demo.webp, btn-pair-see.webp (halved)"""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
im = np.asarray(Image.open(os.path.join(HERE, 'pair-design.webp')).convert('RGBA')).astype(np.float64)
A = im[..., 3]
H, W = A.shape
cut = np.full(H, 800.0)
for y in range(H):
    xs = np.nonzero(A[y, 600:1100] > 128)[0] + 600
    if len(xs) < 2: continue
    gaps = np.nonzero(np.diff(xs) > 6)[0]
    if len(gaps): cut[y] = (xs[gaps[0]] + xs[gaps[0] + 1]) / 2      # the middle of the gap between the two shapes
xx = np.arange(W)[None, :]
left = xx < cut[:, None]
out = {}
for name, keep in (('demo', left), ('see', ~left)):
    a = im.copy(); a[..., 3] *= keep
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    box = Image.fromarray(((a[..., 3] > 8) * 255).astype(np.uint8)).getbbox()
    img = img.crop(box)
    half = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    half.save(os.path.join(OUT, 'btn-pair-%s.webp' % name), quality=90, method=6)
    out[name] = box
    print(name, 'box (design px)', box, 'saved', half.size)
# how far the see button's box reaches back under the demo's point (design px): the page overlaps the boxes by this less the extra gap
print('overlap', out['demo'][2] - out['see'][0], 'demo top', out['demo'][1], 'see top', out['see'][1])

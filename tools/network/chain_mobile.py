"""The phone version of "One network. Every tier pays." (net-chain.js, under 641px): the four glass slabs of the
design's picture (assets/network/chain/{you,l1,l2,cl}.webp, cut by chain_scene.py) without their reflection on the
floor, so CSS can stretch each one round a row (border-image, its bevelled corners kept).
Writes assets/network/chain/m-{you,you-red,l1,l2,cl}.webp (you-red: your slab once the money has reached you). Run: python3 tools/network/chain_mobile.py"""
import os
from PIL import Image
import numpy as np

D = os.path.join(os.path.dirname(__file__), '..', '..', 'site', 'assets', 'network', 'chain')
for n in ('you', 'you-red', 'l1', 'l2', 'cl'):
    im = Image.open(os.path.join(D, n + '.webp')).convert('RGBA')
    a = np.asarray(im)[..., 3]
    # the slab ends where its bottom edge does: the last row that is opaque all along its middle half
    w = a.shape[1]; mid = a[:, w // 4: 3 * w // 4]
    full = np.where(mid.min(1) > 250)[0]
    bottom = int(full.max()) + 12          # its bevelled bottom edge, a few px under the last solid row
    out = im.crop((0, 0, w, min(a.shape[0], bottom)))
    out.save(os.path.join(D, 'm-' + n + '.webp'), 'WEBP', quality=88, method=6)
    print(n, im.size, '->', out.size)

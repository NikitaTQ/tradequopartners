"""White Label "Everything your brand runs on" pictures (21 Dec 2026), from the owner's design addons-design.webp
(1836x857): the four illustrations (notebook, glass charts, partner tree, shield and magnifier), each 420x334 around its
own centre, on the design's white (253). Writes addons-1x.png (the four side by side) for the 2x upscale
(node sr.js addons-1x.raw 1680 334 addons-2x.raw), then cut.py splits them into site/assets/whitelabel/add-1..4.webp."""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(HERE, 'addons-design.webp')).convert('RGB')
CENTRES = (275, 700, 1130, 1550)          # the illustrations' middles (x), measured
W, Y0, Y1 = 420, 194, 528
out = Image.new('RGB', (W * 4, Y1 - Y0), (253, 253, 253))
for i, cx in enumerate(CENTRES):
    box = (cx - W // 2, Y0, cx + W // 2, Y1)
    out.paste(im.crop(box), (i * W, 0))
out.save(os.path.join(HERE, 'addons-1x.png'))
print(out.size)

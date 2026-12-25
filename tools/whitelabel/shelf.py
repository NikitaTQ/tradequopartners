"""White Label first screen: the brand's three-floor glass shelf (owner's design, 23 Dec 2026, shelf-design.webp, 1207 x 1303,
on the page's own white 254): Community, Academy and Brokerage "by Fantastic", "Fantastic" in 3D letters on the red rod
on top. The brand is live on the page (the "Type your brand" field), so its four "Fantastic" are taken out here:
- the sign's letters: every pixel above the rod's top edge, column by column, back to the white;
- the three "Fantastic" after "by" on the plates: each row filled with the plate's own colour from just right of them.
Prints the places the page writes the brand at (whitelabel.css .wl-shelf__*), in % of the picture.
-> site/assets/whitelabel/shelf.webp"""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
im = np.asarray(Image.open(os.path.join(HERE, 'shelf-design.webp')).convert('RGB')).astype(np.float64)
H, W = im.shape[:2]
R, G = im[..., 0], im[..., 1]
red = (R - G > 60) & (R > 140)
# the sign: above the rod
tops = {}
for x in range(285, 760):
    ys = np.nonzero(red[120:240, x])[0]
    if not len(ys): continue
    top = 120 + ys[0]
    tops[x] = top
    im[40:top - 1, x] = 254
xs = sorted(tops)
print('rod top: x %d y %d, x %d y %d' % (xs[0], tops[xs[0]], xs[-1], tops[xs[-1]]))
# the plates' "Fantastic"
words = {'community': (428, 449), 'academy': (732, 751), 'brokerage': (1024, 1044)}
places = {}
for name, (y0, y1) in words.items():
    ref = im[y0 - 6:y1 + 6, 410:414].mean(1)                     # the plate, just right of the word
    im[y0 - 6:y1 + 6, 284:406] = ref[:, None]
    mid = (y0 + y1) // 2
    plate = im[mid, 410]
    x = 410
    while x < W - 1 and np.abs(im[mid, x] - plate).max() < 30: x += 1
    places[name] = dict(left=288 / W * 100, base=y1 / H * 100, right=(x - 10) / W * 100)
    print(name, 'brand from %.2f%%, baseline %.2f%%, plate ends %.2f%% (x %d)' % (288 / W * 100, y1 / H * 100, x / W * 100, x))
Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'shelf.webp'), quality=88, method=6)
Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(os.path.join(HERE, 'shelf-check.png'))
half = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))   # phones: 700 px wide
half.resize((700, round(half.height * 700 / half.width)), Image.LANCZOS).save(os.path.join(OUT, 'shelf-700.webp'), quality=86, method=6)
print('sign: letters were x 300..735, cap top y 100, base y 188 -> centre %.2f%%, base %.2f%%, cap %.2f%% of width'
      % (517.5 / W * 100, 188 / H * 100, 88 / W * 100))
print('saved', os.path.getsize(os.path.join(OUT, 'shelf.webp')))

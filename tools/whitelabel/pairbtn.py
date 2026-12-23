"""White Label first screen: the pair of buttons (owner's design, 23 Dec 2026, pair-design.webp on transparency): the dark
"Request a demo" with its glass tag, ending in a point, and the light "See what you can launch" with a notch the point
sits in. Cut apart along the gap between them (row by row, at its middle; above and below the pills at x 800) so each is
a link of its own; the page sets them side by side again with a little more room in the gap (whitelabel.css).
Then their lengths swapped (owner, 23 Dec 2026: the demo as long as the other was, the other as short as the demo was),
their height kept so the point still meets the notch:
- demo, 873 -> 1185 design px: 156 px of plain pill put in at each side of its words (copies of a clean column at x 290,
  after the divider, and at x 720, before the target); its words, tag and target as they are;
- see, 1185 -> 873 visible: the notch (to x 950) and the ball with the round end (from x 1750) kept, the middle between
  them 800 -> 488 px: the clean glass of x 955 laid across it and the words, lifted off the old middle, set back on it
  at 63% (they do not fit at their size).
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
left = np.arange(W)[None, :] < cut[:, None]
demo = im.copy(); demo[..., 3] *= left
see = im.copy(); see[..., 3] *= ~left

def widen(a, at, n):
    """n copies of column `at` put in before it"""
    return np.concatenate([a[:, :at], np.repeat(a[:, at:at + 1], n, axis=1), a[:, at:]], axis=1)

# the demo, longer: the later insertion first, so the earlier column index still holds
demo = widen(demo, 720, 156)
demo = widen(demo, 290, 156)

# the see button, shorter
X0, X1, MID = 950, 1750, 488
mid = see[:, X0:X1]
face = see[:, 955:956]                                            # clean glass, the same down each column
fl = face[..., :3].mean(2)
lum = mid[..., :3].mean(2)
ink = np.clip((fl - lum) / np.maximum(fl - 15, 1), 0, 1)          # the words: darker than the glass under them
ink[:250] = 0; ink[420:] = 0
ys, xs = np.nonzero(ink > .3)
k = (MID - 28) / (xs.max() - xs.min() + 1)                        # the words fit the shorter middle, 14 px each side
y0, y1, x0, x1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
word = Image.fromarray((ink[y0:y1, x0:x1] * 255).astype(np.uint8)).resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.LANCZOS)
wa = np.asarray(word).astype(np.float64) / 255
newmid = np.repeat(face, MID, axis=1).copy()
cy = (y0 + y1) / 2
ty, tx = round(cy - wa.shape[0] / 2), round((MID - wa.shape[1]) / 2)
region = newmid[ty:ty + wa.shape[0], tx:tx + wa.shape[1], :3]
newmid[ty:ty + wa.shape[0], tx:tx + wa.shape[1], :3] = region * (1 - wa[..., None]) + 17 * wa[..., None]
see = np.concatenate([see[:, :X0], newmid, see[:, X1:]], axis=1)

boxes = {}
for name, a in (('demo', demo), ('see', see)):
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    box = Image.fromarray(((a[..., 3] > 8) * 255).astype(np.uint8)).getbbox()
    img = img.crop(box)
    half = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    half.save(os.path.join(OUT, 'btn-pair-%s.webp' % name), quality=90, method=6)
    boxes[name] = box
    print(name, 'box (design px)', box, 'width', box[2] - box[0], 'saved', half.size)
print('words at', round(k, 3), 'of their size')
# the see box starts where the demo's original box ran to its point less this much (the junction is unchanged)
print('overlap', 892 - boxes['see'][0], '(the point is at 892 in the design, the see box from', boxes['see'][0], ')')

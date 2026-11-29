"""/for-influencers/ "Next star", the page's last block, from 641px (owner's second design, 29 November 2026:
star-src/star-scene-design.webp, 1733 x 907): the TradeQuo planet (its logo in blue glass), its ring and the ship in a
blue night whose edges light up; on the left the words and the launch console. The page writes the words as real text,
so they are wiped here: their lines filled with the night round them (a harmonic fill: a smooth surface through the
pixels at the edges of each line, a touch of the design's grain over it). The console stays in the picture, and is
also cut out on its own with its words, rocket and logo wiped off the red glass, for the page's button to lie on it
exactly (the page writes those crisp). Then 2x (Lanczos and a light unsharp mask). The edges fade in CSS.
Writes site/assets/influencers/star-scene-{1100,1700,2400,3466}.webp and star-scene-console-770.webp.
Phones keep the first design (star_footer.py)."""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')
im = Image.open(os.path.join(HERE, 'star-src', 'star-scene-design.webp')).convert('RGB')
W, H = im.size
a = np.asarray(im).astype(np.float64)


def harmonic(img, mask, iters=1500):
    """fill mask with the smooth surface through the pixels round it: each row first interpolated across, then
    relaxed (red-black successive over-relaxation)"""
    yy, xx = np.nonzero(mask)
    for y in np.unique(yy):
        row = mask[y]; idx = np.arange(row.size)
        for c in range(3):
            img[y, row, c] = np.interp(idx[row], idx[~row], img[y, ~row, c])
    par = (yy + xx) % 2
    for _ in range(iters):
        for p_ in (0, 1):
            s = par == p_; Y, X = yy[s], xx[s]
            img[Y, X] += 1.9 * ((img[Y - 1, X] + img[Y + 1, X] + img[Y, X - 1] + img[Y, X + 1]) / 4 - img[Y, X])
    return img


# the words: their three lines (measured off the design: the kicker x 57-538, y 182-197; "INVITED." x 58-488,
# y 232-284; "SEE YOU SOON." x 58-817, y 310-364), with room for their shadows and soft edges
m = np.zeros((H, W), bool)
for x0, y0, x1, y1 in ((50, 176, 547, 204), (50, 225, 497, 293), (50, 302, 826, 373)):
    m[y0:y1, x0:x1] = True
clean = harmonic(a.copy(), m)
rng = np.random.default_rng(3)
grain = rng.normal(0, 1.4, (H, W, 1))   # the design's faint grain, where the fill is smooth
clean[m] += grain[m]

# the console: where the first design's console (star_footer.py CB) lies in this one, 1.132x (matched by correlation);
# the words band on its red glass (that crop's x 98-292, y 611-642), wiped for the page's words
CB = (46, 561, 431, 803)
con = a[CB[1]:CB[3], CB[0]:CB[2]].copy()
cm = np.zeros(con.shape[:2], bool)
cm[696 - CB[1]:731 - CB[1], 132 - CB[0]:352 - CB[0]] = True
con = harmonic(con, cm, 700)
cimg = Image.fromarray(np.clip(con, 0, 255).astype(np.uint8))
cbig = cimg.resize((cimg.width * 2, cimg.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 50, 2))


def fade(img, l, r, t, b):
    w, h = img.size
    x = np.linspace(0, 1, w); y = np.linspace(0, 1, h)
    sm = lambda v: v * v * (3 - 2 * v)
    fx = np.minimum(1, np.minimum(x / l if l else 1, (1 - x) / r if r else 1)).clip(0, 1)
    fy = np.minimum(1, np.minimum(y / t if t else 1, (1 - y) / b if b else 1)).clip(0, 1)
    al = (sm(fx)[None, :] * sm(fy)[:, None] * 255).astype(np.uint8)
    o = img.convert('RGBA'); o.putalpha(Image.fromarray(al)); return o


fade(cbig, .06, .06, .05, .05).save(os.path.join(OUT, 'star-scene-console-770.webp'), quality=90, method=6)

base = Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8))
big = base.resize((W * 2, H * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 55, 2))
for w in (3466, 2400, 1700, 1100):
    o = big if w == big.width else big.resize((w, round(big.height * w / big.width)), Image.LANCZOS)
    o.save(os.path.join(OUT, 'star-scene-%d.webp' % w), quality=86, method=6)
base.save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-clean.png')
cimg.save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-console.png')
print(big.size, cbig.size)

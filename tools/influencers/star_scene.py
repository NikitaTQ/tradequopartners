"""/for-influencers/ "Next star", the page's last block, from 641px (owner's second design, 29 November 2026:
star-src/star-scene-design.webp, 1733 x 907): the TradeQuo planet (its logo in blue glass), its ring and the ship in a
blue night whose edges light up; on the left the words and the launch console. The page writes the words as real text,
so they are wiped here: their lines filled with the night round them (a harmonic fill: a smooth surface through the
pixels at the edges of each line, a touch of the design's grain over it). The console stays in the picture, and is
also cut out on its own with its words, rocket and logo wiped off the red glass, for the page's button to lie on it
exactly (the page writes those crisp). Then 2x (Lanczos and a light unsharp mask). The edges fade in CSS.
Writes site/assets/influencers/star-band-{1400,2000,2900,4334}.webp (the scene at 0.8 in a band of its own night, see
below) and star-scene-console-770.webp.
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
clean[CB[1]:CB[3], CB[0]:CB[2]] = con   # the band below is drawn with the console's words wiped; its picture is cut from it
cimg = Image.fromarray(np.clip(con, 0, 255).astype(np.uint8))


def fade(img, l, r, t, b):
    w, h = img.size
    x = np.linspace(0, 1, w); y = np.linspace(0, 1, h)
    sm = lambda v: v * v * (3 - 2 * v)
    fx = np.minimum(1, np.minimum(x / l if l else 1, (1 - x) / r if r else 1)).clip(0, 1)
    fy = np.minimum(1, np.minimum(y / t if t else 1, (1 - y) / b if b else 1)).clip(0, 1)
    al = (sm(fx)[None, :] * sm(fy)[:, None] * 255).astype(np.uint8)
    o = img.convert('RGBA'); o.putalpha(Image.fromarray(al)); return o



base = Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8))
big = base.resize((W * 2, H * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 55, 2))

# the band (owner's wish, 29 November 2026: the block across the whole width as before, its composition 20% smaller):
# a picture of the design's proportions (2167 x 1133 design px) with the scene at 0.8 of it, in the middle across and
# at the top (the planet's lit rim still runs off the block's top edge); the room left, right and under it filled with
# the scene's own night (a smooth field: a plane per colour channel fitted to its dark sky, away from its lit edges and
# what is drawn in it), the scene's left, right and lower edges (lit in the design, dark on its right) faded into it
PL = 217                               # design px left and right of the scene
PB = 226                               # under it
BW, BH = W + 2 * PL, H + PB
soft = np.asarray(base.filter(ImageFilter.GaussianBlur(25))).astype(np.float64)
yy, xx = np.mgrid[0:H:6, 0:W:6]
ok = (xx >= 300) & (yy >= 40) & (yy < 760) & (soft[yy, xx].mean(-1) < 60)
ok &= ~((xx < 470) & (yy > 530)) & ~((xx > 690) & (xx < 1200) & (yy > 620))   # the console, the ship
A = np.stack([np.ones(ok.sum()), xx[ok], yy[ok]], 1)
coef = np.linalg.lstsq(A, soft[yy[ok], xx[ok]], rcond=None)[0]                 # per channel a + b x + c y
v, u = np.mgrid[0:BH * 2, 0:BW * 2] / 2.0
band = coef[0][None, None] + (u - PL)[..., None] * coef[1][None, None] + v[..., None] * coef[2][None, None]
band += np.random.default_rng(5).normal(0, 1.1, band.shape[:2])[..., None]     # a little grain: no banding
sw, sh = W * 2, H * 2
FL, FR, FB = 2 * 300, 2 * 160, 2 * 100 # the feathers, px of the 2x picture: over the lit edges and the dark right side
x = np.arange(sw); y = np.arange(sh)
sm = lambda t: t * t * (3 - 2 * t)
ax = sm(np.clip(x / FL, 0, 1)) * sm(np.clip((sw - 1 - x) / FR, 0, 1)); ay = sm(np.clip((2 * 848 - y) / FB, 0, 1))   # the lit foot (from y 848) left out
al = (ay[:, None] * ax[None, :])[..., None]
sharp = np.asarray(big).astype(np.float64)
band[0:sh, 2 * PL:2 * PL + sw] = sharp * al + band[0:sh, 2 * PL:2 * PL + sw] * (1 - al)
bimg = Image.fromarray(np.clip(band, 0, 255).astype(np.uint8))
# the console's picture, cut from the band where it lies (its night is the band's), for the page's button
cbig = bimg.crop((2 * (PL + CB[0]), 2 * CB[1], 2 * (PL + CB[2]), 2 * CB[3]))
fade(cbig, .06, .06, .05, .05).save(os.path.join(OUT, 'star-scene-console-770.webp'), quality=90, method=6)
for w in (4334, 2900, 2000, 1400):
    o = bimg if w == bimg.width else bimg.resize((w, round(bimg.height * w / bimg.width)), Image.LANCZOS)
    o.save(os.path.join(OUT, 'star-band-%d.webp' % w), quality=86, method=6)
bimg.resize((BW, BH), Image.LANCZOS).save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-band.png')
base.save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-clean.png')
cimg.save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-console.png')
print(bimg.size, cbig.size)

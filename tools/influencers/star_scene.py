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



# the band (owner's wish, 29 November 2026: the block across the whole width as before, its composition 20% smaller):
# a picture of the design's proportions (2167 x 1133 design px) with the scene at 0.8 of it, in the middle across and
# at the top; the room left, right and under it filled with the scene's own night (a smooth field: a plane per colour
# channel fitted to its dark sky, away from its lit edges and what is drawn in it), the scene's left, right and lower
# edges (lit in the design, dark on its right) faded into it. The planet with its ring and glow then moved to the
# block's right edge and DY lower (owner's wish, the same day: it runs off the right edge, and it does not start at the
# block's very top): lifted off the scene as a layer (where it was, the night field), its top, cut by the design's
# frame, drawn on (below), laid back further right and lower, the ship over it again.
PL = 217                               # design px left and right of the scene
PB = 226                               # under it
BW, BH = W + 2 * PL, H + PB
PC, PR = (1457.0, 420.0), 439.0        # the planet: centre and radius, design px (fitted to its lit limb)
DX, DY = PL, 120                       # how far it moves: its right side to the band's right edge, and down
HALO = (25, 90)                        # its glow: whole up to PR + 25, gone at PR + 90
E = 110                                # rows drawn on above the design's frame for its top and glow
soft = np.asarray(Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(25))).astype(np.float64)
yy, xx = np.mgrid[0:H:6, 0:W:6]
ok = (xx >= 300) & (yy >= 40) & (yy < 760) & (soft[yy, xx].mean(-1) < 60)
ok &= ~((xx < 470) & (yy > 530)) & ~((xx > 690) & (xx < 1200) & (yy > 620))   # the console, the ship
A = np.stack([np.ones(ok.sum()), xx[ok], yy[ok]], 1)
coef = np.linalg.lstsq(A, soft[yy[ok], xx[ok]], rcond=None)[0]                 # per channel a + b x + c y
night = lambda X, Y: coef[0] + np.asarray(X, float)[..., None] * coef[1] + np.asarray(Y, float)[..., None] * coef[2]
sm = lambda t: t * t * (3 - 2 * t)

# the layer's masks, in scene px: the planet and its glow (by its radius), the ring outside it (by its light), less
# the ship (in front of it: the part of the bright pixels joined to its body), less the design's lit foot
gy, gx = np.mgrid[0:H, 0:W]
rho = np.hypot(gx - PC[0], gy - PC[1])
blur2 = np.asarray(Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float64)
lum = blur2.mean(-1)
# the ship: its outline traced off the design (design px), a little grown and softened
SHIP = [(728, 736), (800, 718), (880, 704), (960, 692), (992, 680), (1010, 668), (1040, 660), (1080, 664), (1100, 672),
        (1150, 662), (1186, 655), (1160, 676), (1120, 696), (1092, 722), (1092, 752), (1116, 786), (1080, 778),
        (1040, 768), (990, 760), (950, 762), (922, 776), (902, 790), (880, 782), (858, 772), (850, 760), (820, 748),
        (780, 742), (728, 740)]
from PIL import ImageDraw
sm_ = Image.new('L', (W, H), 0); ImageDraw.Draw(sm_).polygon(SHIP, fill=255)
ship = np.asarray(sm_) > 0
ship_a = np.asarray(sm_.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))) / 255.0
ring = (gx >= 700) & (gx < 1300) & (gy >= 380) & (gy < 690) & (lum > 46) & (rho > PR + 10) & ~ship
ring_a = np.asarray(Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(5))) / 255.0
planet_a = sm(np.clip((PR + HALO[1] - rho) / (HALO[1] - HALO[0]), 0, 1))
foot = sm(np.clip((845 - gy) / 45, 0, 1))
lay_a0 = np.maximum(planet_a, ring_a) * foot          # the layer's own shape (the ship's place in it filled, below)
# what leaves the scene (not the ship): wider than the layer, so the faint outer glow of the planet and the ring goes too
ring_w = (gx >= 680) & (gx < 1320) & (gy >= 360) & (gy < 720) & (lum > 41) & (rho > PR) & ~ship
ring_w = np.asarray(Image.fromarray((ring_w * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(9))) / 255.0
lay_a = np.maximum(np.maximum(sm(np.clip((PR + 180 - rho) / 120, 0, 1)), ring_w), lay_a0) * (1 - ship_a) * foot

# the scene without the planet: its place the night field
nf = night(gx, gy)
scene_np = clean * (1 - lay_a[..., None]) + nf * lay_a[..., None]

# the layer, E rows taller: above the frame its top and glow drawn on: each such pixel lies on the circle of its own
# radius round the planet's centre, which the frame cuts at two points; it takes their colours, mixed by how far round
# the arc it is (so it meets the design exactly along the frame's edge; past the design's right edge, the night)
EW = np.zeros((H + E, W, 3)); EW[E:] = clean
# under the ship (in front of the planet's lower left limb): the planet and its glow carried on round the circle of
# each pixel's radius, from the nearest pixels clear of the ship on either side, mixed by the distance to each
hole = (ship_a > 0.02) & (lay_a0 > 0.02)
hy, hx = np.nonzero(hole)
hr = np.hypot(hx - PC[0], hy - PC[1]); hth = np.arctan2(hy - PC[1], hx - PC[0])
vals = []; dists = []
for sgn in (-1, 1):
    found = np.zeros(hy.size, bool); v_ = np.zeros((hy.size, 3)); dd = np.zeros(hy.size)
    for step in range(1, 400):
        a_ = hth + sgn * step / hr
        X = np.clip(np.round(PC[0] + hr * np.cos(a_)).astype(int), 0, W - 1); Y = np.clip(np.round(PC[1] + hr * np.sin(a_)).astype(int), 0, H - 1)
        free = ~found & ~(ship_a[Y, X] > 0.02)
        v_[free] = blur2[Y[free], X[free]]; dd[free] = step; found |= free
        if found.all(): break
    vals.append(v_); dists.append(np.where(found, dd, 1e9))
wl = dists[1] / (dists[0] + dists[1]); fill_ = vals[0] * wl[:, None] + vals[1] * (1 - wl[:, None])
EW[E + hy, hx] = fill_ * ship_a[hy, hx, None] + clean[hy, hx] * (1 - ship_a[hy, hx, None])
ey, ex = np.mgrid[-E:0, 0:W].astype(float)
er = np.hypot(ex - PC[0], ey - PC[1])
k = np.clip(PC[1] / er, -1, 1)
thL, thR = -np.pi + np.arcsin(k), -np.arcsin(k)
th = np.arctan2(ey - PC[1], ex - PC[0])
t = np.clip((th - thL) / np.maximum(thR - thL, 1e-6), 0, 1)
def sample(X, Y):
    Xc = np.clip(X, 0, W - 1.001); Yc = np.clip(Y, 0, H - 1.001)
    x0 = np.floor(Xc).astype(int); y0 = np.floor(Yc).astype(int); fx = (Xc - x0)[..., None]; fy = (Yc - y0)[..., None]
    c = blur2
    return (c[y0, x0] * (1 - fx) * (1 - fy) + c[y0, x0 + 1] * fx * (1 - fy) + c[y0 + 1, x0] * (1 - fx) * fy + c[y0 + 1, x0 + 1] * fx * fy)
d = 1.5 / er
xl, yl = PC[0] + er * np.cos(thL - d), PC[1] + er * np.sin(thL - d)
xr, yr = PC[0] + er * np.cos(thR + d), PC[1] + er * np.sin(thR + d)
vL = sample(xl, yl)
vR = np.where((xr < W - 2)[..., None], sample(xr, yr), night(xr, np.maximum(yr, 0)))
cap = vL * (1 - t[..., None]) + vR * t[..., None]
cap += np.random.default_rng(9).normal(0, 1.6, cap.shape[:2])[..., None]
EW[:E] = cap
ea = np.zeros((H + E, W)); ea[E:] = lay_a0
ea[:E] = sm(np.clip((PR + HALO[1] - er) / (HALO[1] - HALO[0]), 0, 1))

def x2(arr):
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((arr.shape[1] * 2, arr.shape[0] * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 55, 2))
def a2(m, w, h):
    return np.asarray(Image.fromarray(np.clip(m * 255, 0, 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)).astype(np.float64)[..., None] / 255.0

v, u = np.mgrid[0:BH * 2, 0:BW * 2] / 2.0
band = night(u - PL, v)
band += np.random.default_rng(5).normal(0, 1.1, band.shape[:2])[..., None]     # a little grain: no banding
sw, sh = W * 2, H * 2
FL, FR, FB = 2 * 300, 2 * 160, 2 * 100 # the feathers, px of the 2x picture: over the lit edges and the dark right side
x = np.arange(sw); y = np.arange(sh)
ax = sm(np.clip(x / FL, 0, 1)) * sm(np.clip((sw - 1 - x) / FR, 0, 1)); ay = sm(np.clip((2 * 848 - y) / FB, 0, 1))   # the lit foot (from y 848) left out
al = (ay[:, None] * ax[None, :])[..., None]
band[0:sh, 2 * PL:2 * PL + sw] = np.asarray(x2(scene_np)).astype(np.float64) * al + band[0:sh, 2 * PL:2 * PL + sw] * (1 - al)
# the planet, moved
lx, ly = 2 * (PL + DX), 2 * (DY - E)
lw = min(sw, band.shape[1] - lx)
lay = np.asarray(x2(EW)).astype(np.float64)[:, :lw]; la = a2(ea, sw, 2 * (H + E))[:, :lw]
band[ly:ly + lay.shape[0], lx:lx + lw] = lay * la + band[ly:ly + lay.shape[0], lx:lx + lw] * (1 - la)
# the ship over it, where it was
sa = a2(ship_a, sw, sh)
band[0:sh, 2 * PL:2 * PL + sw] = np.asarray(x2(clean)).astype(np.float64) * sa + band[0:sh, 2 * PL:2 * PL + sw] * (1 - sa)
bimg = Image.fromarray(np.clip(band, 0, 255).astype(np.uint8))
# the console's picture, cut from the band where it lies (its night is the band's), for the page's button
cbig = bimg.crop((2 * (PL + CB[0]), 2 * CB[1], 2 * (PL + CB[2]), 2 * CB[3]))
fade(cbig, .06, .06, .05, .05).save(os.path.join(OUT, 'star-scene-console-770.webp'), quality=90, method=6)
for w in (4334, 2900, 2000, 1400):
    o = bimg if w == bimg.width else bimg.resize((w, round(bimg.height * w / bimg.width)), Image.LANCZOS)
    o.save(os.path.join(OUT, 'star-band-%d.webp' % w), quality=86, method=6)
bimg.resize((BW, BH), Image.LANCZOS).save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-band.png')
Image.fromarray(np.clip(scene_np, 0, 255).astype(np.uint8)).save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-clean.png')
cimg.save('/tmp/claude-0/-home-claude-repo/1eb0cc2f-95ce-5f1a-8c64-3cfa47139495/scratchpad/ss-console.png')
print(bimg.size, cbig.size)

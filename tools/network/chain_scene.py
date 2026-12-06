"""Partner Network, "How a network pays" (/partner-network/, second block; owner's design "TradeQuo Partner Network
31a", 6 December 2026). The owner asked for the look of the design's picture exactly (chain-src/design-31a.webp,
1649 x 954: four thick glass slabs, YOU dark, Sub-IB level 1 silver, level 2 clear, their clients pink, on a studio
floor that mirrors them) and for the logic of the design's HTML (chain-src/glass-network-31a.js, variant "n").
So the glass is taken from the picture itself, and everything that moves or reads is drawn live by the page
(assets/js/net-chain.js): the words, the phone's screen, the avatars, the pills, the tubes, the caption.
This cuts the picture into the layers the page puts together, in the picture's own pixels (1649 x 954 is the page's
world):
  base.webp       the studio and its floor without the slabs (each slab, its rim and its mirror image on the floor
                  filled with the smooth surface round it)
  you/l1/l2/cl    each slab with its mirror image, the words, pills, avatars, tubes and phone wiped off its glass
  you-red         the YOU slab turned red (the design's last scene: you earn), its highlights kept white
  phone           the phone (its frame and glass), without its screen: the page writes the screen
  disc-l1         Dominguero's avatar in its red-rimmed glass ring, as in the picture
  ring-l2         the level 2 ring alone (its avatar in the picture carries words that may not be on the site; the
                  page puts the site's own avatar of Kingdom in it)
  ring-c          a client's silver ring alone (the page puts the client's avatar in it)
Wiping: each mark is filled with the smooth surface through the pixels round it (harmonic fill, as in
tools/influencers/star_scene.py). Writes site/assets/network/chain/*.webp and prints where each layer sits.
    python3 tools/network/chain_scene.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'network', 'chain')
os.makedirs(OUT, exist_ok=True)
src = Image.open(os.path.join(HERE, 'chain-src', 'design-31a.webp')).convert('RGB')
W, H = src.size
A = np.asarray(src).astype(np.float64)

# the slabs, measured off the picture: outer box and the cut of its corners
SLAB = {'you': (36, 36, 440, 840, 42), 'l1': (459, 69, 853, 821, 40), 'l2': (869, 94, 1250, 806, 38), 'cl': (1267, 120, 1623, 792, 36)}
PHONE = (106, 208, 376, 754, 44)        # the phone's frame (box, corner radius)
SCREEN = (119, 221, 363, 741, 33)       # its screen


def octo(x1, y1, x2, y2, c, d=0):
    x1 -= d; y1 -= d; x2 += d; y2 += d; c += d * 0.41
    return [(x1 + c, y1), (x2 - c, y1), (x2, y1 + c), (x2, y2 - c), (x2 - c, y2), (x1 + c, y2), (x1, y2 - c), (x1, y1 + c)]


def mask_of(draw_fn):
    m = Image.new('L', (W, H), 0)
    draw_fn(ImageDraw.Draw(m))
    return np.asarray(m) > 127


def relax(img, mask, iters):
    """red-black successive over-relaxation of the masked pixels towards the mean of their four neighbours; at the
    picture's edges a mirror (nothing is taken from outside)"""
    h, w = mask.shape
    yy, xx = np.nonzero(mask)
    if not yy.size: return img
    par = (yy + xx) % 2
    Ym, Yp = np.maximum(yy - 1, 0), np.minimum(yy + 1, h - 1)
    Xm, Xp = np.maximum(xx - 1, 0), np.minimum(xx + 1, w - 1)
    for _ in range(iters):
        for p in (0, 1):
            s = par == p
            Y, X = yy[s], xx[s]
            img[Y, X] += 1.9 * ((img[Ym[s], X] + img[Yp[s], X] + img[Y, Xm[s]] + img[Y, Xp[s]]) / 4 - img[Y, X])
    return img


def harmonic(img, mask, iters=None):
    """fill mask with the smooth surface through the pixels round it (Laplace), solved coarse to fine: the picture
    halved until small, solved there, and each finer level starts from the coarser answer"""
    h, w = mask.shape
    if min(h, w) < 48 or mask.sum() < 400:
        yy, xx = np.nonzero(mask)
        for y in np.unique(yy):
            row = mask[y]; idx = np.arange(row.size)
            if (~row).sum() < 2: continue
            for c in range(img.shape[2]):
                img[y, row, c] = np.interp(idx[row], idx[~row], img[y, ~row, c])
        return relax(img, mask, 400)
    h2, w2 = h // 2 * 2, w // 2 * 2
    known = (~mask).astype(np.float64)[..., None]
    s = (img * known)[:h2, :w2].reshape(h2 // 2, 2, w2 // 2, 2, -1).sum((1, 3))
    n = known[:h2, :w2].reshape(h2 // 2, 2, w2 // 2, 2, 1).sum((1, 3))
    small = np.where(n > 0, s / np.maximum(n, 1e-9), 0)
    msmall = (n[..., 0] == 0)
    small = harmonic(small, msmall)
    up = np.repeat(np.repeat(small, 2, 0), 2, 1)
    full = img.copy(); full[:h2, :w2] = up
    if h2 < h: full[h2:] = full[h2 - 1:h2]
    if w2 < w: full[:, w2:] = full[:, w2 - 1:w2]
    img[mask] = full[mask]
    return relax(img, mask, 40)


def bez(p0, p1, p2, p3, n=80):
    t = np.linspace(0, 1, n)[:, None]
    P = [np.array(p, float) for p in (p0, p1, p2, p3)]
    q = (1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t ** 2 * P[2] + t ** 3 * P[3]
    return [tuple(v) for v in q]


# 1. the marks on the glass: words, pills, avatars, the caption on the floor (the phone is cut out whole), and the
#    tubes. The tubes cross the slabs' rims, so they are filled down each column (the pixels above and below them,
#    joined straight): a rim's upright lines go on through where a tube was. The rest is filled smooth (harmonic).
RINGS = ((657, 494, 108), (1059, 494, 96), (1453, 324, 51), (1453, 496, 51), (1453, 665, 51))
TUBES = (bez((1128, 487), (1262, 487), (1282, 319), (1412, 319)), [(1128, 489), (1412, 492)],
         bez((1128, 490), (1262, 490), (1282, 663), (1412, 663)))


def marks(d):
    for b in ((84, 88, 352, 144), (498, 106, 694, 202), (912, 131, 1152, 228), (1310, 153, 1588, 218),   # words
              (521, 328, 795, 430), (913, 339, 1213, 442),                                                 # pills, their shadows
              (1413, 362, 1497, 398), (1401, 533, 1507, 570), (1391, 702, 1519, 740),                      # client names
              (513, 858, 1139, 940)):                                                                     # caption
        d.rounded_rectangle(b, radius=12, fill=255)
    for cx, cy, r in RINGS:
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)


def tubes(d, wd):
    d.rectangle((360, 487 - wd // 2 - 2, 990, 487 + wd // 2 + 2), fill=255)                           # you > l1 > l2
    for p in TUBES:                                                                                     # l2 > clients
        d.line(p, fill=255, width=wd, joint='curve')


def no_rings(d):
    d.rectangle((0, 0, W, H), fill=255)
    for cx, cy, r in RINGS:
        d.ellipse((cx - r + 6, cy - r + 6, cx + r - 6, cy + r - 6), fill=0)


dil = lambda m, px: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(px * 2 + 1))) > 127
# whatever stands out of the glass's smooth light (a pixel more than 4% off its blurred surroundings, grown by 7px):
# the words, pills, rings, tubes with their soft shadows and glows; inside each slab well clear of its rim, and along
# the tubes; the bottom of YOU keeps the phone's reflection on the glass
Lum = src.convert('L')
detail = np.abs(np.asarray(Lum).astype(np.float64) - np.asarray(Lum.filter(ImageFilter.GaussianBlur(10))).astype(np.float64)) / 255 > 0.04
def zones(d):
    for k, (x1, y1, x2, y2, c) in SLAB.items():
        d.polygon(octo(x1, y1, x2, y2, c, -26), fill=255)
    d.rectangle((40, 756, 440, 840), fill=0)
M_tube = (mask_of(lambda d: tubes(d, 34)) | dil(detail & mask_of(lambda d: tubes(d, 60)), 5)) & mask_of(no_rings)
def glows(d):   # the tubes' soft glow inside the slabs, clear of the rims
    tubes(d, 58)
    d.rectangle((1222, 0, 1304, H), fill=0); d.rectangle((0, 0, 1128, H), fill=0)
M_other = (mask_of(marks) | dil(detail & mask_of(zones), 7) | mask_of(glows)) & ~M_tube
M_phone = mask_of(lambda d: d.rounded_rectangle(PHONE[:4], radius=PHONE[4], fill=255))
M_phone_d = dil(M_phone, 6)   # with the rim of its shadow


def colfill(img, mask):
    idx = np.arange(img.shape[0])
    for x in np.nonzero(mask.any(0))[0]:
        m = mask[:, x]
        for c in range(3):
            img[m, x, c] = np.interp(idx[m], idx[~m], img[~m, x, c])
    return img


# down the columns only where a tube crosses a rim; elsewhere smooth like the rest
def rims(d):
    for x0, x1 in ((418, 488), (826, 896), (1222, 1304)):
        d.rectangle((x0, 0, x1, H), fill=255)
M_rim = mask_of(rims)
C = colfill(A.copy(), M_tube & M_rim)
C = harmonic(C, (M_tube & ~M_rim) | M_other | M_phone_d)

# 2. each slab's region: its box 8px out (its rim and the background at its cut corners) and its mirror image on
#    the floor below it, down to the picture's edge
#    (side by side they meet halfway across the gaps between them)
REG = {}
X = {'you': (28, 449), 'l1': (450, 860), 'l2': (861, 1258), 'cl': (1259, 1631)}
for k, (x1, y1, x2, y2, c) in SLAB.items():
    REG[k] = mask_of(lambda d, k=k, y1=y1: d.rectangle((X[k][0], y1 - 8, X[k][1], H), fill=255))
ALL = REG['you'] | REG['l1'] | REG['l2'] | REG['cl']
B = harmonic(C.copy(), ALL)
rng = np.random.default_rng(5)
B[ALL] += rng.normal(0, 0.9, (H, W, 1))[ALL]   # the picture's faint grain over the smooth fill


def save(arr, name, alpha=None, q=88):
    rgb = np.clip(arr, 0, 255).astype(np.uint8)
    if alpha is None:
        Image.fromarray(rgb).save(os.path.join(OUT, name + '.webp'), quality=q, method=6)
        return
    a = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    ys, xs = np.nonzero(a)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    im = Image.fromarray(np.dstack([rgb, a])[y0:y1, x0:x1], 'RGBA')
    im.save(os.path.join(OUT, name + '.webp'), quality=q, alpha_quality=90, method=6)
    print(f"{name}: x {x0} y {y0} w {x1 - x0} h {y1 - y0}")


def feather(m, px):
    """1 inside m, fading to 0 over px pixels outside it"""
    im = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(px * 2 + 1)).filter(ImageFilter.GaussianBlur(px / 2))
    a = np.asarray(im).astype(np.float64) / 255
    return np.maximum(a, m.astype(np.float64))


save(B, 'base', q=90)
for k in SLAB:
    save(C, k, feather(REG[k], 4))

# 3. the red YOU slab: the dark glass's light turned into the design's red (#B80E15 deep, #F2262F lit), its brightest
#    highlights kept white
#    (the design's red slab: radial-gradient(90% 80% at 82% 18%, #F2262F, #DA111B 50%, #B80E15)); the glass's own
#    light added over it, its brightest highlights kept white. Outside the slab only what is darker than the floor
#    (its mirror image) turns red; the floor itself stays as it is
x1, y1, x2, y2, cc = SLAB['you']
yy, xx = np.mgrid[0:H, 0:W]
rr = np.hypot((xx - (x1 + 0.82 * (x2 - x1))) / (0.9 * (x2 - x1)), (yy - (y1 + 0.18 * (y2 - y1))) / (0.8 * (y2 - y1)))
g1, g2, g3 = np.array([242, 38, 47.0]), np.array([218, 17, 27.0]), np.array([184, 14, 21.0])
f = np.clip(rr / 0.5, 0, 1)[..., None]; f2 = np.clip((rr - 0.5) / 0.5, 0, 1)[..., None]
grad = np.where(rr[..., None] < 0.5, g1 + (g2 - g1) * f, g2 + (g3 - g2) * f2)
L = (0.2126 * C[..., 0] + 0.7152 * C[..., 1] + 0.0722 * C[..., 2]) / 255
lift = np.clip(L - 0.1, 0, None)[..., None]
red = grad + lift * np.array([150, 70, 75.0])
w = np.clip((L - 0.55) / 0.4, 0, 1)[..., None] ** 1.2
red = red + (np.array([255, 240, 242.0]) - red) * w
inside = mask_of(lambda d: d.polygon(octo(x1, y1, x2, y2, cc, 1), fill=255))
ins = feather(inside, 2)
mirror = np.clip((0.78 - L) / 0.25, 0, 1) * (yy > y2)
wr = np.maximum(ins, mirror)[..., None]
red = C + (red - C) * wr
save(red, 'you-red', feather(REG['you'], 4))

# 4. the phone: its frame and glass from the picture, its screen left for the page (transparent)
M_screen = mask_of(lambda d: d.rounded_rectangle(SCREEN[:4], radius=SCREEN[4], fill=255))
a = feather(M_phone, 1) * (1 - feather(M_screen, 1) * 0 - M_screen)
save(A, 'phone', np.clip(a, 0, 1))


# 5. the rings
def disc(cx, cy, r_out, r_in=0, f=1.5):
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.hypot(xx - cx, yy - cy)
    a = np.clip((r_out - d) / f + 0.5, 0, 1)
    if r_in: a *= np.clip((d - r_in) / f + 0.5, 0, 1)
    return a


save(A, 'disc-l1', disc(657, 487, 89.5))
save(A, 'ring-l2', disc(1059, 487, 76.5, 64))
save(A, 'ring-c', disc(1453, 494, 41.5, 37.5))
print('ok')

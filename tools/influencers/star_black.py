"""/for-influencers/ "Next star", the page's last block: the owner's third design (16 December 2026,
star-src/star-black-design.webp, 1991 x 789): a black night with stars, a red nebula low on the left, a galaxy, the
TradeQuo planet on the right (its logo in silver on it, a red gem for the dot), its ring, the ship; on the left the
words and the launch console. Writes, for the page (influencers.css, "Next star"):
  star-band-{1400,2000,2900,4334}.webp  from 641px: the design across the band's whole width (4334 x 2266, the same
                                        proportions and size as before), night above and below it
  star-scene-console-770.webp           the console cut from the band, for the page's button to lie on it exactly
  star-footer-m-{900,1400}.webp         phones: the planet, its ring, the ship and the galaxy
  star-console-680.webp                 phones: the console, faded into the night
What changes from the design:
- the words (the page writes them as live text, exactly where they are here) and the console's "Launch With Us",
  rocket and logo (the page's button writes those) are wiped: a smooth fill through the pixels round each, with the
  design's own stars laid over it;
- the planet's logo: the design drew it in another shape (owner, 16 December 2026: "the logo from the current one, in
  the second design's look"): it is wiped (the planet's own grain over a smooth fill) and the site's mark (favicon.svg)
  is drawn in its place in the design's material: its silver taken off the design's logo (a thin-plate warp of the
  design's faces onto the mark's), a slab with dark side walls to the lower right with a thin red light at their foot,
  its shadow on the planet, its edges lit toward the sun; the dot is the design's red gem with its socket, at the mark's
  size;
- the band: the design at its full width is 1717 px tall of the band's 2266: the night above it (173 px: the design's
  stars, the planet's glow carried up) and below it (376 px: the design's foot sinks into it over its last 90 design px).
    python3 tools/influencers/star_black.py
Needs numpy, Pillow, opencv-python-headless, scipy."""
import math
import os
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.interpolate import RBFInterpolator

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')
D = np.asarray(Image.open(os.path.join(HERE, 'star-src', 'star-black-design.webp')).convert('RGB')).astype(np.float32)
H, W, _ = D.shape                       # 789 x 1991
OW, OH = 4334, 2266                     # the band (as before: 4334 / 2266 = 1.9126)
S = OW / W                              # design px -> band px
DH = round(H * S)                       # 1717
T = 173                                 # night above the design
B = OH - T - DH                         # and below it
rng = np.random.default_rng(16)
yy, xx = np.mgrid[0:H, 0:W]


def harmonic(img, mask, iters=1500):
    """fill mask with the smooth surface through the pixels round it (rows interpolated across, then relaxed)"""
    ys, xs = np.nonzero(mask)
    for y in np.unique(ys):
        row = mask[y]; idx = np.arange(row.size)
        for c in range(3):
            img[y, row, c] = np.interp(idx[row], idx[~row], img[y, ~row, c])
    par = (ys + xs) % 2
    for _ in range(iters):
        for p in (0, 1):
            s = par == p; Y, X = ys[s], xs[s]
            img[Y, X] += 1.9 * ((img[Y - 1, X] + img[Y + 1, X] + img[Y, X - 1] + img[Y, X + 1]) / 4 - img[Y, X])
    return img


def stars_of(img, sigma=3):
    """the bright points of a patch of sky: what stands above its own blur"""
    return np.clip(img - cv2.GaussianBlur(img, (0, 0), sigma), 0, None)


clean = D.copy()

# ---- 1. the words: three lines (measured: the kicker x 213-661 y 132-146, "INVITED." x 214-614 y 179-226,
# "SEE YOU SOON." x 214-921 y 251-301), with room for their soft edges; the sky's stars from just above the words ----
for x0, y0, x1, y1 in ((205, 126, 670, 153), (206, 171, 623, 234), (206, 243, 930, 309)):
    m = np.zeros((H, W), bool); m[y0:y1, x0:x1] = True
    clean = harmonic(clean, m)
    h = y1 - y0; donor = D[40:40 + h, x0:x1]
    clean[y0:y1, x0:x1] += stars_of(donor)

# ---- 2. the console's words, rocket and logo on its red glass (the band of the glass the page writes on) ----
CON = (212.57, 481.29, 571.39, 706.84)  # the console's box: the same object as the earlier designs', matched by its edges
m = np.zeros((H, W), bool); m[605:641, 290:500] = True
clean = harmonic(clean, m, 700)

# ---- 3. the planet's logo, wiped: its faces (traced off the design), their walls and shadow to the lower right, the
# gem and its socket; never the ring in front of the planet ----
OLD_AP_F = [(1560, 289.3), (1656, 289.3), (1646.7, 303.3), (1630, 326.7), (1610, 346.7), (1580, 360), (1546.7, 365)]
OLD_L_F = [(1626.7, 531.7), (1660, 363.3), (1670, 336.7), (1686.7, 315), (1706.7, 301.7), (1733.3, 292.7), (1913.3, 290),
           (1835, 361.7), (1755, 363.3), (1740, 370), (1720, 468.3)]
GEM = (1800, 462, 21)
fm = Image.new('L', (W, H), 0); d = ImageDraw.Draw(fm); d.polygon(OLD_AP_F, fill=255); d.polygon(OLD_L_F, fill=255)
faces = np.asarray(fm) > 0
hole = np.zeros_like(faces)
for k in range(18):
    hole |= np.roll(np.roll(faces, int(round(k * 0.45)), 1), int(round(k * 0.9)), 0)
hole |= np.hypot(xx - GEM[0], yy - GEM[1]) < GEM[2] + 14
hole = cv2.dilate(hole.astype(np.uint8), np.ones((11, 11), np.uint8)) > 0
ring_top = np.interp(np.arange(W), [0, 1700, 1740, 1820, 1860, 1900, 1990], [545, 545, 536, 536, 525, 518, 503])
hole &= yy < (ring_top[None, :] - 3)
low = cv2.inpaint(np.clip(clean, 0, 255).astype(np.uint8), hole.astype(np.uint8) * 255, 12, cv2.INPAINT_TELEA).astype(np.float32)
low = cv2.GaussianBlur(low, (0, 0), 2)
hp = D - cv2.GaussianBlur(D, (0, 0), 3)
ys, xs = np.nonzero(hole)
sx = np.where(xs < 1760, xs - 125, np.minimum(xs + 100, W - 1)); sy = ys.copy()   # the planet's grain from beside the logo
bad = hole[sy, sx] | ((xs + 100 >= W) & (xs >= 1760))
alt = ys + 60; ok = bad & (alt < ring_top[xs] - 3); ok &= ~hole[np.minimum(alt, H - 1), xs]
sx[ok] = xs[ok]; sy[ok] = alt[ok]
bad = hole[sy, sx]; sx[bad] = np.maximum(xs[bad] - 250, 0); sy[bad] = ys[bad]
clean[ys, xs] = low[ys, xs] + 0.7 * hp[sy, sx]

# ---- 4. to the band's scale (Lanczos, a light unsharp mask) ----
up = Image.fromarray(np.clip(clean, 0, 255).astype(np.uint8)).resize((OW, DH), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 55, 2))
img = np.asarray(up).astype(np.float32).copy()

# ---- 5. the site's mark on the planet, in the design's material ----
K = 2.885                                # svg units -> design px: as tall as the design's logo, clear of the ring
OX, OY = 1731 - 100.75 * K, 288 - 58.5 * K
X0, Y0, X1, Y1 = 1480, 230, W, 600       # the window it is drawn in (design px)
ox0, oy0 = round(X0 * S), round(Y0 * S)
ow, oh = OW - ox0, round(Y1 * S) - oy0
toO = lambda p: ((OX + p[0] * K) * S - ox0, (OY + p[1] * K) * S - oy0)


def arc(cx, cy, r, a0, a1, n=24):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def quad(p0, c, p1, n=16):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1]) for t in [i / n for i in range(n + 1)]]


AP = [(48, 58.5), (68.5, 58.5)] + arc(48, 58.5, 20.5, 0, 90)[1:] + [(48, 79)]                           # favicon.svg
L = [(104.5, 58.5), (153.5, 58.5), (133, 79), (110, 79), (110, 120), (89.5, 140.5), (89.5, 77)] + quad((89.5, 77), (93, 61), (104.5, 58.5))[1:-1]
DOT = (141, 130.5, 10.5)


def mask(polys, ss=4):
    m = Image.new('L', (ow * ss, oh * ss), 0); d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon([(x * ss, y * ss) for x, y in (toO(q) for q in p)], fill=255)
    return np.asarray(m.resize((ow, oh), Image.LANCZOS)).astype(np.float32) / 255


F_ap, F_l = mask([AP]), mask([L]); F = np.maximum(F_ap, F_l)
inside = cv2.erode(faces.astype(np.uint8), np.ones((13, 13), np.uint8)) > 0
_, (iy, ix) = ndimage.distance_transform_edt(~inside, return_indices=True)
# corners matched mark -> design (inside the design's faces, off their bevelled edges)
PAIRS_AP = ([(48, 58.5), (68.5, 58.5), (48 + 20.5 * .7071, 58.5 + 20.5 * .7071), (48, 79)],
            [(1564, 296), (1645, 296), (1605, 340), (1554, 357)])
PAIRS_L = ([(104.5, 58.5), (153.5, 58.5), (133, 79), (110, 79), (110, 120), (89.5, 140.5), (89.5, 77), (95.5, 64)],
           [(1740, 297), (1900, 296), (1830, 355), (1745, 358), (1713, 462), (1636, 520), (1668, 363), (1692, 321)])


def material(pairs, part):
    rb = RBFInterpolator(np.array([toO(p) for p in pairs[0]]), np.array(pairs[1], float), kernel='thin_plate_spline', smoothing=1.0)
    ys, xs = np.nonzero(part > 0.001)
    q = rb(np.stack([xs, ys], 1).astype(float))
    qx = np.clip(np.round(q[:, 0]).astype(int), 0, W - 1); qy = np.clip(np.round(q[:, 1]).astype(int), 0, H - 1)
    out = ~inside[qy, qx]                # off the face: mirrored back across its edge
    nx_, ny_ = ix[qy[out], qx[out]].astype(float), iy[qy[out], qx[out]].astype(float)
    q[out, 0] = 2 * nx_ - q[out, 0]; q[out, 1] = 2 * ny_ - q[out, 1]
    mx = np.zeros((oh, ow), np.float32); my = np.zeros((oh, ow), np.float32)
    mx[ys, xs] = q[:, 0]; my[ys, xs] = q[:, 1]
    return cv2.remap(D, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


tex = (material(PAIRS_AP, F_ap) * F_ap[..., None] + material(PAIRS_L, F_l) * F_l[..., None]) / np.maximum(F, 1e-4)[..., None]


def shift(a, dx, dy):
    return cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR)


base = img[oy0:oy0 + oh, ox0:ox0 + ow]
t = 9 * S                                # the slab's depth
v = np.array([0.42, 0.91]); v /= np.linalg.norm(v)
ext = np.zeros_like(F); depth = np.zeros_like(F); n = int(math.ceil(t * 3))
for i in range(1, n + 1):
    s_ = shift(F, v[0] * i / 3, v[1] * i / 3)
    depth = np.where(s_ > ext, i / n, depth); ext = np.maximum(ext, s_)
depth = cv2.GaussianBlur(depth, (0, 0), 1.0)
wall = np.clip(ext - F, 0, 1)
shadow = cv2.GaussianBlur(shift(np.maximum(F, ext), v[0] * t * 1.6, v[1] * t * 1.6), (0, 0), 9 * S)
out = base * (1 - 0.72 * np.clip(shadow, 0, 1)[..., None])
wall_col = np.array([26, 28, 34], np.float32)[None, None, :] * (1.15 - 0.4 * depth[..., None])
foot = cv2.GaussianBlur(np.clip(ext - shift(np.maximum(F, ext), -v[0] * 2.2, -v[1] * 2.2), 0, 1), (0, 0), 1.0)
wall_col = wall_col + np.array([150, 18, 22], np.float32)[None, None, :] * foot[..., None] * 0.75
out = out * (1 - wall[..., None]) + wall_col * wall[..., None]
g = cv2.GaussianBlur(F, (0, 0), 3.2)
gy_, gx_ = np.gradient(g)
mag = np.hypot(gx_, gy_); mag /= mag.max() + 1e-6
rim = cv2.GaussianBlur(mag * (-(gx_ * -0.6 + gy_ * -0.8) / (np.hypot(gx_, gy_) + 1e-6)), (0, 0), 1.2)
face = tex + 42 * np.clip(rim, 0, 1)[..., None] - 22 * np.clip(-rim, 0, 1)[..., None]
out = out * (1 - F[..., None]) + face * F[..., None]
# the dot: the design's gem with its socket, the mark's size
gx0, gy0, gr = GEM; cr = int(gr * 1.75)
f = DOT[2] * K * S / gr
gsz = int(round(2 * cr * f))
gem = cv2.resize(D[gy0 - cr:gy0 + cr, gx0 - cr:gx0 + cr], (gsz, gsz), interpolation=cv2.INTER_CUBIC)
cx, cy = toO(DOT[:2])
gyy, gxx = np.mgrid[0:gsz, 0:gsz]; rr = np.hypot(gxx - gsz / 2 + .5, gyy - gsz / 2 + .5) / f
ga = np.where(rr <= gr + 1, 1.0, np.clip((cr - 1 - rr) / (cr - gr - 3), 0, 1) ** 1.5)
x0g, y0g = int(round(cx - gsz / 2)), int(round(cy - gsz / 2))
sub = out[y0g:y0g + gsz, x0g:x0g + gsz]
sub[:] = gem * ga[..., None] + sub * (1 - ga[..., None])
img[oy0:oy0 + oh, ox0:ox0 + ow] = out

# ---- 6. the band: the night above and below the design ----
sky = np.median(D[20:110, 20:1100].reshape(-1, 3)[D[20:110, 20:1100].reshape(-1, 3).mean(1) < 20], 0)   # (2, 2, 4)
donor = cv2.resize(D[0:115, 0:1195], None, fx=S, fy=S, interpolation=cv2.INTER_LANCZOS4)   # pure sky with its stars
star = stars_of(donor, 3 * S)


def star_field(h, w, seed):
    r = np.random.default_rng(seed); outp = np.zeros((h, w, 3), np.float32)
    th, tw = star.shape[:2]
    for y in range(0, h, th):
        for x in range(0, w, tw):
            sx_, sy_ = r.integers(0, tw // 2), r.integers(0, th // 3)
            patch = np.roll(np.roll(star, -sx_, 1), -sy_, 0)[::(1 if r.random() < .5 else -1)]
            hh, ww = min(th, h - y), min(tw, w - x); outp[y:y + hh, x:x + ww] = patch[:hh, :ww]
    return outp


band = np.empty((OH, OW, 3), np.float32)
band[T:T + DH] = img
# above: the night, the stars, and whatever light the design's top row has over the night (the planet's glow) fading up
top = cv2.GaussianBlur(img[0:6].mean(0, keepdims=True), (0, 0), 6)[0] - sky
dist = np.arange(T, 0, -1)[:, None, None].astype(np.float32)
band[:T] = sky + np.clip(top, 0, None)[None] * np.exp(-dist / 45.0) + star_field(T, OW, 1)
# below: the design's foot sinks into the night (its last 90 design px darken to it: the nebula and the planet's dark
# side fade out, nothing is mirrored or drawn on), then the night and its stars
MW = round(90 * S)
r_ = np.clip(np.arange(MW) / (MW - 1), 0, 1); r_ = (r_ * r_ * (3 - 2 * r_))[:, None, None]
band[T + DH - MW:T + DH] = band[T + DH - MW:T + DH] * (1 - r_) + (sky + star_field(MW, OW, 3) * 0.9) * r_
band[T + DH:] = sky + star_field(B, OW, 2) * 0.9
band += rng.normal(0, 0.8, band.shape[:2])[..., None]    # a little grain: no banding in the night
bimg = Image.fromarray(np.clip(band, 0, 255).astype(np.uint8))
for w in (4334, 2900, 2000, 1400):
    o = bimg if w == OW else bimg.resize((w, round(OH * w / OW)), Image.LANCZOS)
    o.save(os.path.join(OUT, 'star-band-%d.webp' % w), quality=86, method=6)


def fade(im, l, r, t_, b, to=None):
    """edges fading: to transparent (to=None) or into a colour"""
    w, h = im.size
    x = np.linspace(0, 1, w); y = np.linspace(0, 1, h); sm = lambda u: u * u * (3 - 2 * u)
    fx = np.minimum(1, np.minimum(x / l if l else 1, (1 - x) / r if r else 1)).clip(0, 1)
    fy = np.minimum(1, np.minimum(y / t_ if t_ else 1, (1 - y) / b if b else 1)).clip(0, 1)
    al = sm(fx)[None, :] * sm(fy)[:, None]
    if to is None:
        o = im.convert('RGBA'); o.putalpha(Image.fromarray((al * 255).astype(np.uint8))); return o
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    return Image.fromarray(np.clip(a * al[..., None] + np.array(to, np.float32) * (1 - al[..., None]), 0, 255).astype(np.uint8))


# ---- 7. the console, cut from the band where it lies (its night is the band's) ----
cb = (CON[0] * S, T + CON[1] * S, CON[2] * S, T + CON[3] * S)
con = bimg.crop(tuple(round(v_) for v_ in cb)).resize((770, 484), Image.LANCZOS)
fade(con, .06, .06, .05, .05).save(os.path.join(OUT, 'star-scene-console-770.webp'), quality=90, method=6)
NIGHT = tuple(int(round(c)) for c in sky)
# phones: the console on the section's night
fade(con.resize((680, 428), Image.LANCZOS), .10, .10, .12, .14, NIGHT).save(os.path.join(OUT, 'star-console-680.webp'), quality=90, method=6)
# phones: the planet, its ring, the ship and the galaxy, faded into the night on the left, top and bottom
mb = (1700, 40, OW, 2066)
m = bimg.crop(mb)
m = fade(m, .16, 0, .08, .14, NIGHT)
for w in (1400, 900):
    m.resize((w, round(m.height * w / m.width)), Image.LANCZOS).save(os.path.join(OUT, 'star-footer-m-%d.webp' % w), quality=86, method=6)
print('band', bimg.size, 'T', T, 'B', B, 'night', NIGHT, 'phone', m.size)
print('console box cqw: left %.3f top %.3f width %.3f' % (cb[0] / OW * 100, cb[1] / OW * 100, (cb[2] - cb[0]) / OW * 100))

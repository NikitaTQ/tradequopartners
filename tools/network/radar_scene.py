#!/usr/bin/env python3
"""Cut the owner's "partner radar" picture (tools/network/radar-src/design.webp, 1499x1049; two of its cards' words
blanked there, the page sets its own) into the layers the page animates (site/assets/network/radar/):

  base.webp   the picture without the cards, the pins (their lines, dots, rings), the sweep (the red beam and its glow),
              the YOU hub's red light and the words at the foot: the dial face under the pins filled along its rings
              from the face round them; the face under the sweep taken from its mirror image across the dial's
              vertical axis (the dial is symmetric: its rings, ticks, red ticks); the background under the cards from
              the background round them, its dot grid redrawn
  sweep.webp  the sweep as it lies on the dial, seen from above (the dial's plane): the beam and its red glow, as a
              red light over the face (what the picture has over the base); the page lays it back into the picture's
              perspective (matrix3d of H) and turns it
  hub.webp    the YOU hub (with its contact shadow), laid over the sweep; the beam's red light on it taken out

The dial's plane: plane units have the rim's ticks at radius 384 round the hub; H maps plane (u, v) to picture px
(from the four long red ticks). The page gets H, the pins (where they stand on the plane and in the picture), the
cards' boxes and the sweep's place from radar.json.

Needs numpy, Pillow, opencv-python-headless.   python3 tools/network/radar_scene.py
"""
import json, math, os
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'radar-src', 'design.webp')
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'network', 'radar')
os.makedirs(OUT, exist_ok=True)
DBG = os.environ.get('RADAR_DEBUG')

img = cv2.cvtColor(np.array(Image.open(SRC).convert('RGB')), cv2.COLOR_RGB2BGR).astype(np.float32)
IH, IW = img.shape[:2]

# ---- the plane ----------------------------------------------------------------------------------------------------
TICKS_PLANE = np.float32([[0, -384], [384, 0], [0, 384], [-384, 0]])
TICKS_IMG = np.float32([[740.6, 379.5], [1267.1, 599.5], [740.0, 889.1], [199.6, 599.5]])   # the long red ticks
H = cv2.getPerspectiveTransform(TICKS_PLANE, TICKS_IMG)
HI = np.linalg.inv(H)
S, C = 2, 1000                                   # top view: 2 px per plane unit, the hub at (C, C)
NT = 2 * C
M = H @ np.array([[1 / S, 0, -C / S], [0, 1 / S, -C / S], [0, 0, 1]])


def top_of(a, interp=cv2.INTER_CUBIC):
    return cv2.warpPerspective(a, M, (NT, NT), flags=cv2.WARP_INVERSE_MAP | interp, borderMode=cv2.BORDER_REPLICATE)


def pic_of(a, interp=cv2.INTER_CUBIC):
    return cv2.warpPerspective(a, M, (IW, IH), flags=interp, borderMode=cv2.BORDER_REPLICATE)


def to_plane(x, y):
    p = HI @ [x, y, 1]
    return p[0] / p[2], p[1] / p[2]


yy, xx = np.mgrid[0:NT, 0:NT].astype(np.float32)
U, V = (xx - C) / S, (yy - C) / S
RAD = np.hypot(U, V)
ANG = (np.degrees(np.arctan2(U, -V)) + 360) % 360           # clockwise from up

# ---- what is on the picture -----------------------------------------------------------------------------------------
# pins: their dots (picture px), the line's x, the card's box (picture px) and the card's state in the picture
PINS = [
    # key,        dot,            card box (x0, y0, x1, y1),   found in the picture
    ('owners',    (944.0, 424.0), (805, 251, 1143, 341), True),
    ('finance',   (1181.5, 603.2), (1088, 437, 1372, 502), False),
    ('ibs',       (953.5, 760.0), (835, 619, 1137, 684), False),
    ('strategy',  (502.0, 734.0), (352, 607, 641, 672), False),
    ('clients',   (266.0, 576.5), (128, 420, 388, 485), False),
    ('educators', (497.5, 443.0), (354, 286, 642, 351), False),
]
BRACKETS = (795, 240, 1153, 350)                 # the found card's red corners
FOOT = [(30, 985, 372, 1022), (1165, 980, 1480, 1025)]   # "SCANNING FOR PARTNERS", "PARTNERS FOUND 1 / 6"
RIM = 436                                        # just past the rim's outer edge (plane units): the dial's fill stops there

top = top_of(img)
redness_top = top[..., 2] - (top[..., 0] + top[..., 1]) / 2

# holes on the dial (top view)
hole = np.zeros((NT, NT), np.uint8)
for key, (dx, dy), box, found in PINS:
    u, v = to_plane(dx, dy)
    disc = np.zeros((NT, NT), np.uint8)
    cv2.circle(disc, (int(C + u * S), int(C + v * S)), int((62 if found else 50) * S), 255, -1)
    if key == 'educators':
        sel = disc.astype(bool) & (RAD < 362)                         # dark rings, inside the ticks: the whole disc
    elif found:
        sel = disc.astype(bool)
    else:
        sel = disc.astype(bool) & (cv2.GaussianBlur(redness_top, (0, 0), 1.0) > 9)   # its red, the ticks kept
        sel = cv2.dilate(sel.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & disc.astype(bool)
    hole[sel] = 255
# lines, cards and the found card's corners, from the picture into the top view
pic_hole = np.zeros((IH, IW), np.uint8)
for key, (dx, dy), (x0, y0, x1, y1), found in PINS:
    cv2.rectangle(pic_hole, (int(dx) - 4, y1 - 2), (int(dx) + 5, int(dy)), 255, -1)
    cv2.rectangle(pic_hole, (x0 - 16, y0 - 14), (x1 + 16, y1 + 24), 255, -1)
x0, y0, x1, y1 = BRACKETS
cv2.rectangle(pic_hole, (x0 - 14, y0 - 12), (x1 + 14, y1 + 26), 255, -1)
du, dv = to_plane(944, 424)
cv2.rectangle(pic_hole, (944 - 44, 424 - 34), (944 + 44, 424 + 30), 255, -1)    # the found pin's corners
hole = np.maximum(hole, (top_of(pic_hole.astype(np.float32), cv2.INTER_LINEAR) > 127).astype(np.uint8) * 255)
HUBT = np.zeros((IH, IW), np.uint8)
cv2.ellipse(HUBT, (736, 580), (64, 53), 0, 0, 360, 255, -1)      # the black dome
cv2.ellipse(HUBT, (736, 616), (66, 31), 0, 0, 360, 255, -1)      # its silver ring
cv2.rectangle(HUBT, (670, 580), (802, 616), 255, -1)
hub_top = (top_of(HUBT.astype(np.float32), cv2.INTER_LINEAR) > 127)


def polar_fill(top, hole, rmax=RIM):
    """the dial is rings: a point under a hole takes the colour of its ring there, from the ring's seen parts on both
    sides (linear across the gap)"""
    RS, AS = 0.5, 0.25
    NR, NA = int(rmax / RS), int(360 / AS)
    r = (np.arange(NR) * RS)[:, None]; a = np.radians(np.arange(NA) * AS)[None, :]
    mx = (C + r * np.sin(a) * S).astype(np.float32); my = (C - r * np.cos(a) * S).astype(np.float32)
    P = cv2.remap(top, mx, my, cv2.INTER_LINEAR)
    PH = cv2.remap(hole, mx, my, cv2.INTER_NEAREST) > 0
    out = P.copy()
    for i in range(NR):
        bad = PH[i]
        if not bad.any() or bad.all():
            continue
        good = np.where(~bad)[0]
        gx = np.concatenate([good - NA, good, good + NA]); idx = np.where(bad)[0]
        for ch in range(3):
            out[i, idx, ch] = np.interp(idx, gx, np.concatenate([P[i, good, ch]] * 3))
    out = np.concatenate([out, out[:, :1]], axis=1)                  # the angle wraps; the radius does not
    px = (ANG / AS).astype(np.float32); py = np.minimum(RAD / RS, NR - 1).astype(np.float32)
    back = cv2.remap(out, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return back


face = polar_fill(top, ((hole > 0) & ~hub_top).astype(np.uint8))
# under the top clients' card the ticks: from a quarter turn back (195-210 degrees: its red tick at 210 falls
# on the red tick at 300; the ring along it fills by itself badly, the ticks blur into a line). The finance card's
# rim (60-75 degrees) then comes from its mirror image, this.
card_cl = np.zeros((IH, IW), np.uint8)
x0, y0, x1, y1 = PINS[4][2]
cv2.rectangle(card_cl, (x0 - 16, y0 - 14), (x1 + 16, y1 + 24), 255, -1)
card_cl = (top_of(card_cl.astype(np.float32), cv2.INTER_LINEAR) > 127) & (RAD < 402) & (RAD > 356) & (ANG > 262) & (ANG < 318)   # the ticks only
rot = cv2.warpAffine(top, cv2.getRotationMatrix2D((C, C), -90, 1.0), (NT, NT), flags=cv2.INTER_CUBIC)
wcl = cv2.GaussianBlur(cv2.dilate(card_cl.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.5)[..., None]
face = face * (1 - wcl) + rot * wcl
soft = cv2.GaussianBlur((hole > 0).astype(np.float32), (0, 0), 1.2)[..., None] * (RAD < RIM)[..., None]
seen = top * (1 - soft) + face * soft                            # the dial without pins and cards, the sweep still on

# ---- the sweep: where the picture is red over the dial, its base from the mirror image ------------------------------
mirror = cv2.remap(seen, (2 * C - xx).astype(np.float32), yy, cv2.INTER_LINEAR)
red_of = lambda a: a[..., 2] - (a[..., 0] + a[..., 1]) / 2
rdiff = cv2.GaussianBlur(red_of(seen) - red_of(mirror), (0, 0), 4)
# the beam: the angle of the reddest line from r 150 to 350
rs_ = red_of(seen)
best = (0, 0)
for a10 in range(50, 900):
    a = a10 / 10; t = math.radians(a)
    s_ = sum(rs_[int(round(C - r * math.cos(t) * S)), int(round(C + r * math.sin(t) * S))] for r in range(150, 351, 10))
    if s_ > best[0]:
        best = (s_, a)
beam_ang = best[1]
# its sector: from just past the top (the dotted line at 0 degrees stays) round to where the red has faded, ring by
# ring (it reaches further round near the hub); the mirror's share ramps off over the last 14 degrees
ends = []
pa = np.radians(np.arange(0, 180, 1.0))[None, :]; pr = (np.arange(0, RIM, 10) + 5.0)[:, None]
PR = cv2.remap(rdiff, (C + pr * np.sin(pa) * S).astype(np.float32), (C - pr * np.cos(pa) * S).astype(np.float32), cv2.INTER_LINEAR)
for row in PR:
    end = 100.0
    for a in range(int(beam_ang) + 10, 175):
        if np.median(row[a:a + 2]) < 3:
            end = a + 10.0; break
    ends.append(min(max(end, 100.0), 170.0))
ends = np.convolve(np.pad(ends, 2, mode='edge'), np.ones(5) / 5, 'valid')
END = np.interp(RAD, np.arange(0, RIM, 10) + 5, ends)
near_hub = cv2.GaussianBlur(cv2.dilate(hub_top.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 2)
wm = np.clip((END - ANG) / 14, 0, 1) * np.clip((ANG - 0.8) / 1.2, 0, 1) * (RAD < RIM) * (1 - near_hub)   # the hub's edge stays its own
zone = wm > 0
base_top = seen * (1 - wm[..., None]) + mirror * wm[..., None]

# the sweep as a red light over the base: the green drop gives how much of the red (its green is 19) lies over it,
# its red and blue then from the picture. Smoothed (the mirror's rings, ticks and dots do not fall exactly on the
# picture's), except along the beam itself, which stays sharp; on the rim only by the beam's end.
A_G = 19.0
redder = np.clip((cv2.GaussianBlur(red_of(seen) - red_of(base_top), (0, 0), 1.5) - 2) / 8, 0, 1)
al = np.clip((base_top[..., 1] - seen[..., 1]) / np.maximum(base_top[..., 1] - A_G, 1), 0, 1) * zone * redder
a3 = np.maximum(al, 1e-3)
cr = np.clip((seen[..., 2] - (1 - al) * base_top[..., 2]) / a3, 0, 255)
cb = np.clip((seen[..., 0] - (1 - al) * base_top[..., 0]) / a3, 0, 255)
dang = (ANG - beam_ang + 540) % 360 - 180
rim_ok = np.clip((364 - RAD) / 6, 0, 1) + np.clip(1 - (np.abs(dang) - 8) / 8, 0, 1) * (RAD >= 358)   # the ticks and rim: by the beam's end only
al = al * np.clip(rim_ok, 0, 1)
sm = lambda a: cv2.GaussianBlur(a, (0, 0), 10)
al_s = sm(al); cr_s = sm(cr * al) / np.maximum(al_s, 1e-4); cb_s = sm(cb * al) / np.maximum(al_s, 1e-4)
t = math.radians(beam_ang)
d_axis = np.abs(U * math.cos(t) + V * math.sin(t))                  # distance from the beam's line
along = U * math.sin(t) - V * math.cos(t)
bm = np.clip((5 - d_axis) / 3, 0, 1) * (along > 50) * (along < 405)
alf = al_s * (1 - bm) + al * bm
crf = cr_s * (1 - bm) + cr * bm; cbf = cb_s * (1 - bm) + cb * bm
alf = alf * ~hub_top
weak = alf < 0.02
crf[weak] = 231; cbf[weak] = 27
ys, xs = np.nonzero(alf > 0.004)
sx0, sy0, sx1, sy1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3
sweep = np.dstack([crf, np.full_like(crf, A_G), cbf, alf * 255])[sy0:sy1, sx0:sx1]    # RGBA
Image.fromarray(np.clip(sweep, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'sweep.webp'), quality=88, method=6, alpha_quality=90)
zsoft = wm[..., None]

# ---- the base picture ------------------------------------------------------------------------------------------------
dial_pic = pic_of((RAD < RIM).astype(np.float32), cv2.INTER_LINEAR) > .5
change_top = np.clip(soft[..., 0] + zsoft[..., 0], 0, 1) * (RAD < RIM)
w = np.clip(pic_of(change_top, cv2.INTER_LINEAR), 0, 1)[..., None]
base = img * (1 - w) + pic_of(base_top) * w

# the hub: its picture, the beam's red on its right taken out (its silver and black, no red)
hub = img.copy()
hb, hg, hr = hub[..., 0], hub[..., 1], hub[..., 2]
hub[..., 2] = np.minimum(hr, np.maximum(hg, hb) + 6)
hm = cv2.GaussianBlur(cv2.dilate(HUBT, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0) / 255.0
ys, xs = np.where(hm > 0.01); hx0, hy0, hx1, hy1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
Image.fromarray(np.dstack([np.clip(hub[hy0:hy1, hx0:hx1], 0, 255)[..., ::-1], hm[hy0:hy1, hx0:hx1] * 255]).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'hub.webp'), quality=92, method=6)
# under the hub in the base: its own picture without the red (the sweep passes under it)
hm3 = hm[..., None]
base = base * (1 - hm3) + hub * hm3

# the background under the cards and the foot's words: the light round them, its dot grid redrawn
bg_hole = np.zeros((IH, IW), np.uint8)
for key, (dx, dy), (x0, y0, x1, y1), found in PINS:
    cv2.rectangle(bg_hole, (x0 - 16, y0 - 14), (x1 + 16, y1 + 24), 255, -1)
    cv2.rectangle(bg_hole, (int(dx) - 4, y1 - 2), (int(dx) + 5, int(dy)), 255, -1)
x0, y0, x1, y1 = BRACKETS
cv2.rectangle(bg_hole, (x0 - 14, y0 - 12), (x1 + 14, y1 + 26), 255, -1)
for (x0, y0, x1, y1) in FOOT:
    cv2.rectangle(bg_hole, (x0, y0), (x1, y1), 255, -1)
side = dial_pic.astype(np.uint8)                                   # the dial and its side under the rim (it has depth)
for k in range(1, 70, 3):
    side[k:] |= dial_pic[:-k].astype(np.uint8)
bg_only = (bg_hole > 0) & ~(side.astype(bool))
# each hole: a smooth surface (quadratic) fitted to the clean background round it, then the dot grid over it
fill = base.copy()
yy_p, xx_p = np.mgrid[0:IH, 0:IW].astype(np.float32)
keepout = cv2.dilate(side, np.ones((17, 17), np.uint8)).astype(bool) | cv2.dilate(bg_hole, np.ones((7, 7), np.uint8)).astype(bool) | (yy_p < 214)
n, lab = cv2.connectedComponents(bg_only.astype(np.uint8))
for k in range(1, n):
    comp = (lab == k).astype(np.uint8)
    ring = cv2.dilate(comp, np.ones((61, 61), np.uint8)).astype(bool) & ~keepout
    if ring.sum() < 200:
        ring = cv2.dilate(comp, np.ones((121, 121), np.uint8)).astype(bool) & ~keepout
    cx, cy = xx_p[comp > 0].mean(), yy_p[comp > 0].mean()
    X, Y = (xx_p - cx) / 200, (yy_p - cy) / 200
    terms = [np.ones_like(X), X, Y, X * X, X * Y, Y * Y]
    F = np.stack([t[ring] for t in terms], 1)
    sel = comp > 0
    for c in range(3):
        coef = np.linalg.lstsq(F, cv2.GaussianBlur(img[..., c], (0, 0), 3)[ring], rcond=None)[0]
        fill[..., c][sel] = sum(q * t[sel] for q, t in zip(coef, terms))
# the grid: dots every 28.345 x 22.57 px (measured on the clean background); a dot is the mean of clean ones (as a
# difference to the light round it)
GX0, GPX, GY0, GPY = 25.04, 28.345, 14.8, 22.57
loc = cv2.GaussianBlur(img, (0, 0), 4)
tpl = np.zeros((7, 7, 3), np.float32); cnt = 0
for j_ in range(8, 20):
    for i_ in range(0, 12):
        x, y = int(round(GX0 + i_ * GPX)), int(round(GY0 + j_ * GPY))
        if 4 < x < IW - 4 and 4 < y < IH - 4 and not keepout[y - 4:y + 5, x - 4:x + 5].any():
            tpl += img[y - 3:y + 4, x - 3:x + 4] - loc[y - 3:y + 4, x - 3:x + 4]; cnt += 1
tpl /= max(cnt, 1)
for j_ in range(0, int(IH / GPY) + 2):
    for i_ in range(0, int(IW / GPX) + 2):
        x, y = int(round(GX0 + i_ * GPX)), int(round(GY0 + j_ * GPY))
        if 3 <= x < IW - 3 and 3 <= y < IH - 3 and bg_only[y, x]:
            fill[y - 3:y + 4, x - 3:x + 4] += tpl
wb = cv2.GaussianBlur(bg_only.astype(np.float32), (0, 0), 1.5)[..., None]
base = base * (1 - wb) + fill * wb

Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)[..., ::-1]).save(os.path.join(OUT, 'base.webp'), quality=88, method=6)

# ---- what the page needs ---------------------------------------------------------------------------------------------
pins = []
for key, (dx, dy), box, found in PINS:
    u, v = to_plane(dx, dy)
    pins.append({'key': key, 'dot': [dx, dy], 'plane': [round(u, 2), round(v, 2)],
                 'angle': round((math.degrees(math.atan2(u, -v)) + 360) % 360, 2), 'card': list(box), 'found': found})
meta = {
    'size': [IW, IH], 'H': H.tolist(), 'pins': pins, 'brackets': list(BRACKETS),
    'sweep': {'box': [round((sx0 - C) / S, 2), round((sy0 - C) / S, 2), round((sx1 - sx0) / S, 2), round((sy1 - sy0) / S, 2)],
              'angle': beam_ang},
    'hub': [int(hx0), int(hy0), int(hx1 - hx0), int(hy1 - hy0)],
}
json.dump(meta, open(os.path.join(OUT, 'radar.json'), 'w'), indent=1)
if DBG:
    os.makedirs(DBG, exist_ok=True)
    cv2.imwrite(os.path.join(DBG, 'seen.png'), cv2.resize(np.clip(seen, 0, 255).astype(np.uint8), (1000, 1000)))
    cv2.imwrite(os.path.join(DBG, 'base_top.png'), cv2.resize(np.clip(base_top, 0, 255).astype(np.uint8), (1000, 1000)))
    cv2.imwrite(os.path.join(DBG, 'zone.png'), cv2.resize(zone.astype(np.uint8) * 255, (1000, 1000)))
print('ok beam at', beam_ang, 'sweep box', meta['sweep']['box'])

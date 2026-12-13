#!/usr/bin/env python3
"""Cut the owner's Sub-IB Compass picture (tools/network/compass-src/design.webp, 1586x992: the design's 1440x900 at
1.1014x; its heading, line and the card's words are blanked there already, the page sets its own) into the layers the
page animates (site/assets/network/compass/):

  base.webp    the picture without the six blades, the YOU hub, the words, the card and its pin: the dial face under the
               blades is filled from the face around them (see fill_face), the background under the words from the
               background round them
  hub.webp     the YOU hub (with its own shadow), laid over the turning blades
  still.webp   the picture itself without the words, the card and its pin (shown until the layers are in)
  blade-<k>.webp  the blades (1..5; the red one's place shows blade-4, the other metal one, under red.webp), each as
               it stands in the picture, seen from above (the dial's plane) and turned to point up: the page lays them
               back into the picture's perspective (matrix3d of H) and turns them
  red.webp     the red blade, from the same place, laid over whichever blade stands at the slot

The dial's plane: plane units are the design's (the red ticks of the rim at radius 384 round the hub), H maps plane
(u, v) to picture pixels; it comes from the four red ticks. The page gets H (scaled to its 1440x900 stage) from
compass.json.

Needs numpy, Pillow, opencv-python-headless.   python3 tools/network/compass_scene.py
"""
import json, math, os
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'compass-src', 'design.webp')
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'network', 'compass')
os.makedirs(OUT, exist_ok=True)
DBG = os.environ.get('COMPASS_DEBUG')   # a folder for check images, or nothing

img = cv2.cvtColor(np.array(Image.open(SRC).convert('RGB')), cv2.COLOR_RGB2BGR).astype(np.float32)
IH, IW = img.shape[:2]
K = IW / 1440.0                                   # picture px per design px

# ---- the plane -------------------------------------------------------------------------------------------------
TICKS_PLANE = np.float32([[0, -384], [384, 0], [0, 384], [-384, 0]])
TICKS_IMG = np.float32([[792.7, 401.3], [1246.0, 606.0], [791.2, 845.0], [329.1, 606.0]])   # red ticks' centres
H = cv2.getPerspectiveTransform(TICKS_PLANE, TICKS_IMG)
S = 2                                             # top view: 2 px per plane unit, centre at (C, C)
C = 1000
NT = 2 * C
T = np.array([[1 / S, 0, -C / S], [0, 1 / S, -C / S], [0, 0, 1]])
M = H @ T                                         # top-view px -> picture px

def top_of(a, interp=cv2.INTER_CUBIC):
    return cv2.warpPerspective(a, M, (NT, NT), flags=cv2.WARP_INVERSE_MAP | interp, borderMode=cv2.BORDER_REPLICATE)

def pic_of(a, interp=cv2.INTER_CUBIC):
    return cv2.warpPerspective(a, M, (IW, IH), flags=interp, borderMode=cv2.BORDER_REPLICATE)

top = top_of(img)
yy, xx = np.mgrid[0:NT, 0:NT].astype(np.float32)
U, V = (xx - C) / S, (yy - C) / S
RAD = np.hypot(U, V)
ANG = (np.degrees(np.arctan2(U, -V)) + 360) % 360          # clockwise from up

# ---- blades: where they stand ----------------------------------------------------------------------------------
ANGLES = [30, 90, 150, 210, 270, 330]            # k = 0..5, as in the picture (0: the red one, at the slot)
KINDS = ['metal', 'crystal', 'metal', 'crystal', 'metal', 'crystal']

def poly_top(pts, a):
    t = math.radians(a); c, s = math.cos(t), math.sin(t)
    return np.array([[C + (x * c - y * s) * S, C + (x * s + y * c) * S] for x, y in pts], np.int32)

def kite(rt, rw, w, r0, w0):
    return [(0, -rt), (-w, -rw), (-w0, -r0), (w0, -r0), (w, -rw)]

def blade_zone(a):
    """the blade, its facets' glints and its shadow, generously: the area its picture may differ from the bare face"""
    m = np.zeros((NT, NT), np.uint8)
    body = [(0, -412), (-50, -300), (-95, -150), (-32, -40), (32, -40), (95, -150), (50, -300)]
    cv2.fillPoly(m, [poly_top(body, a)], 255)
    cv2.fillPoly(m, [poly_top(kite(416, 330, 40, 300, 30), a)], 255)   # the tip, its glint and the ticks' gap round it
    return m

ZONES = [blade_zone(a) for a in ANGLES]
BLADES = np.max(ZONES, axis=0)

# the hub, in the picture: a black dome on a short silver drum, two ellipses and the band between (picture px)
HUB_PIC = np.zeros((IH, IW), np.uint8)
cv2.ellipse(HUB_PIC, (790, 580), (75, 44), 0, 0, 360, 255, -1)
cv2.ellipse(HUB_PIC, (790, 600), (75, 39), 0, 0, 360, 255, -1)
cv2.rectangle(HUB_PIC, (715, 580), (865, 600), 255, -1)
HUB = (top_of(HUB_PIC.astype(np.float32), cv2.INTER_LINEAR) > 127).astype(np.uint8) * 255
HUB = cv2.dilate(HUB, np.ones((7, 7), np.uint8))                          # its edge and contact shadow, for the fill
HOLE = np.maximum(BLADES, HUB)

# ---- the face under them -----------------------------------------------------------------------------------------
def fill_face(top, hole):
    """Polar fill: the dial is made of rings (brushed face, the dotted ring, the inner rims, the ticks), so a point under
    a blade takes the colour of its ring there, from the ring's visible parts on both sides (linear across the gap). The
    ticks' band copies the ticks from 90 degrees round (the ring has four red ticks, at 0, 90, 180, 270)."""
    RS, AS = 0.5, 0.25                                       # polar steps: plane units, degrees
    NR, NA = int(420 / RS), int(360 / AS)
    r = (np.arange(NR) * RS)[:, None]; a = np.radians(np.arange(NA) * AS)[None, :]
    mx = (C + r * np.sin(a) * S).astype(np.float32); my = (C - r * np.cos(a) * S).astype(np.float32)
    P = cv2.remap(top, mx, my, cv2.INTER_LINEAR)
    PH = cv2.remap(hole, mx, my, cv2.INTER_NEAREST) > 0
    out = P.copy()
    q = NA // 4
    for i in range(NR):
        rr = i * RS
        bad = PH[i]
        if not bad.any():
            continue
        if bad.all():
            continue
        if 360 <= rr <= 400:                                 # the ticks: from a quarter round, where seen
            for sh in (q, -q, 2 * q):
                src = np.roll(np.arange(NA), -sh)
                take = bad & ~PH[i][src]
                out[i][take] = P[i][src][take]
                bad = bad & ~take
                if not bad.any():
                    break
            if not bad.any():
                continue
        good = np.where(~PH[i])[0]
        gx = np.concatenate([good - NA, good, good + NA]); idx = np.where(bad)[0]
        for ch in range(3):
            gv = np.concatenate([P[i, good, ch]] * 3)
            out[i, idx, ch] = np.interp(idx, gx, gv)
    # rows mostly hidden (towards the hub, between the blades' broad bases): the lit pattern of the first row seen well
    # enough (the face's light runs round it, in sectors), brought to the brightness of what little is seen of the row
    frac = (~PH).mean(axis=1)
    ref = int(np.argmax((frac >= 0.4) & (np.arange(NR) * RS > 60)))
    for i in range(ref - 1, -1, -1):
        seen = ~PH[i] & ~PH[ref]
        if seen.sum() > 20:
            ratio = np.median(P[i][seen], axis=0) / np.maximum(np.median(out[ref][seen], axis=0), 1)
        else:
            ratio = np.ones(3, np.float32)
        row = np.clip(out[ref] * ratio, 0, 255)
        bad = PH[i]
        out[i][bad] = row[bad]
    # back to the top view
    ang = np.radians(ANG); rad = RAD
    px = (ANG / AS).astype(np.float32); py = (rad / RS).astype(np.float32)
    back = cv2.remap(out, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    return back

face = fill_face(top, HOLE)
soft = cv2.GaussianBlur((HOLE > 0).astype(np.float32), (0, 0), 1.5)[..., None]
top_clean = top * (1 - soft) + face * soft

# ---- the base: the picture with the face where blades and hub were ------------------------------------------------
hole_pic = pic_of(HOLE.astype(np.float32), cv2.INTER_LINEAR)
face_pic = pic_of(face)
inside = pic_of((RAD < 405).astype(np.float32), cv2.INTER_LINEAR)            # only within the dial
w = np.clip(cv2.GaussianBlur(hole_pic / 255.0, (0, 0), 1.2), 0, 1) * np.clip(inside, 0, 1)
base = img * (1 - w[..., None]) + face_pic * w[..., None]

# the words, the card and its pin: the background round them (it is a smooth light gradient)
words = np.zeros((IH, IW), np.uint8)
cv2.rectangle(words, (380, 40), (1210, 245), 255, -1)                         # heading + line under it
cv2.rectangle(words, (840, 258), (1268, 368), 255, -1)                        # the card
cv2.rectangle(words, (1006, 352), (1024, 432), 255, -1)                       # the pin and its dot
b8 = np.clip(base, 0, 255).astype(np.uint8)
b8 = cv2.inpaint(b8, words, 9, cv2.INPAINT_TELEA)
base = b8.astype(np.float32)
# the still picture (shown until the layers are in): the picture itself, without its words, card and pin
still = cv2.inpaint(np.clip(img, 0, 255).astype(np.uint8), words, 9, cv2.INPAINT_TELEA)
Image.fromarray(still[..., ::-1]).save(os.path.join(OUT, 'still.webp'), quality=88, method=6)
# the pin's dot sits on the rim's edge: the rim there from the rim a little round (the ring is even)

# ---- the blades: what differs from the bare face, as a picture with its own transparency --------------------------
def matte(seen, bare, zone):
    """alpha from how far the picture is from the bare face (a crystal shows the face through it: it comes out partly
    see-through), colour taken back from the face's share"""
    d = np.abs(cv2.GaussianBlur(seen, (0, 0), .7) - cv2.GaussianBlur(bare, (0, 0), .7)).max(axis=2)
    al = np.clip((d - 5.0) / 22.0, 0, 1)
    al = cv2.GaussianBlur(al, (0, 0), .6) * (zone / 255.0)
    a3 = np.maximum(al[..., None], 1e-3)
    col = np.clip((seen - bare * (1 - a3)) / a3, 0, 255)
    return col, al

SPR_W, SPR_R0, SPR_R1 = 120, 18, 410             # a sprite: x -120..120, radius 18..410 (plane units)
meta = {'S': S, 'w': SPR_W, 'r0': SPR_R0, 'r1': SPR_R1, 'blades': []}

def upright(a, arr, interp=cv2.INTER_CUBIC):
    """the top view turned so the blade at angle a points up, cropped to the sprite's box"""
    Mr = cv2.getRotationMatrix2D((C, C), a, 1.0)
    r = cv2.warpAffine(arr, Mr, (NT, NT), flags=interp, borderMode=cv2.BORDER_CONSTANT)
    return r[C - SPR_R1 * S:C - SPR_R0 * S, C - SPR_W * S:C + SPR_W * S]

hub_top = (HUB > 0)
d_ang = (ANG[..., None] - np.array(ANGLES)[None, None, :] + 540) % 360 - 180
SECTOR = np.argmin(np.abs(d_ang), axis=2)                                  # which blade's 60-degree sector a point is in
cut = {}
for k, a in enumerate(ANGLES):
    zone = ZONES[k].astype(np.float32) * (SECTOR == k) * (RAD <= 383) * (~hub_top)   # its sector, inside the ticks, not the hub
    col, al = matte(top, face, zone)
    dd = np.abs(cv2.GaussianBlur(top, (0, 0), 1.2) - cv2.GaussianBlur(face, (0, 0), 1.2)).max(axis=2) * (zone > 0)
    cut[k] = (upright(a, col), upright(a, al), upright(a, hub_top.astype(np.float32), cv2.INTER_LINEAR), upright(a, dd, cv2.INTER_LINEAR))

def recolour_red(c):
    """a silver blade's shading in the red blade's reds (its own: dark #93000A, body #EE1820, glints #FFB3B6)"""
    y = c.mean(axis=2, keepdims=True) / 255.0
    lo, mid, hi = np.array([20, 0, 147.0]), np.array([32, 24, 238.0]), np.array([182, 179, 255.0])   # BGR
    return np.where(y < .55, lo + (mid - lo) * (y / .55), mid + (hi - mid) * ((y - .55) / .45))

# what the hub hides of a blade (its inner part, more for the blades behind it) is taken from a blade of its kind that
# stands in front of the hub (its inner part seen): metal from k=2 (150 deg), crystal from k=3 (210 deg); the red one's
# from k=2 in the red blade's reds. Each blade's own picture wherever it is seen.
DONOR = {'metal': 2, 'crystal': 3}
sprites = {}
SY, SX = np.mgrid[0:(SPR_R1 - SPR_R0) * S, 0:2 * SPR_W * S]
SR = SPR_R1 - SY / S                                                       # radius of a sprite pixel
SXL = SX / S - SPR_W                                                       # across the blade
TIP = (SR <= 362) | (np.abs(SXL) < np.clip((386 - SR) * 0.55, 0, 99))      # past the ticks' inner edge only the tip itself
KITE = np.abs(SXL) <= np.interp(SR, [18, 40, 150, 300, 390], [12, 24, 100, 58, 0])   # no wider than a blade, its base narrow
TIP = TIP & KITE

def outline(dd, al):
    """the blade's own outline: the convex hull of what clearly is blade (far from the bare face: its facets, edges,
    stripes), widened 3 units. A blade is a convex kite; its soft shadow and the face's own light round it stay out."""
    core = ((dd > 34) & (al > .5) & TIP).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core, 8)
    keep = np.zeros_like(core)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 400:
            keep[lab == i] = 1
    pts = cv2.findNonZero(keep)
    m = np.zeros_like(core)
    if pts is not None:
        cv2.fillPoly(m, [cv2.convexHull(pts)], 1)
    m = cv2.dilate(m, np.ones((7, 7), np.uint8))
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2) * TIP

for k, a in enumerate(ANGLES):
    c, al, hid, dd = cut[k]
    dc, dal, _, ddd = cut[DONOR[KINDS[k]]]
    if k == 0:
        dc = recolour_red(dc)
    w = np.clip(cv2.GaussianBlur(hid, (0, 0), 3) * 1.6, 0, 1)[..., None]
    c2 = c * (1 - w) + dc * w
    a2 = al * (1 - w[..., 0]) + dal * w[..., 0]
    d2 = dd * (1 - w[..., 0]) + ddd * w[..., 0]
    sprites[k] = (c2, a2 * outline(d2, a2))

def save_sprite(name, c, al):
    rgba = np.dstack([np.clip(c, 0, 255)[..., ::-1], np.clip(al, 0, 1) * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, name + '.webp'), quality=90, method=6)

save_sprite('red', *sprites[0])
# k=0 is red in the picture: the page shows blade-4 (the other metal one) under the red there
for k in range(1, 6):
    save_sprite('blade-%d' % k, *sprites[k])
for k, a in enumerate(ANGLES):
    meta['blades'].append({'k': k, 'angle': a, 'kind': KINDS[k], 'file': 'blade-%d.webp' % (4 if k == 0 else k)})
meta['red'] = 'red.webp'

# ---- the hub, over the blades ---------------------------------------------------------------------------------------
hm = cv2.GaussianBlur(cv2.dilate(HUB_PIC, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0) / 255.0
ys, xs = np.where(hm > 0.01); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
hub_rgba = np.dstack([img[y0:y1, x0:x1][..., ::-1], hm[y0:y1, x0:x1] * 255]).astype(np.uint8)
Image.fromarray(hub_rgba, 'RGBA').save(os.path.join(OUT, 'hub.webp'), quality=92, method=6)
hub_box = [x0 / K, y0 / K, (x1 - x0) / K, (y1 - y0) / K]                   # design px

json.dump({'H': (np.diag([1 / K, 1 / K, 1]) @ H).tolist(), 'sprite': meta, 'hub': hub_box}, open(os.path.join(OUT, 'compass.json'), 'w'), indent=1)

Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)[..., ::-1]).save(os.path.join(OUT, 'base.webp'), quality=90, method=6)
if DBG:
    os.makedirs(DBG, exist_ok=True)
    cv2.imwrite(os.path.join(DBG, 'top_clean.png'), cv2.resize(np.clip(top_clean, 0, 255).astype(np.uint8), (1000, 1000)))
    cv2.imwrite(os.path.join(DBG, 'base.png'), np.clip(base, 0, 255).astype(np.uint8))
print('ok', OUT)

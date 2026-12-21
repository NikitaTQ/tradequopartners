"""White Label first screen: the glass tag hung on the card (owner, 21 Dec 2026: "tie the card and the tag with the link").
The tag's loop is on its right; to hang from the card's right edge it has to be on the left, so the glass and the loop are
mirrored while the lettering is not: the words and the logo are lifted off the face (the face filled in under them),
the glass mirrored, and the words put back on it turned to the mirrored tilt (+27.8 degrees: the face rose 13.9 degrees
to the right, now it falls 13.9). Input: tag-check.png (tag.py's red tag, 900 px). Writes tag-hang-check.png; the hero's
picture (with the hook into the card's rim) is made from it by hook.py."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
im = np.asarray(Image.open(os.path.join(HERE, 'tag-check.png')).convert('RGBA')).astype(np.float64)
H, W = im.shape[:2]
rgb, a = im[..., :3], im[..., 3]
# the lettering's band on the face (900 px): left of the hole, right of the slot
poly = np.array([(135, 395), (560, 280), (600, 292), (626, 382), (702, 403), (706, 472), (196, 578), (160, 500)], np.int32)
band = np.zeros((H, W), np.uint8); cv2.fillPoly(band, [poly], 1)
L = rgb.mean(2); sat = rgb.max(2) - rgb.min(2)
ink0 = band.astype(bool) & ((L < 200) | (sat > 40))
ink_mask = cv2.dilate(ink0.astype(np.uint8), np.ones((7, 7), np.uint8))
# the face without the lettering: filled in from around (colour and opacity)
face_rgb = cv2.inpaint(np.clip(rgb, 0, 255).astype(np.uint8), ink_mask, 9, cv2.INPAINT_TELEA).astype(np.float64)
face_a = cv2.inpaint(np.clip(a, 0, 255).astype(np.uint8), ink_mask, 9, cv2.INPAINT_TELEA).astype(np.float64)
# the lettering as a layer of its own: how much each pixel differs from the face under it
fL = face_rgb.mean(2)
k = np.clip(np.maximum.reduce([(fL - L - 6) / 70.0, (sat - face_rgb.max(2) + face_rgb.min(2) - 16) / 60.0]), 0, 1) * band
txt = np.dstack([rgb, k * 255])
# the glass mirrored, the words turned and set at the mirrored place
face = np.dstack([face_rgb, face_a])[:, ::-1]
ys, xs = np.nonzero(k > 0.2); c0 = (xs.mean(), ys.mean()); c1 = (W - 1 - c0[0], c0[1])
# 93% and 6 px left: at full size "Enter" ran into the slots, which are now on the right
M = cv2.getRotationMatrix2D(c0, -27.8, 0.93); M[0, 2] += c1[0] - c0[0] - 6; M[1, 2] += c1[1] - c0[1]
pm = np.dstack([txt[..., :3] * k[..., None], k])   # premultiplied, so the edges do not pick up stray colour
pm = cv2.warpAffine(pm, M, (W, H), flags=cv2.INTER_CUBIC, borderValue=0)
ka = np.clip(pm[..., 3], 0, 1); trgb = pm[..., :3] / np.maximum(ka, 1e-4)[..., None]
T = Image.fromarray(np.clip(np.dstack([trgb, ka * 255]), 0, 255).astype(np.uint8), 'RGBA')
out = Image.fromarray(np.clip(face, 0, 255).astype(np.uint8), 'RGBA')
out.alpha_composite(T)
# the loop through the card's hole: its leftmost point (40, 190) sits in the hole; below that and left of the frame's outer
# edge (x 79 here) it runs behind the frame, so it is taken out, and it darkens as it goes in
o = np.asarray(out).astype(np.float64)
yy, xx = np.mgrid[0:H, 0:W]
left = xx < 79
o[..., 3] *= 1 - (left & (yy > 184))   # ends in the hole's upper part: its lower part shows below it
shade = np.where(left, np.clip((yy - 166) / 18, 0, 1), 0) * .55
o[..., :3] *= (1 - shade)[..., None]
out = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), 'RGBA')
out.save(os.path.join(HERE, 'tag-hang-check.png'))
out.resize((640, 640), Image.LANCZOS).save(os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel', 'tag-hang.webp'), quality=88, method=6)
print('lettering centre', [round(v) for v in c0], '->', [round(v) for v in c1])

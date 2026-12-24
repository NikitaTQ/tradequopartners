"""Pictures for three "Become a partner" buttons from the owner's designs (24 Dec 2026), the words are live text on the page.
- stars-design.png: three red stars (home, under the reviews). stars-2x.raw = the stars cropped (28, 50, 162, 124) and
  upscaled 2x by the super-resolution model (scratchpad sr.js). White is taken out (alpha from how far a pixel is from
  white, its colour un-mixed from white) -> site/assets/ctas/stars.webp
- radar-design.png: a dark glass pill with a radar dial (Partner Network, under the radar). The pill is cut off the white
  and its words are erased (rows filled from the face left of them); the dial is drawn over by the page (a turning
  sweep) -> radar-pill.webp (and -1x)
Run from the repo root."""
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'ctas')
os.makedirs(OUT, exist_ok=True)


def unwhite(rgb):
    a = (255.0 - rgb.min(2)) / 255.0
    a = np.clip((a - .02) / .98, 0, 1)
    c = np.where(a[..., None] > 0, (rgb - (1 - a[..., None]) * 255.0) / np.maximum(a[..., None], 1e-3), 0)
    return np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)


# the stars
raw = np.frombuffer(open(os.path.join(HERE, 'stars-2x.raw'), 'rb').read(), np.uint8).reshape(148, 268, 3).astype(np.float64)
sa = unwhite(raw); sa[:3, :, 3] = 0; sa[-3:, :, 3] = 0; sa[:, :3, 3] = 0; sa[:, -3:, 3] = 0   # the model's edge rows are off
sa[..., 3] = np.where(sa[..., 3] < 8, 0, sa[..., 3])
st = Image.fromarray(sa, 'RGBA')
st = st.crop(st.getbbox())
st.save(os.path.join(OUT, 'stars.webp'), quality=92, alpha_quality=100, method=6)
print('stars', st.size)

# the radar pill, words erased
im = np.asarray(Image.open(os.path.join(HERE, 'radar-design.png')).convert('RGB')).astype(np.float64)
# the words: their pixels (bright on the dark face), a little wider, each run in a row filled from the face on its two ends
txt = np.zeros(im.shape[:2], bool)
txt[80:180, 196:642] = im[80:180, 196:642].mean(2) > 105
from PIL import ImageFilter
txt = np.asarray(Image.fromarray((txt * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
txt[:, 644:] = False
for y in range(70, 186):
    xs = np.nonzero(txt[y])[0]
    if not len(xs): continue
    runs, s0, p0 = [], xs[0], xs[0]
    for x in xs[1:]:
        if x != p0 + 1: runs.append((s0, p0)); s0 = x
        p0 = x
    runs.append((s0, p0))
    for a0, b0 in runs:
        l, r = im[y, a0 - 1], im[y, min(b0 + 1, im.shape[1] - 1)]
        t = np.linspace(0, 1, b0 - a0 + 3)[1:-1, None]
        im[y, a0:b0 + 1] = l * (1 - t) + r * t
pill = Image.fromarray(unwhite(im), 'RGBA').crop((2, 44, 684, 237))
pill = pill.crop(pill.getbbox())
pill.save(os.path.join(OUT, 'radar-pill.webp'), quality=90, alpha_quality=100, method=6)
pill.resize((pill.width // 2, round(pill.height / 2)), Image.LANCZOS).save(os.path.join(OUT, 'radar-pill-1x.webp'), quality=90, method=6)
print('pill', pill.size, 'bbox in design from (2, 44)')
bg = Image.new('RGBA', pill.size, (233, 234, 236, 255)); bg.alpha_composite(pill); bg.convert('RGB').save(os.path.join(HERE, 'radar-check.png'))
bg = Image.new('RGBA', st.size, (255, 255, 255, 255)); bg.alpha_composite(st); bg.convert('RGB').resize((st.width * 2, st.height * 2)).save(os.path.join(HERE, 'stars-check.png'))

"""White Label glass buttons (owner's designs, 22 Dec 2026; the page is English only, so the words stay in the pictures):
- stack-design.webp (on transparency): "Build your stack / toolkit included · add the rest" for the add-ons block, cropped
  and halved -> site/assets/whitelabel/btn-stack.webp
- discuss-design.webp (two pills on black): "Discuss Lite" (light glass) and "Discuss Pro" (dark glass, a glass stack and a
  line under the words, their teal made the site's red like the page's other designs). Each pill is cut off the black:
  inside its outline it is kept solid; on the light one the black seen through the glass rim becomes a light grey, as
  it would over the white column it sits on; the outline's last pixels fade by their brightness.
  -> btn-lite.webp, btn-pro.webp (halved) and -1x.webp (a quarter, for ordinary screens). Their words are erased (filled
  row by row from the face on either side) and set as live text on the page: a baked 18 px word looked pixelated."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')

def save(img, name):
    half = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    half.save(os.path.join(OUT, name), quality=90, method=6)
    print(name, half.size, os.path.getsize(os.path.join(OUT, name)))
    return half

st = Image.open(os.path.join(HERE, 'stack-design.webp')).convert('RGBA').crop((24, 108, 1978, 606))
# 23 Dec 2026: both lines of words erased (filled row by row from the face either side); "Build your stack" is live text
sa = np.asarray(st).astype(np.float64)
t = np.linspace(0, 1, 1480 - 400)[:, None]
for y in range(96, 306):
    l, r = sa[y, 396:400].mean(0), sa[y, 1480:1484].mean(0)
    sa[y, 400:1480] = l * (1 - t) + r * t
st = Image.fromarray(np.clip(sa, 0, 255).astype(np.uint8), 'RGBA')
save(st, 'btn-stack.webp')
q = st.resize((st.width // 4, round(st.height / 4)), Image.LANCZOS); q.save(os.path.join(OUT, 'btn-stack-1x.webp'), quality=90, method=6)

rgb = np.asarray(Image.open(os.path.join(HERE, 'discuss-design.webp')).convert('RGB'))
hsv = cv2.cvtColor(np.ascontiguousarray(rgb), cv2.COLOR_RGB2HSV_FULL).astype(np.float64)
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
w = np.clip((s - 25) / 30.0, 0, 1) * ((h > 95) & (h < 150))
hsv[..., 0] = np.where(w > 0, 254.0, h)
hsv[..., 2] = np.where(w > 0, np.minimum(255, v * 1.05), v)
hsv[..., 1] = np.where(w > 0, np.minimum(255, s * 1.25), s)   # the line under "Pro" a deeper red, not pink
red = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float64)
rgb = rgb * (1 - w[..., None]) + red * w[..., None]
L = rgb.mean(2)
H, W = L.shape
yy, xx = np.mgrid[0:H, 0:W]

def cut(x0, x1, light, keep, erase=None):
    """the pill in x0..x1: its outline filled row by row; keep: boxes (the words, the mark) left as they are"""
    sil = np.zeros((H, W), np.uint8)
    for y in range(180, 495):
        xs = np.nonzero(L[y, x0:x1] > 30)[0]
        if len(xs): sil[y, x0 + xs[0]:x0 + xs[-1] + 1] = 1
    core = cv2.erode(sil, np.ones((7, 7), np.uint8)).astype(np.float64)
    a = np.maximum(core, sil * np.clip(L / 70.0, 0, 1))
    out = rgb.copy()
    if light:
        m = np.clip((130 - L) / 130.0, 0, 1) * core
        for bx0, by0, bx1, by1 in keep: m[by0:by1, bx0:bx1] = 0
        out = out * (1 - m[..., None]) + np.array([214.0, 215, 219]) * m[..., None]
    if erase:
        bx0, by0, bx1, by1 = erase
        t = np.linspace(0, 1, bx1 - bx0)[:, None]
        for y in range(by0, by1):
            l, r = out[y, bx0 - 3:bx0].mean(0), out[y, bx1:bx1 + 3].mean(0)
            out[y, bx0:bx1] = l * (1 - t) + r * t
    img = np.dstack([np.clip(out, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(img, 'RGBA').crop((x0 + 2, 186, x1 - 2, 487))

full_lite = cut(11, 991, True, [(300, 285, 900, 392), (120, 288, 272, 385)], (315, 292, 885, 382))
full_pro = cut(1009, 1990, False, [], (1368, 292, 1896, 378))
lite = save(full_lite, 'btn-lite.webp'); pro = save(full_pro, 'btn-pro.webp')
for im, n in ((full_lite, 'btn-lite-1x.webp'), (full_pro, 'btn-pro-1x.webp')):
    q = im.resize((im.width // 4, round(im.height / 4)), Image.LANCZOS); q.save(os.path.join(OUT, n), quality=90, method=6); print(n, q.size)
# checks: each on the colour it sits on
for im, bg, n in ((lite, (255, 255, 255, 255), 'lite'), (pro, (16, 16, 18, 255), 'pro')):
    b = Image.new('RGBA', im.size, bg); b.alpha_composite(im); b.convert('RGB').save(os.path.join(HERE, 'btn-%s-check.png' % n))

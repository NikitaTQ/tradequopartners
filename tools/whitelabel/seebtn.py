"""White Label first screen: "See what you can launch" (owner's design, 23 Dec 2026, see-design.webp, a light glass pill
with red glints on its rim and a red ball with a down arrow, on black). Cut off the black like buttons.py's light pill:
solid inside its outline, the black seen through the rim turned a light grey (it sits on the white first screen), the
red glints, the ball and the words left as they are; the outline's last pixels fade by their brightness. The page is
English only, so the words stay in the picture. -> site/assets/whitelabel/btn-see.webp (halved)"""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
rgb = np.asarray(Image.open(os.path.join(HERE, 'see-design.webp')).convert('RGB')).astype(np.float64)
L = rgb.mean(2)
H, W = L.shape
X0, X1, Y0, Y1 = 40, 1956, 160, 508            # round the pill (its bright box: x 48..1947, y 169..499)
sil = np.zeros((H, W), np.uint8)
for y in range(Y0, Y1):
    xs = np.nonzero(L[y, X0:X1] > 30)[0]
    if len(xs): sil[y, X0 + xs[0]:X0 + xs[-1] + 1] = 1
core = cv2.erode(sil, np.ones((7, 7), np.uint8)).astype(np.float64)
a = np.maximum(core, sil * np.clip(L / 70.0, 0, 1))
red = (rgb[..., 0] - rgb[..., 1]) > 50
m = np.clip((130 - L) / 130.0, 0, 1) * core * ~red
for bx0, by0, bx1, by1 in ((190, 270, 1590, 420), (1650, 245, 1905, 490)):   # the words, the ball
    m[by0:by1, bx0:bx1] = 0
out = rgb * (1 - m[..., None]) + np.array([214.0, 215, 219]) * m[..., None]
img = Image.fromarray(np.dstack([np.clip(out, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8), 'RGBA').crop((X0, Y0, X1, Y1))
half = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
half.save(os.path.join(OUT, 'btn-see.webp'), quality=90, method=6)
b = Image.new('RGBA', half.size, (254, 254, 254, 255)); b.alpha_composite(half); b.convert('RGB').save(os.path.join(HERE, 'btn-see-check.png'))
print('btn-see.webp', half.size, os.path.getsize(os.path.join(OUT, 'btn-see.webp')))

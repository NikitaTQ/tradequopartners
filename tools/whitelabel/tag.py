"""White Label first screen's glass tag (owner, 21 Dec 2026, tag-design.webp, 1254 x 1254 on transparency): its teal turned
to the site's red (the glass loop and "your business."), the EnterTrade logo left as it is (x 812..972, y 572..658).
Writes site/assets/whitelabel/tag.webp (900 px, the tag at about 2x where it stands on the page)."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
im = np.asarray(Image.open(os.path.join(HERE, 'tag-design.webp')).convert('RGBA'))
rgb, a = im[..., :3], im[..., 3]
hsv = cv2.cvtColor(np.ascontiguousarray(rgb), cv2.COLOR_RGB2HSV_FULL).astype(np.float64)
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
teal = (h > 95) & (h < 150) & (s > 18)
H, W = a.shape
yy, xx = np.mgrid[0:H, 0:W]
logo = (xx > 812) & (xx < 972) & (yy > 572) & (yy < 658)
ring = (xx > 840) & (yy < 530)
w = np.clip((s - 18) / 30.0, 0, 1) * teal * ~logo
hsv[..., 0] = np.where(w > 0, 254.0, h)
# the words a touch brighter, like the site's red; the glass loop keeps its own light
hsv[..., 2] = np.where((w > 0) & ~ring, np.minimum(255, v * 1.42), v)
hsv[..., 1] = np.where(w > 0, np.minimum(255, s * 1.05), s)
red = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float64)
out = rgb * (1 - w[..., None]) + red * w[..., None]
img = Image.fromarray(np.dstack([np.clip(out, 0, 255).astype(np.uint8), a]), 'RGBA').resize((900, 900), Image.LANCZOS)
img.save(os.path.join(OUT, 'tag.webp'), quality=88, method=6)
img.save(os.path.join(HERE, 'tag-check.png'))
print('tag.webp', os.path.getsize(os.path.join(OUT, 'tag.webp')))

"""White Label demo buttons (owner's designs, 22 Dec 2026; their teal made the site's red, as with the page's other designs;
the page is English only, so the words stay in the pictures):
  demo-cap-design.webp  "Request a demo" (a glass mortarboard)   -> btn-demo-cap.webp   the launch block's Academy and Communities
  demo-hero-design.webp "Request a demo" (a glass tag, a pointer) -> btn-demo-hero.webp  the first screen
  plan-design.webp      "Plan my launch" (a chrome rocket)        -> btn-plan.webp       From first call to launch
  demo-30-design.webp   "Request my demo · 30 min" (a calendar)   -> btn-demo-30.webp    Book a 30-minute demo
Each is cropped to what it shows and halved."""
import os, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'whitelabel')
JOBS = (('demo-cap', 'btn-demo-cap'), ('demo-hero', 'btn-demo-hero'), ('plan', 'btn-plan'), ('demo-30', 'btn-demo-30'))
for src, dst in JOBS:
    im = np.asarray(Image.open(os.path.join(HERE, src + '-design.webp')).convert('RGBA'))
    rgb, a = np.ascontiguousarray(im[..., :3]), im[..., 3]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float64)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # teal only: the dark pills' slate body (hue ~146, value under 50) stays neutral
    w = np.clip((s - 25) / 30.0, 0, 1) * np.clip((v - 50) / 30.0, 0, 1) * ((h > 95) & (h < 140))
    hsv[..., 0] = np.where(w > 0, 254.0, h)
    hsv[..., 2] = np.where(w > 0, np.minimum(255, v * 1.3), v)     # teal reads lighter than red at the same value: lift it to the site's red
    red = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float64)
    out = rgb * (1 - w[..., None]) + red * w[..., None]
    img = Image.fromarray(np.dstack([np.clip(out, 0, 255), a]).astype(np.uint8), 'RGBA')
    x0, y0, x1, y1 = Image.fromarray(((a > 8) * 255).astype(np.uint8)).getbbox()   # the faint haze round the edges left out
    img = img.crop((max(0, x0 - 4), max(0, y0 - 4), min(img.width, x1 + 4), min(img.height, y1 + 4)))
    half = img.resize((img.width // 2, img.height // 2), Image.LANCZOS)
    half.save(os.path.join(OUT, dst + '.webp'), quality=90, method=6)
    b = Image.new('RGBA', half.size, (240, 240, 242, 255)); b.alpha_composite(half); b.convert('RGB').save(os.path.join(HERE, dst + '-check.png'))
    print(dst, half.size, os.path.getsize(os.path.join(OUT, dst + '.webp')))

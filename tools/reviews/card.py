"""The home page's reviews ("Rated where clients talk"): the cards' glass from the owner's design (second version,
16 December 2026, cards-design.webp, 2000 x 667: five frosted-glass cards, a bright bevelled rim, reeded glass whose
vertical ribs grow toward the right edge, a soft shadow under each, on white). The page writes the cards' contents
(logos, stars, quotes, bylines: live text); this cuts the second card's glass (the one with the most empty face) out of
the design for the page to draw every card with it (a 9-slice border-image, site.css "reviews"):
  - the card (design px 444-785 x 107-531, corner radius 20) with the room round it for its glow and its shadow
    (20, 20, 20 and 38 px);
  - its face wiped of the design's words and logo: rebuilt as a smooth field, row by row (each row's level: the median
    of its face pixels, the words being dark and few) plus the face's vertical ribbing (each column's offset, measured
    in rows the design leaves empty, between the quote and the byline), blended in over 4 px at the edges.
Round the card the picture is transparent (its shadow a dark tint with opacity). Writes site/assets/reviews/card-glass.webp.   python3 tools/reviews/card.py"""
import os
import numpy as np
import cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'reviews', 'card-glass.webp')
a = np.asarray(Image.open(os.path.join(HERE, 'cards-design.webp')).convert('RGB')).astype(np.float32)
CROP = (424, 87, 805, 569)                   # the card (444-785 x 107-531) and its glow and shadow
IN = (458, 121, 771, 518)                    # its face, inside the rim: what is rebuilt
EMPTY = (356, 426)                           # rows with nothing written on them (between the quote and the divider)
DIVIDER = (430, 442)                         # the design's divider line: its rows are taken from their neighbours

x0, y0, x1, y1 = IN
face = a[y0:y1, x0:x1]
lum = face.mean(-1)
rows = np.zeros((y1 - y0, 3), np.float32)
for i in range(y1 - y0):
    ok = (lum[i] > 225) & (np.ptp(face[i], 1) < 8)   # the face: bright and grey (not the words, the red stars' fringes)
    rows[i] = np.median(face[i][ok], 0) if ok.sum() > 20 else np.nan
    if DIVIDER[0] <= y0 + i < DIVIDER[1]:
        rows[i] = np.nan
idx = np.arange(len(rows))
for c in range(3):                           # rows that are mostly words (rare): from their neighbours
    bad = np.isnan(rows[:, c])
    if bad.any():
        rows[bad, c] = np.interp(idx[bad], idx[~bad], rows[~bad, c])
rows = cv2.GaussianBlur(rows[:, None, :], (0, 0), sigmaX=0.01, sigmaY=6)[:, 0, :]
band = a[EMPTY[0]:EMPTY[1], x0:x1]
cols = band.mean(0) - band.mean((0, 1))      # the ribbing (and any slow change across the card)
model = rows[:, None, :] + cols[None, :, :]

w = np.ones((y1 - y0, x1 - x0), np.float32)  # blended in at the edges
F = 4
r = np.minimum.reduce([np.arange(x1 - x0)[None, :] + 1 + 0 * idx[:, None], (x1 - x0 - np.arange(x1 - x0))[None, :] + 0 * idx[:, None],
                       idx[:, None] + 1 + 0 * np.arange(x1 - x0)[None, :], (len(idx) - idx)[:, None] + 0 * np.arange(x1 - x0)[None, :]])
w = np.clip(r / F, 0, 1)
w = w * w * (3 - 2 * w)
out = a.copy()
out[y0:y1, x0:x1] = model * w[..., None] + face * (1 - w[..., None])
pic = Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).crop(CROP)
# round the card: transparent, its shadow and glow kept as a dark tint whose opacity gives back the design's grey on
# white (alpha = (255 - grey) / (255 - tint)): the cards stand close, and one card's room must not paint over the next
p = np.asarray(pic).astype(np.float32)
h, w = p.shape[:2]
R, CX0, CY0, CX1, CY1 = 20, 20, 20, 20 + 341, 20 + 424           # the card's box in the picture, its corner radius
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
dx = np.maximum(np.maximum(CX0 + R - xx, xx - (CX1 - R)), 0); dy = np.maximum(np.maximum(CY0 + R - yy, yy - (CY1 - R)), 0)
inside = (xx >= CX0) & (xx <= CX1) & (yy >= CY0) & (yy <= CY1)
d = np.where(inside, np.hypot(dx, dy) - R, 1e3)                   # < 0 inside the rounded box
box = np.clip(0.5 - d, 0, 1)
TINT = np.array([40, 44, 52], np.float32)
lum = p.mean(-1)
sh = np.clip((254.0 - lum) / (255.0 - TINT.mean()), 0, 1)
alpha = np.maximum(box, sh)
rgb = np.where(box[..., None] > 0, p, TINT)
rgb = rgb * box[..., None] + TINT * (1 - box[..., None])
pic = Image.fromarray(np.dstack([np.clip(rgb + 0.5, 0, 255), np.clip(alpha * 255 + 0.5, 0, 255)]).astype(np.uint8), 'RGBA')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
pic.save(OUT, quality=92, alpha_quality=100, method=6)
print(pic.size, os.path.getsize(OUT), 'bytes')

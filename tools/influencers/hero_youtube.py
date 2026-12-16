"""The /for-influencers/ hero scene since November 2026 (owner's design: hero-youtube-design.webp, 1219 x 1290):
Instagram, Telegram and YouTube posts of "your channel" in glass, wired to the dark "Your commissions" panel (its rows:
Instagram, Telegram, YouTube referrals). Its words need no change (none of the words the site never uses); its posts'
logo is the site's TRADEQUO PARTNERS lockup (below). Made ready:
  - its background (about #eceaf6, a shade darker at the edges) brought to the hero's flat #f3f2f7: the design's own
    background measured round the scene (a smooth surface fitted to the margin), every pixel's channels scaled by it
    (up to it; above it eased to white, so no glint clips): the picture's edge does not show on the page, the shadows
    and glows under the cards stay as drawn;
  - cut to the scene with a margin for the glows, and 36px of the flat background added at each side (the left card's
    glow comes within 12px of the design's edge; the page fades the picture's edges, influencers.css).
Writes site/assets/influencers/scene-yt-{646,968,1291}.webp (1291 = the design's own pixels and the margins).
Run:  python3 tools/influencers/hero_youtube.py   (CHECK=/path/file.png also saves the picture for a look)"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'site', 'assets', 'influencers')
CROP = (0, 112, 1219, 1215)
PAD = 36
BG, TO = np.array([237, 236, 247]), np.array([243, 242, 247])   # the design's background (about), the hero's

a = np.asarray(Image.open(os.path.join(HERE, 'hero-youtube-design.webp')).convert('RGB')).astype(float)

# the posts' logo "'r. TRADEQUO" (on the Instagram post, the Telegram banner and the YouTube thumbnail) becomes the site's
# TRADEQUO PARTNERS lockup (owner, 16 December 2026; site/assets/logo-partners-light.png: white, PARTNERS and the dot
# red): the old logo wiped (a smooth fill through its dark card round it), the lockup laid on its centre, as wide as
# the card allows (84% of it)
LOCK = Image.open(os.path.join(OUT, '..', 'logo-partners-light.png')).convert('RGBA')
_la = np.asarray(LOCK)[..., 3]; _ly, _lx = np.nonzero(_la > 40)
LOCK = LOCK.crop((_lx.min(), _ly.min(), _lx.max() + 1, _ly.max() + 1))
POSTS = (((116, 370, 311, 396), (75, 343)), ((515, 390, 688, 416), (472, 722)), ((898, 326, 1099, 353), (845, 1148)))


def _harmonic(img, mask, iters=900):
    ys, xs = np.nonzero(mask)
    for y in np.unique(ys):
        row = mask[y]; idx = np.arange(row.size)
        for c in range(3):
            img[y, row, c] = np.interp(idx[row], idx[~row], img[y, ~row, c])
    par = (ys + xs) % 2
    for _ in range(iters):
        for p_ in (0, 1):
            s_ = par == p_; Y, X = ys[s_], xs[s_]
            img[Y, X] += 1.9 * ((img[Y - 1, X] + img[Y + 1, X] + img[Y, X - 1] + img[Y, X + 1]) / 4 - img[Y, X])
    return img


for (bx0, by0, bx1, by1), (cx0, cx1) in POSTS:
    m_ = np.zeros(a.shape[:2], bool); m_[by0 - 4:by1 + 4, bx0 - 5:bx1 + 5] = True
    a = _harmonic(a, m_)
    w_ = round((cx1 - cx0) * 0.84); h_ = round(LOCK.height * w_ / LOCK.width)
    lk = LOCK.resize((w_, h_), Image.LANCZOS)
    ox_, oy_ = round((bx0 + bx1) / 2 - w_ / 2), round((by0 + by1) / 2 - h_ / 2)
    t_ = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).convert('RGBA'); t_.alpha_composite(lk, (ox_, oy_))
    a = np.asarray(t_.convert('RGB')).astype(float)

# the posts' words that name the brand (owner, 16 December 2026: "TradeQuo Partners", not "TradeQuo"): the Telegram
# post's button "Open TradeQuo" and the YouTube video's title "My TradeQuo experience" wiped (a smooth fill) and written
# again with Partners, in Inter at the design's size (fitted to the room the card has)
from PIL import ImageDraw, ImageFont
_FD = '/usr/share/fonts/opentype/inter/'
for x0_, y0_, x1_, y1_ in ((512, 494, 692, 521), (846, 439, 1060, 465)):
    m_ = np.zeros(a.shape[:2], bool); m_[y0_:y1_, x0_:x1_] = True
    a = _harmonic(a, m_)
t_ = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).convert('RGBA')
d_ = ImageDraw.Draw(t_)


def _fit(fn, text, size, room):
    while size > 8:
        f_ = ImageFont.truetype(_FD + fn, size)
        if f_.getlength(text) <= room: return f_
        size -= 0.25
    return f_


# the button (x 469-726): the words and the arrow centred, as the design has them
f_ = _fit('Inter-Regular.otf', 'Open TradeQuo Partners', 18.4, 257 - 2 * 18 - 22)
tw_ = f_.getlength('Open TradeQuo Partners'); gap_, aw_ = 10, 11
x_ = 469 + (257 - (tw_ + gap_ + aw_)) / 2
cap_ = f_.getbbox('O')
d_.text((x_, 498 - cap_[1]), 'Open TradeQuo Partners', font=f_, fill=(246, 248, 249, 255))
ax_ = x_ + tw_ + gap_; ay_ = 515                                  # the arrow: up and to the right, as the design's
d_.line([(ax_, ay_), (ax_ + aw_, ay_ - aw_)], fill=(246, 248, 249, 255), width=2)
d_.line([(ax_ + 2, ay_ - aw_), (ax_ + aw_, ay_ - aw_), (ax_ + aw_, ay_ - aw_ + 9)], fill=(246, 248, 249, 255), width=2)
# the video's title, from its left edge (x 849), its capitals' top at y 443
f_ = _fit('Inter-Bold.otf', 'My TradeQuo Partners experience', 16.8, 1140 - 849)
cap_ = f_.getbbox('M')
d_.text((849, 443 - cap_[1]), 'My TradeQuo Partners experience', font=f_, fill=(10, 10, 10, 255))
a = np.asarray(t_.convert('RGB')).astype(float)
H, W = a.shape[:2]
x0, y0, x1, y1 = CROP
yy, xx = np.mgrid[0:H, 0:W]
band = ((yy < y0 + 60) | (yy > y1 - 50) | (xx < 10) | (xx > W - 10)) & (yy >= y0) & (yy < y1)
band &= np.abs(a - BG).max(2) < 7
u, v = (xx - W / 2) / W, (yy - H / 2) / H
basis = lambda m: np.stack([np.ones(m.sum()), u[m], v[m], u[m] ** 2, v[m] ** 2, u[m] * v[m]], 1)
allm = np.ones((H, W), bool)
bg = np.stack([(basis(allm) @ np.linalg.lstsq(basis(band), a[..., c][band], rcond=None)[0]).reshape(H, W) for c in range(3)], 2)
out = np.where(a <= bg, a * TO / bg, TO + (a - bg) * (255 - TO) / np.maximum(255 - bg, 1))
pic = Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8)).crop(CROP)
full = Image.new('RGB', (pic.width + 2 * PAD, pic.height), tuple(int(c) for c in TO))
full.paste(pic, (PAD, 0))
if os.environ.get('CHECK'):
    full.save(os.environ['CHECK'])
for w in (646, 968, 1291):
    p = full if w == full.width else full.resize((w, round(full.height * w / full.width)), Image.LANCZOS)
    fn = os.path.join(OUT, 'scene-yt-%d.webp' % w)
    p.save(fn, quality=86, method=6)
    print(os.path.basename(fn), p.size, os.path.getsize(fn) // 1024, 'KB')

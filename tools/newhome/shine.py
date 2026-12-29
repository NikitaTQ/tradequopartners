"""Finishes the ball of /new-home/: python3 tools/newhome/shine.py. ball.webp is the glass itself, shine.webp the
light on its front, which lies over the pictures inside and stays put when the ball turns; the other pieces come from ring.py, coin.py, candles.py and glass.py."""
import os
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '../../site/assets/newhome/')
N = 960
def put(im, name, q, **k): im.save(OUT + name + '.webp', quality=q, method=6, **k); im.save(OUT + name + '.avif', quality=70, speed=3)   # the page takes the AVIF, about half the weight; WebP for old browsers
# the ball is the owner's own (cut out of TradeQuo-Focus-Switchers-Arrows.html, 27 December 2026: ball-src.webp; floor.webp under it is his too, as it is: squeezed, its shadow breaks into rings)
src = Image.open(os.path.join(D, 'ball-src.webp')).convert('RGBA').resize((N, N), Image.LANCZOS); put(src, 'ball', 86, alpha_quality=90)
# what lies over the pictures: the thick rim of the glass and the lamps on it
b = np.asarray(src).astype(float); v = (np.arange(N) + .5) / N * 2 - 1; x, y = np.meshgrid(v, v); r = np.hypot(x, y); st = lambda p, q, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - p) / (q - p), 0, 1))
g = b[..., :3].min(2); low = np.asarray(Image.fromarray(g.astype(np.uint8)).filter(ImageFilter.GaussianBlur(34))).astype(float)
a = np.maximum(st(.85, .955, r), st(246, 254, g) * st(18, 44, g - low) * st(.60, .68, r)) * b[..., 3] / 255
S = 660; im = b.copy(); im[..., 3] = a * 255; put(Image.fromarray(im.astype(np.uint8)).resize((S, S), Image.LANCZOS), 'shine', 76, alpha_quality=95)
Image.open(OUT + 'floor.webp').save(OUT + 'floor.avif', quality=74, speed=3)
# the pieces, each with its soft shadow on what is behind it: (name, canvas margin, output size, [(offset down, blur, strength)])
for n, pad, size, sh in (('ring', 0, 1000, ((34, 26, .30), (9, 7, .22))), ('ring-channels', 0, 900, ((30, 24, .30), (8, 6, .22))), ('phone', 0, 900, ((22, 18, .40), (6, 6, .25))), ('lens', 0, 960, ((30, 24, .34), (8, 7, .24))),
                         ('candle-red', 0, 240, ((16, 16, .34),)), ('candle-clear', 0, 240, ((16, 16, .26),)), ('coin', 60, 240, ((24, 20, .5),)), ('you', 60, 240, ((24, 20, .5),)), 
                         ('brand', 0, 900, ((22, 15, .40),)), ('blank', 0, 900, ((22, 15, .30),)), ('sheet', 0, 900, ((14, 11, .26),)), ('sheet-lit', 0, 900, ((14, 11, .26), (0, 20, .60), (0, 7, .55)))):
    q = Image.open(os.path.join(D, n + '.png')).convert('RGBA'); w = q.width + 2 * pad; z = Image.new('RGBA', (w, w))
    for dy, blur, o in sh:
        m = Image.new('L', z.size); m.paste(q.getchannel('A'), (pad, pad + dy)); m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * o)); l = Image.new('RGBA', z.size, (255, 24, 34, 0) if n == 'sheet-lit' and not dy else (20, 8, 14, 0)); l.putalpha(m); z.alpha_composite(l)
    z.alpha_composite(q, (pad, pad)); put(z.resize((size, size), Image.LANCZOS), n, 84, alpha_quality=80)

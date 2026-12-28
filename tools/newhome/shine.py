"""Finishes the ball of /new-home/: python3 tools/newhome/shine.py (after ball.py). ball.webp is the glass itself, shine.webp the
light on its front, which lies over the pictures inside and stays put when the ball turns; the other pieces come from ring.py, coin.py and glass.py."""
import os
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, '../../site/assets/newhome/')
N, SS = 872, 2
src = Image.open(os.path.join(D, 'ball.png')).convert('RGBA'); src = src.crop(src.getchannel('A').point(lambda v: 255 * (v > 8)).getbbox()).resize((N, N), Image.LANCZOS)
M = N * SS; v = (np.arange(M) + .5) / M * 2 - 1; x, y = np.meshgrid(v, v); r = np.hypot(x, y); th = np.degrees(np.arctan2(y, x))   # 0 = right, 90 = down
st = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))
off = lambda a: np.abs((th - a + 180) % 360 - 180)
def crescent(a, half, R, depth, soft, p=1.):   # light lying along the edge: crisp outside, melting inwards, running out to nothing at both ends
    t = np.clip(1 - off(a) / half, 0, 1); t = t * t * (3 - 2 * t); w = depth * t ** p + 1e-4
    return t ** .6 * st(R + .006, R - .006, r) * np.clip(1 - (R - r) / w, 0, 1) ** soft
def glow(cx, cy, a, b, rot, p=2.):
    c, s = np.cos(np.radians(rot)), np.sin(np.radians(rot)); u, w = (x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c; return np.exp(-((u / a) ** 2 + (w / b) ** 2) ** (p / 2))
L = np.zeros((M, M)); add = lambda k, m: np.maximum(L, 0) + (1 - np.clip(L, 0, 1)) * k * m
L = add(1, crescent(-138, 78, .915, .21, 1.15)); L = add(.38, crescent(-130, 64, .90, .40, 2.2))      # the window, upper left
L = add(.95, crescent(-150, 58, .957, .016, .7)); L = add(.80, crescent(-52, 34, .945, .020, .8))      # hairlines on the rim
L = add(.95, crescent(30, 46, .925, .075, 1.4)); L = add(.18, crescent(48, 50, .90, .26, 2.4))          # what comes through, lower right
L = add(1, glow(-.485, -.655, .135, .044, -36.5, 4)); L = add(.9, glow(-.665, -.470, .034, .024, -54, 4))   # the lamp and its echo
a = np.clip(L, 0, 1) * st(1., .985, r); S = 720; down = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((S, S), Image.LANCZOS))
im = np.zeros((S, S, 4), np.uint8); im[..., :3] = 255; im[..., 3] = down(a); Image.fromarray(im).save(OUT + 'shine.webp', quality=88, method=6, alpha_quality=80)
# the glass: deeper towards the edge, so that the light on it can be seen
b = np.asarray(src).astype(float); rr = np.hypot(*np.meshgrid(*[(np.arange(N) + .5) / N * 2 - 1] * 2)); xx, yy = np.meshgrid(*[(np.arange(N) + .5) / N * 2 - 1] * 2)
sh = lambda p, q: (lambda u: u * u * (3 - 2 * u))(np.clip((rr - p) / (q - p), 0, 1))
k = (.11 * sh(.55, .97) + .07 * np.clip(-(xx + yy) / 1.4, 0, 1) * sh(.3, .9)) * (1 - sh(.972, .985))
b[..., :3] *= 1 - k[..., None] * np.array([1.08, 1.0, .86]); Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(OUT + 'ball.webp', quality=88, method=6, alpha_quality=92)
# the pieces, each with its soft shadow on what is behind it: (name, canvas margin, output size, [(offset down, blur, strength)])
for n, pad, size, sh in (('ring', 0, 1000, ((34, 26, .30), (9, 7, .22))), ('ring-channels', 0, 900, ((30, 24, .30), (8, 6, .22))), ('lens', 0, 960, ((30, 24, .34), (8, 7, .24))),
                         ('coin', 60, 240, ((24, 20, .5),)), ('you', 60, 240, ((24, 20, .5),)), 
                         ('brand', 0, 900, ((22, 15, .40),)), ('blank', 0, 900, ((22, 15, .34),)), ('sheet', 0, 900, ((16, 11, .34),)), ('sheet-lit', 0, 900, ((14, 10, .34), (0, 16, .85), (0, 5, .7)))):
    q = Image.open(os.path.join(D, n + '.png')).convert('RGBA'); w = q.width + 2 * pad; z = Image.new('RGBA', (w, w))
    if n in ('brand', 'sheet', 'sheet-lit'):   # a sheen across the black glass
        v = np.asarray(q).astype(float); yy, xx = np.mgrid[0:q.height, 0:q.width] / q.height; k = np.clip(1.75 - 1.9 * np.abs(xx * .8 + yy * 1.3 - .82) - .55 * xx, .25, 1.5); dark = np.clip(1 - v[..., :3].max(2) / 110, 0, 1) > .15; v[..., :3][dark] *= k[dark][:, None]; q = Image.fromarray(np.clip(v, 0, 255).astype(np.uint8))
    for dy, blur, o in sh:
        m = Image.new('L', z.size); m.paste(q.getchannel('A'), (pad, pad + dy)); m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * o)); l = Image.new('RGBA', z.size, (255, 24, 34, 0) if n == 'sheet-lit' and not dy else (20, 8, 14, 0)); l.putalpha(m); z.alpha_composite(l)
    z.alpha_composite(q, (pad, pad)); z.resize((size, size), Image.LANCZOS).save(OUT + n + '.webp', quality=84, method=6, alpha_quality=80)

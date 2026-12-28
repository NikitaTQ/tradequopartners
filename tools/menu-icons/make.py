#!/usr/bin/env python3
"""The menu's icons, cut from the owner's pictures (28 December 2026): set.webp (87%, infinity, megaphone; the fourth, the
layers, not used) and rocket.png (White Label). Writes site/assets/menu/<name>.webp, 144x108 (3x of 48x36), transparent."""
import os
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../site/assets/menu')


def cut(rgb, a, page=None):
    """fit into 144x108; page: the light ground to take out of the half-covered edge pixels"""
    f = a[..., None]
    c = rgb if page is None else np.where(f > .02, (rgb - page * (1 - f)) / np.maximum(f, .02), 0).clip(0, 255)
    y, x = np.where(a > .1); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1
    p = np.dstack([c * f, a * 255])[y0:y1, x0:x1].astype(np.float32)
    k = min(144 / p.shape[1], 108 / p.shape[0]); w, h = round(p.shape[1] * k), round(p.shape[0] * k)
    p = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA); o = np.zeros((108, 144, 4), np.float32)
    o[(108 - h) // 2:(108 - h) // 2 + h, (144 - w) // 2:(144 - w) // 2 + w] = p
    al = o[..., 3:] / 255; o[..., :3] = np.where(al > .004, o[..., :3] / np.maximum(al, .004), 0)
    return Image.fromarray(o.clip(0, 255).round().astype(np.uint8))


def mask(rgb, sure):
    """the object against a near-white page: GrabCut from a sure core, then a soft one-pixel edge"""
    m = np.full(rgb.shape[:2], cv2.GC_PR_BGD, np.uint8); m[cv2.dilate(sure, np.ones((9, 9))) > 0] = cv2.GC_PR_FGD
    m[cv2.erode(sure, np.ones((3, 3))) > 0] = cv2.GC_FGD; m[cv2.dilate(sure, np.ones((25, 25))) == 0] = cv2.GC_BGD
    cv2.grabCut(rgb[..., ::-1].astype(np.uint8).copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    g = ((m == 1) | (m == 3)).astype(np.uint8); n, l, s, _ = cv2.connectedComponentsWithStats(g)
    for i in range(1, n):
        if s[i, 4] < g.size * .004: g[l == i] = 0
    return g


def soft(g, r=1.0):
    return np.clip((cv2.GaussianBlur(g.astype(np.float32), (0, 0), r) - .35) / .5, 0, 1)


os.makedirs(OUT, exist_ok=True)
s = Image.open(os.path.join(HERE, 'set.webp')).convert('RGBA'); A = np.asarray(s).astype(np.float32); print('set alpha', A[..., 3].min(), A[..., 3].max())
for name, (x, y, w, h) in {'ib': (20, 170, 590, 320), 'net': (640, 160, 590, 340), 'inf': (40, 690, 550, 510)}.items():
    q = A[y:y + h, x:x + w]; a = q[..., 3] / 255   # the picture's own transparency, without its faint specks
    n, l, st, _ = cv2.connectedComponentsWithStats((a > .5).astype(np.uint8)); keep = np.isin(l, [i for i in range(1, n) if st[i, 4] > 3000]).astype(np.uint8)
    a = np.where(cv2.dilate(keep, np.ones((7, 7))) > 0, np.clip((a - .06) / .94, 0, 1), 0)
    cut(q[..., :3], a).save(os.path.join(OUT, name + '.webp'), quality=92, method=6)
R = np.asarray(Image.open(os.path.join(HERE, 'rocket.png')).convert('RGB').resize((1071, 1233), Image.LANCZOS)).astype(np.float32)
# the page behind the rocket is blurred: the rocket is what has sharp edges and dark or deep red colour
lum = R.mean(2); sat = R.max(2) - R.min(2); core = ((lum < 170) | (sat > 120)).astype(np.uint8)
n, l, st, _ = cv2.connectedComponentsWithStats(core); core = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
ct, _ = cv2.findContours(cv2.morphologyEx(core, cv2.MORPH_CLOSE, np.ones((15, 15))), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); core = cv2.drawContours(np.zeros_like(core), ct, -1, 1, -1)
g = mask(R, core); ct, _ = cv2.findContours(g, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); g = cv2.drawContours(np.zeros_like(g), [max(ct, key=cv2.contourArea)], -1, 1, -1)
red = np.clip((sat - 80) / 60, 0, 1) * (R[..., 0] > R[..., 2] * 1.6); R[..., 1] *= 1 - .7 * red; R[..., 0] = np.minimum(255, R[..., 0] * (1 + .12 * red))   # the set's red, not orange
cut(R, soft(cv2.erode(g, np.ones((3, 3))), 2), 255).save(os.path.join(OUT, 'wl.webp'), quality=92, method=6)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(os.path.join(OUT, f)))

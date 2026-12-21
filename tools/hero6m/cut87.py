"""The first screen's red crystal "87%" (owner's design, 23 Dec 2026, tools/hero6m/design.webp, 985 px wide): cut from
the design with its reflection, made see-through against the design's white ("color to alpha": the least opacity that
gives the drawn colour over white), so on the page's white it is the design's pixels. Also "%87" for Turkish (the same
glyphs: the "%" moved before "87").
  site/assets/hero6m/87.(avif|webp), 87-tr.*          the design's size (620 px), for phones and tablets
  site/assets/hero6m/87-2x.(avif|webp), 87-tr-2x.*    twice that, for desktops (shown about 540 px wide there): from
      tools/hero6m/design-87-x2.png, the same crop made twice as large by the ESRGAN model (UpscalerJS esrgan-thick x2)
The page asks for the AVIF first (a third of the WebP's bytes) and falls back to the WebP (site.css image-set)."""
import numpy as np, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'site/assets/hero6m'); os.makedirs(OUT, exist_ok=True)
X0, Y0, X1, Y1 = 188, 366, 808, 601            # the figure, its glints and its reflection ("EARN UP TO" ends at 348, "OF THE SPREAD." starts at 602)


def cut(c, k, suffix):
    """c: the crop (RGB floats) at k times the design's size."""
    W = 254.0                                        # the design's white round it
    a = np.clip((W - c).max(2) / W, 0, 1)            # colour to alpha against white
    a = np.where(a < .035, 0, (a - .035) / (1 - .035))   # the white's own grain: none
    a = np.clip(a, 0, 1)
    col = np.clip(np.where(a[..., None] > 0, W - (W - c) / np.maximum(a[..., None], 1e-3), 255), 0, 255)
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    # the edges of the crop: nothing (its reflection fades out at the foot)
    a = a * np.clip(np.minimum.reduce([xx, w - 1 - xx, yy]) / (6.0 * k), 0, 1) * np.clip((h - 1 - yy) / (14.0 * k), 0, 1)
    rgba = np.dstack([col, a * 255]).round().astype(np.uint8)
    save(rgba, '87' + suffix)
    # Turkish: "%87" - the "%" before "87"; the two are in italics and nearly touch, so they are parted along the gap
    # between them row by row (the faintest column between x 575 and 605 of the design, the path smoothed), not by a straight cut
    al = rgba[..., 3].astype(float)
    lo, hi = int((575 - X0) * k), int((605 - X0) * k)
    path = np.array([lo + int(np.argmin(al[y, lo:hi])) for y in range(h)], float)
    n9 = 9 * k | 1; path = np.convolve(np.pad(path, n9 // 2, mode='edge'), np.ones(n9) / n9, mode='valid')
    left = xx < path[:, None]
    n = np.where(left[..., None], rgba, 0).astype(np.uint8)      # "87"
    p = np.where(left[..., None], 0, rgba).astype(np.uint8)      # "%"
    nx = np.nonzero(n[..., 3].max(0) > 8)[0]; px = np.nonzero(p[..., 3].max(0) > 8)[0]
    n = n[:, nx.min():nx.max() + 1]; p = p[:, px.min():px.max() + 1]
    gap, pad = 4 * k, 10 * k
    tr = np.zeros((h, pad + p.shape[1] + gap + n.shape[1] + pad, 4), np.uint8)
    tr[:, pad:pad + p.shape[1]] = p
    seg = tr[:, pad + p.shape[1] + gap:pad + p.shape[1] + gap + n.shape[1]]
    m = n[..., 3] > seg[..., 3]
    seg[m] = n[m]
    save(tr, '87-tr' + suffix)
    print('87' + suffix, rgba.shape[:2], '87-tr' + suffix, tr.shape[:2])


def save(rgba, name):
    im = Image.fromarray(rgba)
    im.save(os.path.join(OUT, name + '.webp'), quality=92, alpha_quality=100, method=6)
    im.save(os.path.join(OUT, name + '.avif'), quality=70, speed=2)


D = np.asarray(Image.open(os.path.join(ROOT, 'tools/hero6m/design.webp')).convert('RGB')).astype(float)
cut(D[Y0:Y1, X0:X1], 1, '')
D2 = np.asarray(Image.open(os.path.join(ROOT, 'tools/hero6m/design-87-x2.png')).convert('RGB')).astype(float)
assert D2.shape[:2] == (2 * (Y1 - Y0), 2 * (X1 - X0))
cut(D2, 2, '-2x')

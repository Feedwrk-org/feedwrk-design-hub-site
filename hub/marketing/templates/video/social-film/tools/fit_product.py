"""Make an opening's full-frame product photo in every film format (see openings.js: photo, plain, clear).
The product is scaled into the format's target box, the photo around it is kept, and it fades into a smooth
backdrop fitted to the photo's own colours before the photo's edge, so there is no seam.
usage: python fit_product.py SOURCE OUT_PREFIX --subject x0,y0,x1,y1 [--9x16 BOX] [--4x5 BOX] [--16x9 BOX] [--plain PLAIN_PREFIX]
  --subject  the product's box in the source photo, in source px
  BOX        where the product may go in that format, as x0,y0,x1,y1 in frame px. The default suits a wide product
  --plain    also writes the backdrop without the product, for an opening where the product goes
writes OUT_PREFIX-9x16.jpg, -4x5.jpg, -16x9.jpg and prints the product's final box for the opening's clear entry.
Needs: pip install pillow numpy"""
import argparse, numpy as np
from PIL import Image
from fit_images import place
FMT = {"9x16": (1080, 1920, (120, 890, 960, 1380)), "4x5": (1080, 1350, (160, 672, 920, 1112)), "16x9": (1920, 1080, (560, 440, 1360, 960))}
FADE = 215   # source px over which the photo gives way to the backdrop; 2.6 times quicker at the top and bottom

def box(v):
    b = tuple(int(x) for x in v.split(","))
    if len(b) != 4 or b[0] >= b[2] or b[1] >= b[3]: raise argparse.ArgumentTypeError("give x0,y0,x1,y1 with x0 < x1 and y0 < y1")
    return b

def backdrop(photo, W, H, product):
    """a smooth 4th-degree colour surface fitted to everything but the product (and its shadow, to the left)"""
    small = np.asarray(Image.fromarray(np.clip(photo, 0, 255).astype(np.uint8)).resize((W // 8, H // 8)), np.float64); h, w, _ = small.shape
    x0, y0, x1, y1 = (v / 8 for v in product)
    yy, xx = np.mgrid[0:h, 0:w]; x, y = xx / w - .5, yy / h - .5
    X = np.stack([x ** i * y ** j for i in range(5) for j in range(5 - i)], -1)
    m = ~((xx > x0 - 12) & (xx < x1 + 6) & (yy > y0 - 4) & (yy < y1 + 6))
    P = np.stack([X @ np.linalg.lstsq(X[m], small[..., c][m], rcond=None)[0] for c in range(3)], -1)
    return np.asarray(Image.fromarray(np.clip(P, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32)

def keep(W, H, x0, y0, x1, y1, s):
    """how much of the photo shows at each px: 1 inside, 0 at every photo edge that lies inside the frame"""
    yy, xx = np.mgrid[0:H, 0:W]; far = np.full((H, W), 9e9)
    e = np.minimum.reduce([xx - x0 if x0 > 0 else far, x1 - xx if x1 < W else far, (yy - y0) * 2.6 if y0 > 0 else far, (y1 - yy) * 2.6 if y1 < H else far])
    k = np.clip(e / (FADE * s), 0, 1); return (k * k * (3 - 2 * k))[..., None]

def save(a, path): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path, quality=86); print(path)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source"); ap.add_argument("out"); ap.add_argument("--subject", type=box, required=True); ap.add_argument("--plain")
    for f, (_, _, b) in FMT.items(): ap.add_argument("--" + f, type=box, default=b)
    a = ap.parse_args(); im = np.asarray(Image.open(a.source).convert("RGB"), np.float32); ih, iw = im.shape[:2]; sx0, sy0, sx1, sy1 = a.subject; clear = {}
    for f, (W, H, _) in FMT.items():
        T = getattr(a, f); photo = place(im, W, H, T, a.subject)
        s = min((T[2] - T[0]) / (sx1 - sx0), (T[3] - T[1]) / (sy1 - sy0))
        ox = (T[0] + T[2]) / 2 - (sx0 + sx1) / 2 * s; oy = (T[1] + T[3]) / 2 - (sy0 + sy1) / 2 * s
        product = (ox + sx0 * s, oy + sy0 * s, ox + sx1 * s, oy + sy1 * s); clear[f] = [round(v) for v in product]
        P = backdrop(photo, W, H, product); k = keep(W, H, ox, oy, ox + iw * s, oy + ih * s, s)
        grain = np.random.default_rng(7).normal(0, 1.1, (H, W, 1))   # a little grain, so the smooth backdrop does not band
        save(k * photo + (1 - k) * P + grain, f"{a.out}-{f}.jpg")
        if a.plain: save(P + grain, f"{a.plain}-{f}.jpg")
    print("clear: { " + ", ".join(f'"{f}": {b}' for f, b in clear.items()) + " }")

"""Lay out one title or end-card image for every film format (see Social films › Title and end cards).
The subject (the glass) is found against its smooth backdrop, scaled into the format's image box
(between the title and the caption), and the backdrop is carried out to the frame edges
(edge pixels, blurred with distance), so there is no seam and the subject is never cropped.
usage: python fit_images.py SOURCE_PREFIX OUT_PREFIX [--threads] [--subject 16x9=x0,y0,x1,y1 ...]
  SOURCE_PREFIX-9x16.png, -16x9.png and -1x1.png must exist (library renders); 4:5 is made from 1x1,
  or from 9x16 when the 1x1 subject sits small or off-centre (pass --from-9x16).
  --threads lifts thin white threads toward white and darkens the backdrop a touch, so they read.
  --subject gives the glass by hand for one format, in source pixels. Use it when the result is off centre:
  the automatic box also takes in a floor shadow.
writes OUT_PREFIX-9x16.jpg, -4x5.jpg, -16x9.jpg"""
import sys, numpy as np
from PIL import Image, ImageFilter
# format: (W, H, source ratio, image box for the subject x0, y0, x1, y1)
FMT = {"9x16": (1080, 1920, "9x16", (90, 680, 990, 1300)),
       "4x5": (1080, 1350, "1x1", (110, 500, 970, 1085)),
       "16x9": (1920, 1080, "16x9", (300, 430, 1620, 900))}

def subject_bbox(a, thr=7):
    g = a.mean(2); h, w = g.shape
    s = np.asarray(Image.fromarray(g.astype(np.uint8)).resize((240, round(240 * h / w))), np.float32)
    sh, sw = s.shape; yy, xx = np.mgrid[0:sh, 0:sw]
    X = (np.stack([np.ones_like(xx), xx, yy, xx * xx, yy * yy, xx * yy], -1).reshape(-1, 6).astype(np.float64) / [1, sw, sh, sw ** 2, sh ** 2, sw * sh])
    v = s.reshape(-1).astype(np.float64); m = np.ones(len(v), bool)
    for _ in range(4):
        c, *_ = np.linalg.lstsq(X[m], v[m], rcond=None); r = v - X @ c; m = np.abs(r) < max(3, 2.5 * np.std(r[m]))
    busy = (np.abs(r) > thr).reshape(sh, sw)
    rows = np.where(busy.sum(1) > 1)[0]; cols = np.where(busy.sum(0) > 1)[0]; k = w / 240
    return int(cols.min() * k), int(rows.min() * k), int((cols.max() + 1) * k), int((rows.max() + 1) * k)

def place(im, W, H, T, subject=None):
    bx0, by0, bx1, by1 = subject or subject_bbox(im); tx0, ty0, tx1, ty1 = T
    s = min((tx1 - tx0) / (bx1 - bx0), (ty1 - ty0) / (by1 - by0))
    ih, iw = round(im.shape[0] * s), round(im.shape[1] * s)
    ims = np.asarray(Image.fromarray(im.astype(np.uint8)).resize((iw, ih), Image.LANCZOS), np.float32)
    ox = round((tx0 + tx1) / 2 - (bx0 + bx1) / 2 * s); oy = round((ty0 + ty1) / 2 - (by0 + by1) / 2 * s)
    pl, pt = max(0, ox), max(0, oy); pr, pb = max(0, W - (ox + iw)), max(0, H - (oy + ih))
    padded = np.pad(ims, ((pt, pb), (pl, pr), (0, 0)), mode="edge")
    cy0, cx0 = (pt - oy if oy < 0 else 0), (pl - ox if ox < 0 else 0)
    canvas = padded[cy0:cy0 + H, cx0:cx0 + W].copy()
    blurred = np.asarray(Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(60)), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    dx = np.maximum(ox - xx, 0) + np.maximum(xx - (ox + iw - 1), 0); dy = np.maximum(oy - yy, 0) + np.maximum(yy - (oy + ih - 1), 0)
    m = np.clip(np.maximum(dx, dy) / 160.0, 0, 1)[..., None]
    return (1 - m) * canvas + m * blurred

def lift_threads(res):
    L = Image.fromarray(np.clip(res.mean(2), 0, 255).astype(np.uint8))
    opened = L.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))   # top-hat: bright detail under ~5 px
    th = np.asarray(L, np.float32) - np.asarray(opened, np.float32)
    m = Image.fromarray(np.clip((th - 4) * 30, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))
    m = (np.asarray(m, np.float32) / 255)[..., None]
    res = res * .965
    return res * (1 - .6 * m) + 255 * .6 * m

if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]; threads = "--threads" in sys.argv
    if "--from-9x16" in sys.argv: FMT["4x5"] = (1080, 1350, "9x16", FMT["4x5"][3])
    given = {f: tuple(map(float, v.split(","))) for f, v in (a.split("=") for p, a in zip(sys.argv, sys.argv[1:]) if p == "--subject")}
    for f, (W, H, r, T) in FMT.items():
        im = np.asarray(Image.open(f"{src}-{r}.png").convert("RGB"), np.float32)
        res = place(im, W, H, T, given.get(f))
        if threads: res = lift_threads(res)
        Image.fromarray(np.clip(res + .5, 0, 255).astype(np.uint8)).save(f"{out}-{f}.jpg", quality=88)
        print(f"{out}-{f}.jpg")

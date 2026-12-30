"""Render frames of a social film to one contact sheet (the check step).
usage: python shot.py FILM_DIR SLUG 9x16|4x5|16x9 OUT.png auto|t1,t2,...
  auto = the engine's check times: end of the intro, end of the title card, the end of each scene, the end card.
Needs: pip install playwright pillow; playwright install chromium (or set CHROME to a Chrome binary)."""
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image
film_dir, slug, fmt, out, ts = sys.argv[1:6]
W, H = {"9x16": (1080, 1920), "4x5": (1080, 1350), "16x9": (1920, 1080)}[fmt]
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
    b = p.chromium.launch(args=["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"], **kw)
    pg = b.new_page(viewport={"width": W, "height": H})
    pg.goto(f"file://{os.path.abspath(film_dir)}/index.html#rec-{slug}-{fmt}")
    pg.wait_for_function("window.__ready === true", timeout=20000)
    times = pg.evaluate("window.__times") if ts == "auto" else [float(x) for x in ts.split(",")]
    ims = []
    for i, t in enumerate(times):
        pg.evaluate(f"window.__render({t})"); f = f"{out}.{i}.png"; pg.screenshot(path=f); ims.append(Image.open(f).convert("RGB")); os.remove(f)
    b.close()
k = 300 / W if W < 1500 else 480 / W; tw, th = round(W * k), round(H * k); cols = min(6 if W < 1500 else 4, len(ims)); rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (tw * cols, th * rows), "white")
for i, im in enumerate(ims): sheet.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
sheet.save(out); print(out)

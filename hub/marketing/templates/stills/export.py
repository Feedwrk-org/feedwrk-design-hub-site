"""Export the still images in stills.html as 1080 x 1350 JPEGs.

    python3 export.py [out-folder] [id ...]

Each <section class="p" id="..."> becomes <out>/<id>.jpg at 2x (2160 x 2700).
Open stills.html#grid in a browser to see the 90 px squares over every image.
Needs Playwright with Chromium (pip install playwright; playwright install chromium).
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

here = pathlib.Path(__file__).resolve().parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else here / "out"); out.mkdir(parents=True, exist_ok=True)
only = set(sys.argv[2:])
with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=2)
    page.on("pageerror", lambda e: print("page error:", e))
    page.goto((here / "stills.html").as_uri()); page.wait_for_timeout(900)
    for s in page.query_selector_all("section.p"):
        i = s.get_attribute("id")
        if not only or i in only:
            s.screenshot(path=str(out / f"{i}.jpg"), type="jpeg", quality=86); print(out / f"{i}.jpg")

"""Check every opening and the end card in every format, on openings.html.
usage: python check-openings.py [FILM_DIR]
  - every label stays 40 px or more from the product (the opening's clear box)
  - nothing, the product included, comes into the caption's place, also when the caption takes two lines
  - every label, photo and card is inside the frame with 20 px or more to spare
  - in 9:16 nothing sits in the top 250 or the bottom 340 px, which the apps cover
A part that is still arriving is not measured, but every part must have arrived by the last time.
Prints a table and exits 1 on a failure.
Needs: pip install playwright; playwright install chromium (or set CHROME to a Chrome binary)."""
import sys, os
from playwright.sync_api import sync_playwright
GAP, EDGE, TIMES = 40, 20, [0, .3, .6, 1, 1.4, 2, 3, 4.4]
FREE = {"9x16": (250, 340)}
PARTS = """() => Object.fromEntries([...document.querySelectorAll(".stage")].map(st => {
  const s = st.getBoundingClientRect(), k = s.width / st.offsetWidth;
  const seen = e => { let o = 1; for (; e !== st; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  // a line of text runs the width of the frame: measure the words, not the block
  const size = e => { if (!e.matches(".o-line h2, .o-count, .tag, .web")) return e.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
  const name = e => e.dataset.part || ({ IMG: e.className === "mk" ? "mark" : "wordmark", H2: "line" })[e.tagName] || ({ tag: "slogan", web: "address" })[e.classList[0]];
  const parts = [...st.querySelectorAll("[data-part], .o-line > *, .lock > *, .tag, .web")].filter(e => e.getClientRects().length).map(e => { const r = size(e);
    return { name: name(e), label: !/^(photo|card|key)/.test(name(e)), there: seen(e) > .995, box: [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].map(v => v / k) }; });
  return [st.dataset.card, { band: (l => l.cap - 1.28 * l.capS - 4)(FW.formats[st.dataset.fmt]), W: st.offsetWidth, H: st.offsetHeight, clear: (FW.openings[st.dataset.card] || {}).clear?.[st.dataset.fmt], photo: !!(FW.openings[st.dataset.card] || {}).photo, parts }]; }))"""
film_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
rows, bad = {}, []
with sync_playwright() as p:
    kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
    b = p.chromium.launch(args=["--allow-file-access-from-files"], **kw); pg = b.new_page(viewport={"width": 1840, "height": 1000})
    pg.goto(f"file://{os.path.abspath(film_dir)}/openings.html"); pg.evaluate("document.fonts.ready.then(() => 0)")
    for fmt in ("9x16", "4x5", "16x9"):
        for t in TIMES:
            pg.evaluate("([t, f]) => __show(t, f)", [t, fmt])
            for key, c in pg.evaluate(PARTS).items():
                row = rows.setdefault((fmt, key), {"gap": None, "edge": None, "free": None, "seen": 0}); top, bottom = FREE.get(fmt, (0, 0))
                def fail(text):
                    line = f"{fmt} {key} at {t} s: {text}"
                    if line not in bad: bad.append(line)
                def low(col, v): row[col] = v if row[col] is None else min(row[col], v)
                if c["photo"] and not c["clear"]: fail("has a full-frame photo but no clear box")
                if key != "end" and c["clear"] and c["clear"][3] > c["band"]: fail(f"the product is {c['clear'][3] - c['band']:.0f} px into the caption")
                for q in c["parts"]:
                    x0, y0, x1, y1 = q["box"]
                    if not q["there"]:
                        if t == TIMES[-1]: fail(f"{q['name']} has not arrived")
                        continue
                    row["seen"] += 1
                    if key != "end" and y1 > c["band"] + .5: fail(f"{q['name']} is {y1 - c['band']:.0f} px into the caption")
                    edge = min(x0, y0, c["W"] - x1, c["H"] - y1); low("edge", edge)
                    if edge < EDGE - .5: fail(f"{q['name']} is {edge:.0f} px from the frame edge")
                    if top or bottom:
                        free = min(y0 - top, c["H"] - bottom - y1); low("free", free)
                        if free < -.5: fail(f"{q['name']} is {-free:.0f} px into the area the apps cover")
                    if c["clear"] and q["label"]:
                        a = c["clear"]; gap = max(a[0] - x1, x0 - a[2], a[1] - y1, y0 - a[3]); low("gap", gap)
                        if gap < GAP - .5: fail(f"{q['name']} " + (f"is {gap:.0f} px from the product" if gap >= 0 else "covers the product"))
    b.close()
show = lambda v: "-" if v is None else f"{v:.0f}"
print(f"{'format':8}{'card':8}{'to product':>11}{'to edge':>9}{'to app area':>13}{'measured':>10}")
for (fmt, key), r in rows.items(): print(f"{fmt:8}{key:8}{show(r['gap']):>11}{show(r['edge']):>9}{show(r['free']):>13}{r['seen']:>10}")
print("\n".join(["", *bad, f"{len(bad)} problem(s)"]) if bad else "\nall clear"); sys.exit(1 if bad else 0)

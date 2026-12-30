"""Record one feature of the running app as frames a film can draw by time (app-rec.js plays them).
Real clicks, typing and scrolling. The app's own animations run slowed down while they are captured, so each keeps all its frames.
Import it, drive the app with Playwright, and write one file per film:

    from record_app import Rec, write
    r = Rec(page, (480, 400))                      # (840, 426) for 16:9. Open the page with device_scale_factor=DSF
    r.still("new")                                 # a beat: the page as it stands
    r.type("name", field, "Lighting")              # a beat, and the box the cursor goes to
    r.act("filter", filter_button)                 # a click, and every frame of what it starts
    r.scroll("down", row, 190)                     # ease row to 190 px from the top
    r.box("rule", rule_text)                       # a box only, for a ring or a zoom
    write("films/rec/<slug>.js", "<slug>", {"t": r.out(), "w": wide.out()})

Before the first goto(), take the store platform's name out of the app's words (Social films, Say "your store"):

    neutral(page, {"Publish to your Shopify store?": "Publish to your store?"})

Scroll a control into view before act() or box(): its place is read before the click.
Reload the demo data before each recording. Needs: pip install playwright pillow numpy."""
import base64, io, json, time
import numpy as np
from PIL import Image
DSF, SLOW = 2.5, .06   # device scale factor; animation speed while recording


def neutral(pg, words):
    """Swap words in the app's own copy files as the dev server sends them. The app's code stays as it is.
    -> the phrases not found yet. It must be empty after the recording: the app's words may have changed."""
    left = set(words)
    def swap(route):
        r = route.fetch(); t = r.text()
        for a, b in words.items():
            if a in t: t = t.replace(a, b); left.discard(a)
        route.fulfill(response=r, body=t)
    pg.route("**/*.copy.ts*", swap)
    return left


class Rec:
    def __init__(s, pg, size):
        s.pg, s.size = pg, size; s.imgs, s.beats, s.boxes = [], {}, {}
        pg.set_viewport_size({"width": size[0], "height": size[1]}); s.cdp = pg.context.new_cdp_session(pg); s.cdp.send("Animation.enable")
    def grab(s): return np.asarray(Image.open(io.BytesIO(s.pg.screenshot(type="png", caret="hide"))).convert("RGB"))
    def put(s, name, shots):
        """shots: [(image, seconds)]. Equal neighbours merge."""
        first, d = len(s.imgs), []
        for im, sec in shots:
            if d and np.array_equal(im, s.imgs[-1]): d[-1] += sec
            else: s.imgs.append(im); d.append(sec)
        s.beats[name] = [first, [round(x, 3) for x in d]]
    def box(s, name, loc): b = loc.bounding_box(); s.boxes[name] = [round(b[k], 1) for k in ("x", "y", "width", "height")]
    def still(s, name, wait=700): s.pg.wait_for_timeout(wait); s.put(name, [(s.grab(), .1)])
    def act(s, name, loc, do=None, settle=900, secs=.36, box=True):
        """One click: where the cursor goes, then every frame of what it starts."""
        if box: s.box(name, loc)
        s.cdp.send("Animation.setPlaybackRate", {"playbackRate": SLOW}); t0 = time.time(); (do or loc.click)()
        shots = []
        while (now := (time.time() - t0) * SLOW) < secs:
            if now >= len(shots) / 30: shots.append((s.grab(), t0 + len(shots) / 30 / SLOW))
        s.cdp.send("Animation.setPlaybackRate", {"playbackRate": 1}); s.pg.wait_for_timeout(settle)
        ends = [x[1] for x in shots[1:]] + [t0 + secs / SLOW]
        s.put(name, [(im, min(.12, (e - a) * SLOW)) for (im, a), e in zip(shots, ends)] + [(s.grab(), .1)])
    def type(s, name, loc, text, per=.085):
        s.box(name, loc); loc.click(); shots = [(s.grab(), .2)]
        for c in text: s.pg.keyboard.type(c); s.pg.wait_for_timeout(60); shots.append((s.grab(), per))
        s.pg.wait_for_timeout(500); s.put(name, shots + [(s.grab(), .1)])
    def scroll(s, name, loc, off, secs=.8):
        """Ease loc to off px from the top of the window, one frame at a time."""
        find = "e=>{let p=e.parentElement;while(p&&!(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;return p||document.scrollingElement}"
        el = loc.element_handle(); sc = el.evaluate_handle(find); a = sc.evaluate("p=>p.scrollTop"); d = el.evaluate("e=>e.getBoundingClientRect().top") - off; n = max(2, round(secs * 30)); shots = []
        for i in range(1, n + 1):
            x = i / n; k = 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
            sc.evaluate("(p,y)=>{p.scrollTop=y}", a + d * k); shots.append((s.grab(), secs / n))
        s.pg.wait_for_timeout(500); s.put(name, shots + [(s.grab(), .1)])
    def jump(s, loc, off): s.scroll("_", loc, off, .05); first = s.beats.pop("_")[0]; del s.imgs[first:]
    def out(s):
        webp = lambda im: (lambda o: (Image.fromarray(im).save(o, "WEBP", quality=91, method=6), base64.b64encode(o.getvalue()).decode())[1])(io.BytesIO())
        starts = {b[0] for b in s.beats.values()}; fr = []
        for i, im in enumerate(s.imgs):
            if i and i not in starts:
                d = (im != s.imgs[i - 1]).any(2); r, c = np.where(d.any(1))[0], np.where(d.any(0))[0]
                y0, y1, x0, x1 = r[0], r[-1] + 1, c[0], c[-1] + 1
                if (y1 - y0) * (x1 - x0) < .7 * d.size: fr.append([0, int(x0), int(y0), webp(im[y0:y1, x0:x1])]); continue
            fr.append([1, 0, 0, webp(im)])
        return dict(w=s.size[0], h=s.size[1], k=DSF, frames=fr, beats=s.beats, boxes=s.boxes)


def write(path, slug, windows):
    open(path, "w").write(f"(FW.recs = FW.recs || {{}})[{json.dumps(slug)}] = {json.dumps(windows, separators=(',', ':'))};\n")

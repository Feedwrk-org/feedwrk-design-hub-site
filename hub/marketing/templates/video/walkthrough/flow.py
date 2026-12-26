"""Do a job in the running app and record it. The film can then show only what really happened.

Every click, typed word and wait goes through Flow. It refuses to go on when a control is missing, disabled or covered,
and it logs, for each step: the control, where it is, the screen before and after, the app's requests and the words on screen.
film.py builds the film from that log, and check.py compares the two. No cursor position is ever written by hand.

    with sync_playwright() as p:
        f = Flow(page, "two-suppliers")
        f.start("/sources", "No sources yet")
        f.click("add", page.get_by_role("button", name="Add source"), until="Add a source")
        f.save("rec/two-suppliers.js")

Needs: pip install playwright pillow numpy. Run the app and the backend on this computer with made-up data (15-walkthroughs.md)."""
import base64, io, json, re, time
import numpy as np
from PIL import Image

W, H, K = 1280, 720, 1.5          # the app's window, and the scale it is recorded at: 1920 x 1080
BOXES = [(8, 520, 192, 194), (380, 630, 520, 82)]   # where the headline and caption boxes sit, in app pixels: nothing is pressed under them
SLOW, FPS = .06, 30
HIT = """(e,[x,y])=>{const t=document.elementFromPoint(x,y);return !!t&&(e===t||e.contains(t)||t.contains(e)&&t.closest('button,a,label,[role]')===e||!!(t.closest('label')&&t.closest('label').contains(e)))}"""
SCROLLER = "e=>{let p=e.parentElement;while(p&&!(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;return p||document.scrollingElement}"

MENU = """()=>Object.fromEntries([...document.querySelectorAll('aside.bg-sidebar a[href]')].filter(a=>a.offsetWidth).map(a=>[a.getAttribute('href').split('?')[0],a.innerText.trim().split('\\n')[0]]))"""
WHERE = """e=>{const t=x=>x?x.innerText.trim().split('\\n')[0]:'';const n=[...document.querySelectorAll('nav[aria-label=Breadcrumb],nav[aria-label=breadcrumb]')].find(x=>x.offsetWidth),c=n?n.innerText.split(/\\n|\\//).map(x=>x.trim()).filter(Boolean):[],h=t([...document.querySelectorAll('main h1,h1')].find(x=>x.offsetWidth));
const d=e.closest('[role=dialog],[role=alertdialog]'),m=e.closest('[role=menu]'),s=e.closest('aside.bg-sidebar');let g='';if(s){const r=e.getBoundingClientRect();for(const x of s.querySelectorAll('button')){const q=x.getBoundingClientRect();if(q.bottom<=r.top+1&&x.innerText.trim())g=t(x)}}
return {area:d?'window':m?'menu':s?'side menu':e.closest('[role=tablist],main nav')||e.getAttribute('role')==='tab'?'tabs':'page',under:d?t(d.querySelector('h2,[id$=title]')):g,crumbs:[...new Set(c)],title:h,href:e.getAttribute('href')}}"""


class Stop(Exception):
    """The app did not do what the script says. Change the script, never the film."""


class Flow:
    def __init__(s, page, name, base, ready=None, size=(W, H), k=K, boxes=BOXES, again=False):
        """a social film opens the app at 840 x 426 (16:9) or 480 x 400, k=2.5, boxes=[].
        again=True does the job a second time, without the pictures between steps: check.py --again compares the two runs"""
        s.again = again
        s.pg, s.name, s.base, s.ready, s.size, s.k, s.boxes = page, name, base, ready, size, k, boxes; s.imgs, s.log, s._req = [], [], []
        page.set_viewport_size({"width": size[0], "height": size[1]}); page.set_default_timeout(60000); s.cdp = page.context.new_cdp_session(page); s.cdp.send("Animation.enable")
        page.on("response", lambda r: s._req.append([r.request.method, re.sub(r"\?.*", "", r.url.split("/v1/")[1]), r.status]) if "/v1/" in r.url and r.request.method != "GET" else None)

    # ---- what is on screen
    def grab(s): return np.asarray(Image.open(io.BytesIO(s.pg.screenshot(type="png", caret="hide"))).convert("RGB"))
    def url(s): return re.sub(r"[0-9a-f]{8}-[0-9a-f-]{27}", ":id", s.pg.evaluate("location.pathname+location.search"))
    def text(s): return s.pg.evaluate("()=>{const o=[];const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const r=document.createRange();r.selectNode(n);const b=r.getBoundingClientRect();if(n.data.trim()&&b.width&&b.bottom>0&&b.top<innerHeight)o.push(n.data.trim())}document.querySelectorAll('input').forEach(i=>i.value&&o.push(i.value));document.querySelectorAll('select').forEach(i=>i.selectedOptions[0]&&o.push(i.selectedOptions[0].text));return o.join(' | ')}")
    def one(s, loc):
        for x in loc.all():
            if x.is_visible() and x.bounding_box(): return x
        raise Stop(f"{s.name}: control not on screen: {loc}")

    def _put(s, name, kind, shots, **more):
        first, d = len(s.imgs), []
        for im, sec in shots:
            if d and np.array_equal(im, s.imgs[-1]): d[-1] += sec
            else: s.imgs.append(im); d.append(sec)
        if any(b["name"] == name for b in s.log): raise Stop(f"two steps are called {name}")
        s.log.append(dict(name=name, kind=kind, first=first, secs=[round(x, 3) for x in d], url=s.url(), text=s.text(), **more)); print(f"  {kind:6} {name:14} {s.log[-1]['url'][:60]}", flush=True)

    def settle(s, until=None, ms=700):
        if until is not None:
            for u in until if isinstance(until, (list, tuple)) else [until]: (s.pg.get_by_text(u).first if isinstance(u, str) else u.first).wait_for(timeout=180000)
        s.pg.wait_for_load_state("domcontentloaded"); s.pg.wait_for_timeout(ms)
        if s.ready: s.ready(s.pg)

    # ---- the steps
    def start(s, path, until):
        s.pg.goto(s.base + path, wait_until="commit", timeout=180000); s.settle(until, 2500)
        if s.size[0] >= 1024 and not s.pg.evaluate(MENU): raise Stop("the side menu was not found: its markup changed. Fix MENU and WHERE before you record")
        s.pg.mouse.move(s.size[0] / 2, 6); s.pg.wait_for_timeout(300); s._put("start", "start", [(s.grab(), .1)])

    def _names(s, name, w):
        """a menu item must have one name. Read it on every page of its group: some items change their name with the state of the account"""
        if w["area"] != "side menu" or not w["href"]: return
        h = w["href"].split("?")[0]; menu = s.pg.evaluate(MENU); got = {}; tab = s.pg.context.new_page(); tab.set_viewport_size({"width": W, "height": H})
        try:
            for at in dict.fromkeys([s.pg.evaluate("location.pathname"), h] + [x for x in menu if x.split("/")[1] == "sources" or x == "/"]):
                tab.goto(s.base + at, wait_until="commit"); tab.locator(f'aside.bg-sidebar a[href^="{h}"]').first.wait_for(timeout=60000); tab.wait_for_timeout(5000); got[at] = tab.evaluate(MENU).get(h)
        finally: tab.close()
        if set(got.values()) != {menu.get(h)}: raise Stop(f"{s.name}: {name}: the menu item is called “{menu.get(h)}” here, but the app names it {got}. Take the way the app itself offers")

    def _aim(s, loc, at):
        """the point of the cursor: on the control, off its words, and not under a box or another element"""
        b = loc.bounding_box(); x, y, w, h = b["x"], b["y"], b["width"], b["height"]
        fx, fy = at or ((.5, .5) if w <= 24 else (.82, .62) if w < 320 else (.6, .6)); px, py = x + w * fx, y + h * fy
        if any(bx <= px <= bx + bw and by <= py <= by + bh for bx, by, bw, bh in s.boxes): raise Stop(f"{s.name}: the control is under a caption box, scroll first: {loc}")
        if not (0 < px < s.size[0] and 44 < py < s.size[1]): raise Stop(f"{s.name}: the control is outside the window: {loc}")
        if not loc.evaluate(HIT, [px, py]): raise Stop(f"{s.name}: something covers the control: {loc}")
        return [round(px, 1), round(py, 1)], [round(v, 1) for v in (x, y, w, h)]

    def click(s, name, loc, until=None, at=None, files=None, secs=.36, ms=900, quiet=False):
        loc = s.one(loc)
        if not loc.is_enabled(): raise Stop(f"{s.name}: {name} is disabled in the app")
        pt, box = s._aim(loc, at); label = (loc.get_attribute("aria-label") or loc.inner_text() or "").strip().split("\n")[0]; role = loc.evaluate("e=>e.getAttribute('role')||e.tagName.toLowerCase()")
        where = loc.evaluate(WHERE); s._names(name, where); el = loc.element_handle()
        s.pg.mouse.move(*pt); s.pg.wait_for_timeout(250); before, ub, s._req = s.grab(), s.url(), []
        if files:
            with s.pg.expect_file_chooser() as c: s.pg.mouse.click(*pt)
            c.value.set_files(files); s.settle(until, ms); shots = [(s.grab(), .1)]
        elif until is None and not s.again:
            s.cdp.send("Animation.setPlaybackRate", {"playbackRate": SLOW}); t0 = time.time(); s.pg.mouse.click(*pt); raw = []
            while (now := (time.time() - t0) * SLOW) < secs:
                if now >= len(raw) / FPS: raw.append((s.grab(), now))
            s.cdp.send("Animation.setPlaybackRate", {"playbackRate": 1}); s.settle(None, ms)
            shots = [(im, 1 / FPS) for im, _ in raw] + [(s.grab(), .1)]
        else: s.pg.mouse.click(*pt); s.settle(until, ms); shots = [(s.grab(), .1)]
        after = shots[-1][0]; changed = bool((before != after).any()); ok = changed or ub != s.url() or bool(s._req)
        if not ok and not quiet: raise Stop(f"{s.name}: pressing {name} changed nothing")
        bad = [r for r in s._req if r[2] >= 400]
        if bad: raise Stop(f"{s.name}: {name} failed in the app: {bad}")
        if where["area"] in ("side menu", "tabs"):
            try: now = (el.inner_text() or "").strip().split("\n")[0] if el.is_visible() else label
            except Exception: now = label
            if re.sub(r"\s*\d+$", "", now) != re.sub(r"\s*\d+$", "", label): raise Stop(f"{s.name}: {name} is called “{label}” before the press and “{now}” after it. Name and press what the viewer will find")
        s._put(name, "click", shots, where=where, label=label, role=role, point=pt, box=box, url_before=ub, requests=list(s._req), changed=changed)

    def type(s, name, loc, text, per=.085):
        loc = s.one(loc); pt, box = s._aim(loc, None); s.pg.mouse.click(*pt); shots = [(s.grab(), .25)]; s._req = []
        for c in text: s.pg.keyboard.type(c); s.pg.wait_for_timeout(60); shots.append((s.grab(), per))
        s.settle(None, 1500); s._put(name, "type", shots + [(s.grab(), .1)], label=text, role="textbox", point=pt, box=box, requests=list(s._req), changed=True)

    def scroll(s, name, loc, top, secs=.9):
        el = s.one(loc).element_handle(); sc = el.evaluate_handle(SCROLLER); a = sc.evaluate("p=>p.scrollTop"); d = el.evaluate("e=>e.getBoundingClientRect().top") - top; n = 1 if s.again else round(secs * FPS); shots = []
        for i in range(1, n + 1): x = i / n; k = 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2; sc.evaluate("(p,y)=>{p.scrollTop=y}", a + d * k); shots.append((s.grab(), secs / n))
        s.pg.wait_for_timeout(300); s._put(name, "scroll", shots + [(s.grab(), .1)])

    def wait(s, name, until, show=2.2, every=1.2):
        """the app works on its own. The film shows it faster, and must say so"""
        t0, shots = time.time(), [s.grab()]; u = until if not isinstance(until, str) else s.pg.get_by_text(until)
        while not any(x.is_visible() for x in u.all()):
            if time.time() - t0 > 400: raise Stop(f"{s.name}: waited too long for {name}")
            s.pg.wait_for_timeout(int(every * 1000)); im = s.grab()
            if not np.array_equal(im, shots[-1]): shots.append(im)
        s.settle(None, 1800); real = time.time() - t0; step = max(1, len(shots) // 8); shots = shots[::step]
        s._put(name, "wait", [(im, show / len(shots)) for im in shots] + [(s.grab(), .1)], real=round(real, 1))

    def gone(s, text): s.pg.get_by_text(text).last.wait_for(state="hidden", timeout=30000); s.pg.wait_for_timeout(300)
    def now(s, name): s.pg.wait_for_timeout(300); s._put(name, "still", [(s.grab(), .1)])
    def mark(s, name, loc, pad=(6, 4)):
        """a thing on screen now that the film may outline"""
        b = s.one(loc).bounding_box(); s.log[-1].setdefault("marks", {})[name] = [round(v, 1) for v in (b["x"] - pad[0], b["y"] - pad[1], b["width"] + 2 * pad[0], b["height"] + 2 * pad[1])]

    def save(s, path):
        webp = lambda im: (lambda o: (Image.fromarray(im).save(o, "WEBP", quality=91, method=4), base64.b64encode(o.getvalue()).decode())[1])(io.BytesIO())
        firsts = {b["first"] for b in s.log}; fr = []
        for i, im in enumerate(s.imgs):
            if i and i not in firsts:
                d = (im != s.imgs[i - 1]).any(2); r, c = np.where(d.any(1))[0], np.where(d.any(0))[0]; y0, y1, x0, x1 = r[0], r[-1] + 1, c[0], c[-1] + 1
                if (y1 - y0) * (x1 - x0) < .7 * d.size: fr.append([0, int(x0), int(y0), webp(im[y0:y1, x0:x1])]); continue
            fr.append([1, 0, 0, webp(im)])
        open(path, "w").write(f"(window.FLOWS=window.FLOWS||{{}})[{json.dumps(s.name)}]={json.dumps(dict(w=s.size[0], h=s.size[1], k=s.k, frames=fr, log=s.log), separators=(',', ':'))};\n")
        json.dump(s.log, open(re.sub(r"\.js$", ".log.json", path), "w"), indent=1, ensure_ascii=False); print("saved", path, len(fr), "frames")

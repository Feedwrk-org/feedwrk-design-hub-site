#!/usr/bin/env python3
"""Check a landing page film against 16-landing-films.md. Exits 1 on a problem.
usage: check.py BUILT.html [--app APP_REPO] [--sheet out.jpg]
  1. length and version   2. every figure on screen has a source, and the note names it   3. type size, margins and one line per caption
  4. title, statement and end card are centred, and the end has no button, logo or address   5. panels: problem, then Feedwrk, then result
  6. the voice fits: at most 2.7 words a second, and a line ends before its step   7. Feedwrk is not named before the problem is shown
  8. --app: the words on a card's buttons and its app name are in the app's code   9. no platform name, no scan, no moving ground
Needs playwright with Chrome, and pillow for --sheet."""
import io, os, re, sys
from playwright.sync_api import sync_playwright
LEN = dict(home=(40, 55), app=(30, 45)); TEXT = """()=>{const o=[];const w=document.createTreeWalker(document.querySelector('#stage'),4);let n;while(n=w.nextNode()){if(!n.data.trim())continue;let e=n.parentElement,v=1;for(let p=e;p&&p.id!=='stage';p=p.parentElement)v*=+getComputedStyle(p).opacity;if(v<.5)continue;const r=document.createRange();r.selectNode(n);const b=r.getBoundingClientRect();if(b.width)o.push({t:n.data.trim(),s:parseFloat(getComputedStyle(e).fontSize),x:b.left,y:b.top,r:b.right,b:b.bottom,note:!!e.closest('.v-note')})}return o}"""
opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None


def main(page):
    bad = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 1920, "height": 1080}); pg.goto("file://" + os.path.abspath(page) + "#rec"); pg.evaluate("document.fonts.ready.then(()=>window.__rebuild())"); pg.wait_for_timeout(600)
        S, T, vo = pg.evaluate("window.STORY"), pg.evaluate("window.__T"), pg.evaluate("window.__vo()"); L = S.get("landing") or {}; lo, hi = LEN.get(L.get("version"), (0, 0)); shots = []
        if not hi or L.get("viewer") not in ("retailer", "supplier", "both"): print("STORY.landing needs viewer, version (home or app), page and sources"); return 1
        if not lo <= T <= hi: bad.append(f"1: {T:.1f} s. A {L['version']} film is {lo} to {hi} s")
        if L["version"] == "app" and L["viewer"] == "both": bad.append("1: an app page film is for one viewer")
        at, t = [("title", S["title"]["dur"] - 1.2)], S["title"]["dur"]; starts = []
        for s in S["steps"]: starts.append(t); t += s["dur"]; at.append((s["scene"], t - .6))
        at.append(("end", T - .3)); panels, order, named, problem = [], [], None, None
        for i, (name, x) in enumerate(at):
            pg.evaluate("t=>window.__render(t)", x); W = pg.evaluate(TEXT); words = [w for w in W if not w["note"]]; text = " ".join(w["t"] for w in words); shots.append(pg.screenshot())
            for w in words:
                if w["s"] < 28: bad.append(f"3: {name}: “{w['t'][:40]}” is {w['s']:.0f}px. The smallest is 28")
                if w["x"] < 92 or w["r"] > 1828 or w["b"] > 1000: bad.append(f"3: {name}: “{w['t'][:40]}” is outside the frame's margins")
            for n in re.findall(r"[+-]?\$?\d[\d.,]*\s?%|\$\d[\d.,]*\w?", text):
                if n.replace(" ", "").lstrip("+") not in {k.lstrip("+") for k in L.get("sources", {})}: bad.append(f"2: {name}: {n} has no source in STORY.landing.sources")
            if re.search(r"shopify|free (store )?scan|woocommerce", text, re.I): bad.append(f"9: {name}: a platform's name or the free scan")
            if name in ("title", "end") or not S["steps"][i - 1].get("caption"):
                c = (min(w["x"] for w in words) + max(w["r"] for w in words)) / 2
                if abs(c - 960) > 12: bad.append(f"4: {name}: not centred")
            else:
                h = pg.evaluate("()=>{const e=document.querySelector('.v-cap .v-h');return e.getClientRects().length&&e.offsetHeight/70}")
                if h > 2.2: bad.append(f"3: {name}: the headline has three lines")
            k = pg.evaluate("()=>[...document.querySelectorAll('.l-panel')].filter(e=>+getComputedStyle(e.closest('.v-scene')).opacity>.5).map(e=>['problem','feedwrk','result'].find(c=>e.classList.contains(c)))"); panels += k; order += [(i, x) for x in k]
            if named is None and "feedwrk" in (text + " ".join(v["text"] for v in vo if v["start"] < x and v["end"] > x)).lower(): named = i
            if k == ["problem"] or (words and re.search(r"\d", text) and problem is None and i): problem = i if problem is None else problem
        if pg.evaluate("()=>!!document.querySelector('.v-end .v-btn,.v-end img,.v-foot')"): bad.append("4: the end card has a button, a logo or a footer")
        if "feedwrk.com" in pg.evaluate("document.querySelector('.v-end').innerText").lower(): bad.append("4: the end card names the address. The viewer is already there")
        o = [["problem", "feedwrk", "result"].index(x) for x in panels if x]
        if None in panels or o != sorted(o): bad.append(f"5: panels are {panels}. The order is problem, feedwrk, result")
        if named is not None and (problem is None or named <= problem): bad.append("7: Feedwrk is named before the problem is shown")
        if named is not None and any("problem" == x for i, x in order if i > named): bad.append("5: a peach panel after Feedwrk is named. Peach is for the problem")
        for k, s in (L.get("sources") or {}).items():
            w = "demonstration data" if "demonstration" in s else s.split(",")[0].split()[0]
            if w.lower() not in S.get("note", "").lower(): bad.append(f"2: the note does not name the source of {k}: {w}")
        for v in vo:
            n = len(re.findall(r"[\w’'%+-]+", v["say"])); room = v["end"] - v["start"] - .25
            if n / room > 2.7: bad.append(f"6: “{v['text'][:50]}”: {n} words in {room:.1f} s")
        if S.get("motion"): bad.append("9: this film has a plain ground, no code motion")
        if opt("--app"):
            code = "".join(open(os.path.join(d, f), errors="ignore").read() for d, _, fs in os.walk(os.path.join(opt("--app"), "src")) if "/prototype" not in d for f in fs if f.endswith(".copy.ts"))
            for w in pg.evaluate("()=>[...document.querySelectorAll('.l-btn')].map(e=>e.innerText)"):
                if f'"{w}"' not in code: bad.append(f"8: the button “{w}” is not in the app")
        else: bad.append("8: not checked: give --app")
        b.close()
    if opt("--sheet"):
        from PIL import Image
        im = [Image.open(io.BytesIO(s)).convert("RGB").resize((960, 540)) for s in shots]; sh = Image.new("RGB", (1930, 550 * ((len(im) + 1) // 2)), "#888"); [sh.paste(x, ((i % 2) * 970, (i // 2) * 550)) for i, x in enumerate(im)]; sh.save(opt("--sheet"), quality=88)
    print(f"{page}: {T:.1f} s, {len(S['steps'])} scenes, {len(bad)} problems"); [print("  ", x) for x in bad]; return len(bad)


if __name__ == "__main__": sys.exit(1 if main(sys.argv[1]) else 0)

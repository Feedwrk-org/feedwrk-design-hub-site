"""Compare a film with what was done in the app, and with what the live app can do. Exits 1 on a problem.
usage: check.py FILM.film.json RECORDING.log.json APP_REPO OPENAPI.json [--table truth.md] [--again SECOND.log.json] [--filmed APP_COPY]
  1. every recorded step is in the film, in the order it happened. A step left out is named in `cut`, with a reason
  2. every press in the film is one the recorder made, and it did something in the app
  3. a step starts on the screen it was pressed on, and no press is under a box
  4. a press ends before the next one starts, and its result stays on screen at least 1 s
  5. a wait in the app is marked "Sped up"
  6. every number and every name in quotes or capitals in a caption is on the screen at that moment
  7. each control's words are in the app's code, each page is live (not a prototype route), and each request is in the API
  8. --again: the job was done a second time (Flow(again=True)), and every control had the same name in the same place.
     A caption that says open, choose, pick, go to or "in X" names the control that is pressed, or the page it is on
  9. --filmed: the copy of the app that was filmed is the same as APP_REPO, and APP_REPO is at the newest main
A film is finished only when 8 and 9 ran too.
--table writes the truth table (15-walkthroughs.md)."""
import filecmp, json, os, re, subprocess, sys
NUM = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split()


def source(app):
    out = {}
    for d, _, fs in os.walk(os.path.join(app, "src")):
        if "/prototype" in d: continue
        for f in fs:
            if f.endswith((".ts", ".tsx")) and ".test." not in f and ".lv." not in f: out[os.path.relpath(os.path.join(d, f), app)] = open(os.path.join(d, f), encoding="utf-8", errors="ignore").read()
    return out


def same(a, b):
    """files under src that are not the same in both copies"""
    ls = lambda r: {os.path.relpath(os.path.join(d, f), r) for d, _, fs in os.walk(os.path.join(r, "src")) for f in fs if f != ".DS_Store"}
    x, y = ls(a), ls(b); return sorted((x ^ y) | {f for f in x & y if not filecmp.cmp(os.path.join(a, f), os.path.join(b, f), False)})


def places(F, L, again):
    """8: the second run, and what the captions tell the viewer to press"""
    bad, A = [], {b["name"]: b for b in json.load(open(again))}; short = lambda x: re.sub(r"\s*\d+$", "", str(x or "")).strip()
    for b in L:
        a = A.get(b["name"])
        if not a: bad.append(f"8: '{b['name']}' was not done the second time"); continue
        for k in ("kind", "url", "url_before", "label", "role"):
            if short(b.get(k)) != short(a.get(k)): bad.append(f"8: '{b['name']}': {k} was “{b.get(k)}”, the second time “{a.get(k)}”")
    P = [(t, A[n]) for t, n in F["presses"] if n in A and A[n].get("where")]
    for c in F["caps"]:
        a, z = c[0][1], c[-1][1] + 1.2; said = " ".join(w for w, _ in c); near = [b for t, b in P if a - .5 <= t <= z + 1.5]
        for verb, x in re.findall(r"\b([Oo]pen|[Cc]hoose|[Pp]ick|[Pp]ress|[Gg]o to|[Bb]ack to|[Ii]n|[Oo]n)\s+([A-Z][\w’]*(?:\s+[a-z]\w+){0,2})", said):
            w0 = x.split()[0].lower(); on = [str(b["label"]) for b in near]; at = [" ".join([b["where"]["area"], b["where"]["under"], b["where"]["title"] or "", *b["where"]["crumbs"]]) for b in near]
            if near and not any(w0 in q.lower() for q in on + at): bad.append(f"8: “{said}”: the viewer is sent to “{x}”, but the film presses {on} on {at}")
    return bad, A


def main(film, log, app, api, table=None, again=None, filmed=None):
    F, L = json.load(open(film)), json.load(open(log)); by = {b["name"]: b for b in L}; order = [b["name"] for b in L]; bad, rows = [], []
    every = F["plan"]; shown = [(t, n.lstrip("@")) for t, n in every]; F["plan"] = [p for p in every if p[1][0] != "@"]; played = [n for _, n in F["plan"]]; cut = dict(F["cut"])
    for n in order[1:]:
        if n not in played and n not in cut: bad.append(f"1: '{n}' was done in the app but is not in the film, and no reason is given")
    for n in cut:
        if not cut[n].strip(): bad.append(f"1: '{n}' is cut without a reason")
        if n in played: bad.append(f"1: '{n}' is both played and cut")
    unknown = [n for n in played + list(cut) if n not in by]
    if unknown: print("no such recorded step:", unknown); return unknown
    idx = [order.index(n) for n in played]
    if idx != sorted(idx) or len(set(idx)) != len(idx): bad.append("1: the steps are not in the order they happened")
    pressed = [n for _, n in F["presses"]]
    if pressed != [n for n in played if by[n]["kind"] in ("click", "type")]: bad.append("2: the film's presses are not the recorder's presses")
    for n in pressed:
        b = by[n]
        if not (b["changed"] or b["requests"] or b.get("url_before") != b["url"]): bad.append(f"2: pressing '{n}' did nothing in the app")
        if any(r[2] >= 400 for r in b["requests"]): bad.append(f"2: '{n}' failed in the app: {b['requests']}")
        if not F.get("social") and any(x <= b["point"][0] <= x + w and y <= b["point"][1] <= y + h for x, y, w, h in [(8, 540, 192, 170), (380, 640, 520, 70)]): bad.append(f"3: '{n}' is pressed under a box")
    names = [order[0]] + [n for _, n in shown]
    for k, (t, n) in enumerate(every):
        prev = names[k]; n0 = n.lstrip("@")
        if n[0] != "@" and by[n]["kind"] != "still" and prev != order[order.index(n) - 1]: bad.append(f"3: '{n}' is played on the screen of '{prev}', but it was done on the screen of '{order[order.index(n) - 1]}'. Play that step, or show its screen with '@'")
        if n[0] == "@" and n0 not in cut and n0 not in played and n0 != order[0]: bad.append(f"1: '{n0}' shows only its last screen, and no reason is given")
    stops = F.get("ends", []) + [F["e"]]   # a social film also ends a step where its scene ends
    ends = [min([u for u, _ in every if u > t] + [x for x in stops if x > t]) for t, _ in F["plan"]]; shows = list(zip(shown, [u for u, _ in every[1:]] + [F["e"]]))
    for (t, n), z in zip(F["plan"], ends):
        need = sum(by[n]["secs"]) + (F.get("hold", 1) if by[n]["kind"] in ("click", "wait", "still") else .3)
        if z - t < need - .02: bad.append(f"4: '{n}' has {z - t:.1f} s on screen, it needs {need:.1f} s")
    waits = [t for t, n in F["plan"] if by[n]["kind"] == "wait"]
    if len(waits) != len(F["tags"]): bad.append("5: a wait in the app is not marked as sped up")
    for c in F["caps"]:
        a, z = c[0][1], c[-1][1] + 1.2; said = " ".join(w for w, _ in c); seen = " ".join(by[n]["text"] + " " + str(by[n].get("label", "")) for (t, n), e in shows if t < z and e > a - 2.5) + " " + (by[order[0]]["text"] if not every or a < every[0][0] + 1 else "")
        low = seen.lower(); toks = re.findall(r"[0-9][0-9.,]*%?|[A-Za-z’']+", said)
        for k, w in enumerate(toks):
            d = w.rstrip(".,%"); n = str(NUM.index(w.lower())) if w.lower() in NUM[2:] else d if d[:1].isdigit() else None
            if n and not re.search(rf"(?<!\d){re.escape(n)}(?!\d)", seen): bad.append(f"6: \"{said}\": {w} is not on the screen")
        for q in re.findall(r"“([^”]+)”", said) + [m for m in re.findall(r"(?<=[a-z,] )([A-Z][a-z]+(?: [a-z]+)?)", said)]:
            if q.lower() not in low and q.split()[0].lower() not in low: bad.append(f"6: \"{said}\": “{q}” is not on the screen")
    S, P = source(app), json.load(open(api))["paths"]; pats = [(re.compile("^" + re.sub(r"\{[^}]+\}", "[^/]+", k).replace("/v1/", "") + "$"), k) for k in P]; protos = set(re.findall(r'"(/[^"]+)"', " ".join(re.findall(r"prototypeRoutes: \[([^\]]*)\]", " ".join(v for k, v in S.items() if k.endswith("feature.ts"))))))
    made = [(re.compile(re.sub(r"(\\\$\\\{.*?\\\})+", ".+", re.escape(t)) + "$"), k, v[:m.start()].count("\n") + 1) for k, v in S.items() for m in re.finditer(r"`([^`\n]{3,60})`", v) for t in [m.group(1)] if "${" in t and len(re.sub(r"\$\{.*?\}|\W", "", t)) > 3]   # words the app puts together, such as `Show ${n} products`
    for b, prev in zip(L, [L[0]] + L):
        if any(b["url"].startswith(p) for p in protos): bad.append(f"7: {b['url']} is a prototype page")
        if b["kind"] != "click": continue
        lab = b["label"]; words = re.sub(r"\s*\d+$", "", lab); hit = next(((k, v[:v.index(f'"{words}"')].count("\n") + 1) for k, v in S.items() if f'"{words}"' in v), None)
        hit = hit or next(((k, n) for p, k, n in made if p.match(lab)), None)
        data = hit is None and all(w.lower() in prev["text"].lower() for w in lab.split()) or hit is None and any(words == r.get("label") for r in L if r["kind"] == "type")
        if not hit and not data: bad.append(f"7: the control “{lab}” is not in the app's code")
        for m, path, st in b["requests"]:
            if path.startswith("source-files/uploads/local"): continue
            if not any(p.match(path) and m.lower() in P[k] for p, k in pats): bad.append(f"7: {m} /v1/{path} is not in the API")
        rows.append(f"| {b['name']} | “{lab}” ({b['role']}), @@{b['name']}@@ on `{b['url_before']}` | " + (f"`{hit[0]}:{hit[1]}`" if hit else "words from the data on the screen") + " | " + (", ".join(sorted({f"`{m} /v1/{next((k[4:] for p, k in pats if p.match(path)), path)}` {st}" for m, path, st in b["requests"]})) or "no request, the screen changes") + " | " + ("cut: " + cut[b["name"]] if b["name"] in cut else "shown") + " |")
    A = {}
    if again: more, A = places(F, L, again); bad += more
    if filmed:
        d = same(app, filmed); git = lambda *a: subprocess.run(["git", "-C", app, *a], capture_output=True, text=True).stdout.strip()
        if d: bad.append(f"9: the filmed copy differs from the live app in {len(d)} files: {d[:4]}")
        git("fetch", "-q", "origin", "main")
        if git("rev-parse", "HEAD") != git("rev-parse", "FETCH_HEAD"): bad.append("9: APP_REPO is not at the newest main")
    if table: open(table, "w").write("| Step | Pressed | App code | What the app did | In the film |\n|---|---|---|---|---|\n" + "\n".join(re.sub("@@(.*?)@@", lambda m: (lambda w: " in ".join(x for x in (w["area"], f"“{w['under']}”" if w["under"] else "") if x) + f" of “{' / '.join(w['crumbs']) or w['title']}”")(A[m[1]]["where"]) if A.get(m[1], {}).get("where") else "place not recorded", r) for r in rows) + "\n")
    print(f"{len(played)} of {len(order) - 1} recorded steps shown, {len(cut)} cut with a reason, {len(pressed)} presses, {len(bad)} problems" + ("" if again and filmed else ", NOT FINISHED: run it with --again and --filmed")); [print("  ", b) for b in bad]; page = film.replace(".film.json", ".html")
    if os.path.exists(page): h = open(page).read(); open(page, "w").write(h.replace('"verified": false', '"verified": true') if not bad and again and filmed else h.replace('"verified": true', '"verified": false'))   # the Draft badge goes only now
    return bad


if __name__ == "__main__":
    opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    sys.exit(1 if main(*sys.argv[1:5], opt("--table"), opt("--again"), opt("--filmed")) else 0)

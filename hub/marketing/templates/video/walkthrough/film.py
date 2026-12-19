"""Build a walkthrough or tutorial page from a recording made with flow.py.

A film is a list of parts. Each part has a label, a headline, its captions and the recorded steps it plays:
    dict(label="Step 1 of 4", head="Go to Prices", say=[(0, "Open the retailer's feed.")], play=[("nordhem", 2.6), ("prices", 5)], mark=[("new", 4, 7)], dur=7)
A time is in seconds from the start of the part. The cursor goes to the place the recorder pressed, and presses at that time:
there is no way to place it by hand. Every frame says "Draft" until check.py passes. cut=[("b-answers", "the same steps as for Bramble")] names recorded steps the film leaves out, and why.
After a cut, ("@b-answers", 0) shows the screen that step ended on, without its press, so the next press starts on the right screen."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.dirname(HERE)
CURSOR = '<svg width="24" height="24" viewBox="0 0 26 26"><path d="M3 2 L3 21 L8.2 16.4 L11.6 24 L15 22.5 L11.7 15 L18.6 15 Z" fill="#18181b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
MOVE, PRESS = .8, .15   # the cursor's trip, and how long after the press its result shows


def words(t, s):
    """each word's time at speaking pace, so a voice can follow later"""
    o, x = [], t
    for w in s.split(): o.append([w, round(x, 2)]); x += .17 + .037 * len(w) + (.22 if w[-1] in ".,?!" else 0)
    return o


def build(film, rec, out):
    log = json.load(open(rec.replace(".js", ".log.json"))); by = {b["name"]: b for b in log}; t = title = film.get("title_dur", 3.6)
    plan, heads, caps, marks, acts, pts, tags = [], [], [], [], [], [], []; last = log[0]["name"]
    for n, p in enumerate(film["parts"]):
        heads.append([round(t, 2), p["label"], p["head"]]); caps += [words(t + a + .2, s) for a, s in p["say"]]
        for name, at in p["play"]:
            T = t + at
            if name[0] == "@": plan.append([round(T, 3), name]); last = name[1:]; continue
            b = by[name]
            if b["kind"] in ("click", "type"): i = f"q{len(pts)}"; pts.append(f'<i id="{i}" style="left:{b["point"][0]}px;top:{b["point"][1]}px"></i>'); acts.append(dict(part=n, at=at, id=i, name=name)); T += PRESS
            if b["kind"] == "wait": tags.append([round(T, 2), round(T + sum(b["secs"]) + .4, 2)])
            plan.append([round(T, 3), name]); last = name
        for name, a, z in p.get("mark", []): box = next(b["marks"][name] for b in reversed(log[:log.index(by[p.get("on", p["play"][-1][0].lstrip("@") if p["play"] else last)]) + 1]) if name in b.get("marks", {})); marks.append([box, round(t + a, 2), round(t + z, 2)])
        t += p["dur"]
    end = t; story = dict(kind="walkthrough", theme="light", motion=film["motion"], truth=dict(verified=False, checkedAt=film["checked"], rows=[]), title=dict(dur=title), app=dict(w=1280, h=720, scale=1.5, top=0), steps=[], end=dict(dur=film.get("end_dur", 4)))
    for n, p in enumerate(film["parts"]):
        A = []
        for a in [a for a in acts if a["part"] == n]: A += [dict(do="move", to="#" + a["id"], at=max(0, a["at"] - MOVE), dur=min(MOVE, a["at"]) or .01, dy=.01), dict(do="click", at=a["at"])]
        story["steps"].append(dict(screen="rec", dur=p["dur"], actions=A))
    data = dict(plan=plan, heads=heads, caps=caps, marks=marks, tags=tags, a=title, e=round(end, 3), start=log[0]["name"])
    page = open(os.path.join(HERE, "film.html")).read()
    for k, v in dict(KICK=film["kicker"], H1=film["h1"], SUB=film["sub"], TITLE=film["h1"].replace("<br>", " "), PTS="".join(pts), CURSOR=CURSOR, STORY=json.dumps(story), DATA=json.dumps(data, ensure_ascii=False), NAME=json.dumps(film["rec"]), REC=os.path.relpath(rec, os.path.dirname(out))).items(): page = page.replace(f"%%{k}%%", v)
    src = out.replace(".html", ".src.html"); open(src, "w").write(page); subprocess.run([sys.executable, os.path.join(KIT, "build.py"), src, out], check=True, stdout=subprocess.DEVNULL); os.remove(src)
    json.dump(dict(data, parts=film["parts"], cut=film.get("cut", []), rec=film["rec"], presses=[[round(title + sum(q["dur"] for q in film["parts"][:a["part"]]) + a["at"], 2), a["name"]] for a in acts]), open(out.replace(".html", ".film.json"), "w"), ensure_ascii=False, indent=1)
    print("built", out, round(end + story["end"]["dur"], 1), "s")

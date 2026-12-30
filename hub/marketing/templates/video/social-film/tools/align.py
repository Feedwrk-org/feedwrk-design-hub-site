"""Re-time a film's captions from its voice track and write the warp table (see Social films › Voice timing).
usage: python align.py FILM_DIR SLUG AUDIO WHISPER.json OUT.json
  WHISPER.json: whisper-cli -m ggml-base.en.bin -dtw base.en -nfa -ojf -of WHISPER AUDIO.wav   (16 kHz mono wav)
  OUT.json: {"caps": [...], "warp": [[voice_t, scene_t], ...]}; paste both into films/SLUG.js.
Word times come from whisper's DTW token times (its plain timestamps drift by up to 3 s);
each sentence start snaps to a real speech onset in the audio. Needs node, ffmpeg, numpy."""
import json, re, subprocess, difflib, sys, numpy as np
film_dir, slug, audio, whisper, out = sys.argv[1:6]
dump = """const fs=require('fs');let F;global.FW={film:f=>F=f};require('vm').runInThisContext(fs.readFileSync(process.argv[1]+'/films/'+process.argv[2]+'.js','utf8'));console.log(JSON.stringify({T:F.T,caps:F.caps,warp:F.warp||null}))"""
F = json.loads(subprocess.run(["node", "-e", dump, film_dir, slug], capture_output=True, text=True, check=True).stdout)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
words = []
for seg in json.load(open(whisper))["transcription"]:
    for tk in seg["tokens"]:
        tx = tk["text"]
        if tx.startswith("[") or tk["t_dtw"] < 0 or not norm(tx): continue
        if tx.startswith(" ") or not words: words.append([norm(tx), tk["t_dtw"] / 100 - 0.1])
        else: words[-1][0] += norm(tx)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-af", "highpass=f=250,lowpass=f=3500", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; h = 160; n = len(x) // h
db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-6); on = db > np.percentile(db, 50) + 4
onsets = [i / 100 for i in range(20, n) if on[i] and not on[i - 20:i].any()]
offs = [i / 100 for i in range(1, n - 20) if on[i - 1] and not on[i:i + 20].any()]
W = F["warp"]   # a film aligned before keeps its scene times: map its old voice times back first
scene_t = (lambda v: float(np.interp(v, [a for a, _ in W], [b for _, b in W]))) if W else (lambda v: v)
cw = [(ci, wi, norm(w[0]), scene_t(w[1])) for ci, c in enumerate(F["caps"]) for wi, w in enumerate(c[2])]
sm = difflib.SequenceMatcher(None, [c[2] for c in cw], [w[0] for w in words], autojunk=False); t = [None] * len(cw)
for op, a0, a1, b0, b1 in sm.get_opcodes():
    if op == "equal":
        for k in range(a1 - a0): t[a0 + k] = words[b0 + k][1]
    elif op == "replace" and b1 > b0:
        for k in range(a0, a1): t[k] = words[b0 + min(k - a0, b1 - b0 - 1)][1]
idx = [i for i, v in enumerate(t) if v is not None]
for i in range(len(t)):
    if t[i] is None:
        p = max([j for j in idx if j < i], default=None); q = min([j for j in idx if j > i], default=None)
        t[i] = t[q] - .3 * (q - i) if p is None else t[p] + .3 * (i - p) if q is None else t[p] + (t[q] - t[p]) * (i - p) / (q - p)
for i, (ci, wi, _, _) in enumerate(cw):
    if wi == 0:
        near = [o for o in onsets if t[i] - .4 <= o <= t[i] + .12]
        if near: t[i] = min(near, key=lambda o: abs(o - t[i]))
for i in range(1, len(t)): t[i] = max(t[i], t[i - 1] + .05)
caps = []; k = 0
for c in F["caps"]:
    ws = [[w[0], round(t[k + j], 2)] for j, w in enumerate(c[2])]; k += len(c[2]); caps.append([ws[0][1], None, ws])
for ci, c in enumerate(caps):
    last = c[2][-1][1]; nxt = caps[ci + 1][0] if ci + 1 < len(caps) else F["T"]
    end = min([o for o in offs if o > last + .1], default=last + .8) + .45
    c[1] = round(min(nxt, max(end, last + .7), F["T"]), 2)
warp = [[0, 0], [2.25, 2.25]]
for i, (_, _, _, old) in enumerate(cw):
    if t[i] > warp[-1][0] + .25 and old > warp[-1][1] + .25: warp.append([round(t[i], 2), round(old, 2)])
if warp[-1][0] < F["T"] - .3 and warp[-1][1] < F["T"] - .3: warp.append([F["T"], F["T"]])
json.dump({"caps": caps, "warp": warp}, open(out, "w"))
dev = [round(a - b, 2) for a, b in warp[2:-1]] or [0]
print(f"{slug}: {len(cw)} words, {len(idx)} matched, voice vs scene time {min(dev)} to {max(dev)} s")

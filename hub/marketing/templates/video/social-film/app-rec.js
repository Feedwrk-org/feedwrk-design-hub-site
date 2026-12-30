/* The app window: plays a recording of the real app inside a film, drawn from time alone.
   tools/record_app.py writes films/rec/<slug>.js. It holds one recording per window: t for 9:16 and 4:5, w for 16:9.
     scene.html   FW.appHtml
     scene.build  fig => FW.appLoad("<slug>", fig)
     scene.render (t, K, fig) => FW.appDraw(t, K, fig, spec)
   spec: start  the beat already over when the scene opens, shown at its last frame
         play   [[beat, t0], ...]                a stretch of the recording, from t0. It then holds its last frame
         cur    [[box, t0, press], ...]          the cursor reaches a control at t0, and presses it if press is true.
                                                 With null as the box it leaves
         ring   [[box, t0, t1], ...]             a ring around something nobody clicks
         zoom   [[box or null, t0, size], ...]   zoom in on a box, or back out
   Any row may end with "t" or "w": then only that window uses it. Load after engine.js. */
(function () {
  "use strict";
  const CUR = '<svg class="cur" viewBox="0 0 24 24"><path d="M4 2l15 11.5-6.6.9 3.8 7-2.9 1.5-3.7-7L4 20.5z" fill="#18181b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const MOVE = .55, ZOOM = .7, RING = .3, mine = (rows, v) => (rows || []).filter(r => { const z = r[r.length - 1]; return z !== "t" && z !== "w" || z === v; });
  FW.appHtml = ["t", "w"].map(v => `<div class="app ${v}"><div class="pan"><canvas></canvas><i class="ring"></i><i class="rip"></i>${CUR}</div></div>`).join("");
  FW.recs = FW.recs || {}; const loading = {};

  function load(slug) {
    return loading[slug] = loading[slug] || new Promise((ok, no) => { if (FW.recs[slug]) return ok(); const s = document.createElement("script"); s.src = `films/rec/${slug}.js`; s.onload = ok; s.onerror = no; document.head.append(s); })
      .then(() => { if (!FW.recs[slug]) fromFlow(slug); }).then(() => Promise.all(Object.values(FW.recs[slug]).flatMap(r => r.frames.map(f => { const i = new Image(); i.src = "data:image/webp;base64," + f[3]; f[3] = ""; f.img = i; return i.decode(); }))));
  }
  /* a recording made with walkthrough/flow.py: its steps become beats, and the place of each press a point */
  function fromFlow(slug) {
    const one = r => { const beats = {}, boxes = {}; r.log.forEach(b => { beats[b.name] = [b.first, b.secs]; beats["@" + b.name] = [b.first + b.secs.length - 1, [.1]]; if (b.point) boxes[b.name] = b.point; for (const [n, x] of Object.entries(b.marks || {})) boxes["mark " + n] = x; }); return { w: r.w, h: r.h, k: r.k, frames: r.frames, beats, boxes }; };
    FW.recs[slug] = { w: one(window.FLOWS[slug]) }; if (window.FLOWS[slug + "-t"]) FW.recs[slug].t = one(window.FLOWS[slug + "-t"]);
  }
  /* a scene that plays steps of such a recording. The cursor and its presses come from the recording: there is no way to place them by hand.
       from  the step whose last screen the scene opens on
       play  [[step, t0], ...]   the press shows at t0 and its result .15 s later. "@step" shows that step's last screen without a press
       mark  [[mark, t0, t1], ...]
     walkthrough/social-check.cjs and check.py compare it with the recording */
  FW.PRESS = .15; FW.flow = (id, a, b, head, rec, spec) => ({ id, a, b, head, w: 960, h: 800, w16: 1400, h16: 710, flow: { rec, ...spec }, html: FW.appHtml + '<div class="sped">Sped up</div>',
    build(fig) { FW.appLoad(rec, fig); },
    render(t, K, fig) {
      if (!fig.dataset.ready) return; const log = window.FLOWS[rec].log, by = n => log.find(x => x.name === n), press = n => n[0] !== "@" && by(n).point;
      const cur = []; spec.play.forEach(([n, t0], i) => { if (!press(n)) return; cur.push([n, t0, true]); const next = spec.play.slice(i + 1).find(([m]) => press(m)); if (!next || next[1] - t0 > 1.6) cur.push([null, t0 + .5]); });
      FW.appDraw(t, K, fig, { start: "@" + spec.from, play: spec.play.map(([n, t0]) => [n, press(n) ? t0 + FW.PRESS : t0]), cur, ring: (spec.mark || []).map(([n, x, y]) => ["mark " + n, x, y]) });
      const s = spec.play.filter(([n]) => n[0] !== "@" && by(n).kind === "wait").map(([n, t0]) => [t0, t0 + by(n).secs.reduce((p, q) => p + q, 0) + .3]);
      K.$(".sped", fig).style.opacity = Math.max(0, ...s.map(([x, y]) => Math.min(K.lin(t, x, x + .15), 1 - K.lin(t, y, y + .2)))).toFixed(3);
    } });
  FW.appLoad = (slug, fig) => { fig.dataset.rec = slug; (FW.wait = FW.wait || []).push(load(slug).then(() => { fig.dataset.ready = 1; })); };

  /* frames are patches on the one before; a key frame starts over */
  function show(cv, r, n) {
    if (cv.width !== r.w * r.k) { cv.width = r.w * r.k; cv.height = r.h * r.k; cv.at = -1; }
    if (cv.at === n) return;
    let k = n; while (!r.frames[k][0]) k--;
    const c = cv.getContext("2d"); for (let i = cv.at >= k && cv.at < n ? cv.at + 1 : k; i <= n; i++) c.drawImage(r.frames[i].img, r.frames[i][1], r.frames[i][2]);
    cv.at = n;
  }
  const last = r => b => r.beats[b][0] + r.beats[b][1].length - 1;

  FW.appDraw = (t, K, fig, spec) => {
    if (!fig.dataset.ready) return;
    for (const v of ["t", "w"]) {
      const win = K.$(".app." + v, fig); if (!win.offsetWidth || !FW.recs[fig.dataset.rec][v]) continue;
      const r = FW.recs[fig.dataset.rec][v], W = win.offsetWidth, H = win.offsetHeight, z = W / r.w, box = b => r.boxes[b].map(x => x * z), mid = b => { if (r.boxes[b].length === 2) return box(b); const [x, y, w, h] = box(b); /* the point of the cursor: the choice itself on a tall card, and clear of the words on a button or a field */
        return h > 120 * z ? [x + 25 * z, y + 25 * z] : w > 250 ? [x + w * .6, y + h * .55] : w > 70 * z ? [x + w * .84, y + h * .6] : [x + w / 2, y + h * .55]; };
      let n = last(r)(spec.start); for (const [b, t0] of mine(spec.play, v)) if (t >= t0) { let s = t - t0, i = 0; const d = r.beats[b][1]; while (i < d.length - 1 && s >= d[i]) s -= d[i++]; n = r.beats[b][0] + i; }
      show(K.$("canvas", win), r, n);

      const cur = K.$(".cur", win), rip = K.$(".rip", win), C = mine(spec.cur, v); let x = W * .62, y = H * 1.06, p = 0, on = 0;
      C.forEach(([b, t0, press]) => { if (!b) { on *= 1 - K.lin(t, t0, t0 + .25); return; } on += (1 - on) * K.lin(t, t0 - MOVE, t0 - MOVE + .2); const k = K.ease(K.lin(t, t0 - MOVE, t0)), [bx, by] = mid(b); x += (bx - x) * k; y += (by - y) * k;
        if (press === true && t >= t0) { const q = K.lin(t, t0, t0 + .45); if (q < 1) p = q; } });
      cur.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(p && p < .45 ? .9 : 1)})`; cur.style.opacity = on.toFixed(3);
      rip.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(.4 + .9 * K.eo(p)).toFixed(3)})`; rip.style.opacity = p ? (1 - p).toFixed(3) : 0;

      /* the outline glides from one control to the next and always takes RING seconds, like FW.ring */
      const ring = K.$(".ring", win); let g = null, shown = 0;
      mine(spec.ring, v).forEach(([b, t0, t1]) => { const k = K.ease(K.lin(t, t0 - RING * .7, t0 + RING * .3)); if (!k) return; const to = box(b); g = shown < .01 ? to : g.map((q, i) => q + (to[i] - q) * k); shown += (1 - shown) * k; shown *= 1 - K.ease(K.lin(t, t1, t1 + RING)); });
      ring.style.opacity = shown.toFixed(3); if (g) Object.assign(ring.style, { left: g[0] - 7 + "px", top: g[1] - 7 + "px", width: g[2] + 14 + "px", height: g[3] + 14 + "px" });

      let s = 1, px = 0, oy = H / 2;   // px: how far the picture has to move left. It moves only as far as the control needs, so labels keep their first letters
      mine(spec.zoom, v).forEach(([b, t0, size]) => { const k = K.ease(K.lin(t, t0, t0 + ZOOM)), by = b ? mid(b)[1] : oy, g = b ? box(b) : null, need = g ? Math.max(0, (g[0] + Math.min(g[2], W * .42)) * size + 70 - W) : 0; s += ((b ? size : 1) - s) * k; px += (need - px) * k; oy += (by - oy) * k; });
      const tx = Math.min(0, Math.max(W - W * s, -px)), ty = Math.min(0, Math.max(H - H * s, H / 2 - oy * s));
      K.$(".pan", win).style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
    }
  };
})();

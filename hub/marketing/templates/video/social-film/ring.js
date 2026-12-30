/* The one blue outline of a film. It marks what the voice names, and there is never more than one on screen.
     FW.ring(t, K, fig, rows, [padX, padY])
     rows: [[target, when], ...]   target: a selector in the figure, "a | b" for one box around both, or null to leave
   It arrives on the spoken word (when) and always takes MOVE seconds: to fade in, to glide to the next target, to leave. */
(function () {
  "use strict";
  const MOVE = FW.RING = .3;
  const one = (K, fig, sel) => { const el = K.$(sel, fig); if (!el) throw Error("ring: no " + sel); let x = 0, y = 0, e = el;
    while (e && e !== fig) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; if (e && e !== fig) { x += e.clientLeft; y += e.clientTop; } } return [x, y, x + el.offsetWidth, y + el.offsetHeight]; };
  const box = (K, fig, s, p) => { const b = s.split("|").map(q => one(K, fig, q.trim())); return [Math.min(...b.map(q => q[0])) - p[0], Math.min(...b.map(q => q[1])) - p[1], Math.max(...b.map(q => q[2])) + p[0], Math.max(...b.map(q => q[3])) + p[1]]; };
  FW.ring = (t, K, fig, rows, pad = [16, -8]) => {
    let el = K.$(".fw-ring", fig); if (!el) { el = document.createElement("i"); el.className = "fw-ring"; fig.append(el); }
    let b = null, on = 0;
    for (const [s, when, p] of rows) { const k = K.ease(K.lin(t, when - MOVE * .7, when + MOVE * .3)); if (!k) break;
      if (!s) { on *= 1 - k; continue; }
      const to = box(K, fig, s, p || pad); b = on < .01 ? to : b.map((v, i) => v + (to[i] - v) * k); on += (1 - on) * k; }
    el.style.opacity = on.toFixed(3);
    if (b) Object.assign(el.style, { left: b[0].toFixed(1) + "px", top: b[1].toFixed(1) + "px", width: (b[2] - b[0]).toFixed(1) + "px", height: (b[3] - b[1]).toFixed(1) + "px" });
  };
})();

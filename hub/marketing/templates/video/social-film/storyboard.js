/* Storyboard frames for social films, drawn with the film engine's own layout table and styles.
   A storyboard entry is the film itself plus a few words-only fields, so an approved storyboard
   becomes films/<slug>.js by adding build() / render(), caps and warp:
     problem            one or two sentences: whose problem, what it costs them
     open.motion        optional: what moves in the opening. Its line is also the spoken line
     scene.vo           the spoken sentences of that scene, as a list
     scene.cap          which of them the frame shows (default: the last)
     scene.motion       what moves, and on which word
     hero.vo, outro.vo  only with the older framing: the spoken sentences, as a list
   A scene's h may be left out here: it is measured, and shown under the frame for the film file.
   Load engine.css, openings.css, storyboard.css, engine.js, openings.js, the entries (FW.film({...})), this file, then
   Storyboard.boot({ img: "img/", icons: "i/" }). */
(function () {
  "use strict";
  const WPS = 2.5;                       // the voice reads about 2.5 words a second (Voiceover)
  const FREE = { "9x16": [250, 340] };   // top and bottom the apps cover (Formats and export › Story)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const words = v => v.join(" ").split(/\s+/).filter(Boolean).length;
  const strip = h => h.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "");
  let F = "9x16", P = { img: "img/", icons: "i/" };

  const cap = s => { const w = s.split(" "); return `<div class="cap">${w.map((x, k) => `<span${k === w.length - 1 ? ' class="on"' : ""}>${x}</span>`).join(" ")}</div>`; };
  const frame = inner => `<div class="sb-fr"><div class="stage">${inner}<div class="sb-safe" data-e="0"></div><div class="sb-safe" data-e="1"></div>${inner.includes(`class="cap"`) ? `<div class="sb-band"></div>` : ""}</div></div>`;
  const panel = (a, b, name, inner, vo, motion, speak = true) => { const n = vo ? words(vo) : 0, need = n / WPS, long = speak && need > b - a;
    return `<article class="sb-p">${frame(inner)}<span class="sb-t">${a.toFixed(1)} to ${b.toFixed(1)} s</span><h3>${name}</h3>
      ${vo ? `<p>“${vo.join(" ")}”</p>` : ""}${motion ? `<p class="sb-m">${motion}</p>` : ""}${long ? `<p class="sb-warn">${n} words need ${need.toFixed(1)} s. Cut words or give the scene more time.</p>` : ""}<p class="sb-warn" data-cap hidden>The caption runs over two lines.</p></article>`; };

  /* what the board says about each card around the scenes: its name, the spoken sentences, which one is captioned, the motion */
  const CARD = {
    open: f => ({ name: "Opening", vo: [strip(f.open.line)], motion: f.open.motion }),
    end: f => ({ name: "End card", motion: `No voice. Held for ${(f.T - f.end.a).toFixed(1)} s while the image pushes in slowly, 100 to 105%.` }),
    intro: () => ({ name: "Logo", motion: "No voice." }),
    hero: f => { const vo = f.hero.vo || [strip(f.hero.title)]; return { name: "Title card", vo, cap: vo[0], motion: "The image pushes in slowly, 100 to 105%." }; },
    outro: f => ({ name: "End card", vo: f.outro.vo, cap: f.outro.vo.at(-1), motion: "Same push-in on the “after” image." })
  };

  function film(f) {
    const { first, last } = FW.framing(f, P), said = [...first, ...last].flatMap(c => CARD[c.id](f).vo || []);
    const cards = list => list.map(c => { const d = CARD[c.id](f); return panel(c.a, Math.min(c.b, f.T), d.name, c.under + c.html + (d.cap ? cap(d.cap) : ""), d.vo, d.motion); }).join("");
    return `<section class="sb-film" id="${f.slug}"${f.grid ? " data-grid" : ""}><div class="sb-w"><h2>${f.title}</h2>
      <p class="sb-meta">${f.T.toFixed(0)} s, ${f.scenes.length} scenes, ${words([...said, ...f.scenes.flatMap(s => s.vo)])} spoken words, “${f.img}” images</p><p>${f.problem}</p>
      <div class="sb-strip" tabindex="0" aria-label="Frames of ${f.title}">
      ${cards(first)}
      ${f.scenes.map(s => panel(s.a, s.b, s.head ? strip(s.head) : "Statement", `${s.head ? `<div class="head">${s.head}</div>` : ""}<div class="fig" data-w="${s.w}" data-h="${s.h || ""}" data-w16="${s.w16 || s.w}" data-h16="${s.h16 || s.h || ""}">${s.html}</div>${cap(s.vo[s.cap ?? s.vo.length - 1])}`, s.vo, s.motion)).join("")}
      ${cards(last)}
      </div></div></section>`;
  }

  /* an opening and an end card are shown as they stand at one moment, drawn by the engine */
  function still() {
    FW.films.forEach(f => { const { first, last } = FW.framing(f, P), st = $$(`[id="${f.slug}"] .stage`);
      [...first.map((c, i) => [c, st[i]]), ...last.map((c, i) => [c, st[st.length - last.length + i]])].forEach(([c, el]) => { if (c.still != null) c.render(c.still, el); }); });
  }

  /* the engine places the cards; heading, figure and caption use the same sums as its layout() */
  function layout() {
    const l0 = FW.formats[F], k = (F === "16x9" ? 440 : 270) / l0.W, root = document.documentElement.style;
    root.setProperty("--fw", l0.W * k + "px"); root.setProperty("--fh", l0.H * k + "px");
    $$(".sb-fr .stage").forEach(st => {
      if (st.closest("[data-grid]")) st.dataset.grid = "1";
      const l = FW.table(F, st);
      st.style.cssText = `width:${l.W}px;height:${l.H}px;transform:scale(${k})`;
      FW.place(st, F, P.img);
      $$(".head", st).forEach(e => e.style.top = l.head + "px");
      const [x0, y0, x1, y1] = l.fig;
      $$(".fig", st).forEach(f => { const wide = F === "16x9", w = +(wide ? f.dataset.w16 : f.dataset.w); f.style.width = w + "px"; const h = +(wide ? f.dataset.h16 : f.dataset.h) || Math.max(...[...f.children].map(c => c.offsetTop + c.offsetHeight));
        const s = Math.min((x1 - x0) / w, (y1 - y0) / h, 1.15); f.style.height = h + "px"; f.title = `w ${w}, h ${h}`;
        f.style.transform = `translate(${x0 + (x1 - x0 - w * s) / 2}px,${y0 + (y1 - y0 - h * s) / 2}px) scale(${s})`; });
      const c = st.querySelector(".cap");
      if (c) { const lh = Math.round(l.capS * 1.28); c.style.cssText = `font-size:${l.capS}px;line-height:${lh}px;max-width:${l.capW + 68}px;left:0;top:0`;
        const w = c.offsetWidth, h = c.offsetHeight; c.style.left = (l.W - w) / 2 + "px"; c.style.top = l.cap - h / 2 + "px";
        st.closest(".sb-p").querySelector("[data-cap]").hidden = h <= 2 * lh + 46; 
        const b = st.querySelector(".sb-band"), bh = 2 * lh + 44; b.style.top = l.cap - bh / 2 + "px"; b.style.height = bh + "px"; }
      const free = l.free || FREE[F] || [0, 0];
      $$(".sb-safe", st).forEach((e, i) => { e.style.height = free[i] + "px"; e.style[i ? "bottom" : "top"] = 0; });
    });
  }

  function boot(opt) {
    Object.assign(P, opt || {});
    const css = document.createElement("style"); css.textContent = FW.films.map(f => f.css || "").join("\n"); document.head.appendChild(css);
    document.getElementById("board").innerHTML = `<div class="sb-bar"><div class="sb-w"><nav class="sb-nav" aria-label="Films">${FW.films.map(f => `<a href="#${f.slug}">${f.title}</a>`).join("")}</nav>
      <div class="sb-ctl" role="group" aria-label="Format">${[["9x16", "9:16"], ["4x5", "4:5"], ["16x9", "16:9"]].map(([v, n]) => `<button type="button" data-f="${v}" aria-pressed="${v === F}">${n}</button>`).join("")}<button type="button" id="sb-safe" aria-pressed="false">Safe areas</button></div></div></div>` + FW.films.map(film).join("");
    $$("[data-f]").forEach(b => b.onclick = () => { F = b.dataset.f; $$("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); layout(); });
    const sf = document.getElementById("sb-safe"); sf.onclick = () => sf.setAttribute("aria-pressed", document.body.classList.toggle("sb-on"));
    still(); layout(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
    const e = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView();
  }
  window.Storyboard = { boot };
})();

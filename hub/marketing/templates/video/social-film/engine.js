/* Feedwrk code films: one engine for every film, in 9:16, 4:5 and 16:9.
   Every frame is drawn from the time alone, so the page plays live (in step with the film's
   voice track) and records frame by frame to MP4 with the same result.

   A film registers itself with FW.film({...}) from films/<slug>.js:
     slug, title, T (length in s), img (image prefix in img/), caps ([[start, end, [[word, start], ...]], ...])
       a film without a voice writes caps: FW.say([[start, "The sentence."], ...], T)
     the standard framing:
     open:  { b, line, art }              the opening, 0 to b: the large line over a moving picture of the problem.
                                          art is a key of FW.openings (openings.js), or an object of the same shape
     end:   { a }                         the end card over the outro image, to the end. Its content is fixed.
                                          demo: true, for an advert, shows "Book a demo" in place of the slogan
     or the older one, which the sample film still uses:
     intro: { tag }                       the line under the logo, 0 to 2.25 s
     hero:  { a, b, title, sub }          the title card over the hero image
     outro: { a, title, sub }             the end card over the outro image, to the end
     scenes: [{ id, a, b, head, w, h, html, build(fig, K), render(t, K, fig) }]
       head  the scene heading (HTML allowed), w x h the figure's own size in px,
       html  the figure, build() runs once after it is placed, render() every frame.
     css   optional: styles only this film uses
     grid  true for every new film: it uses the Grid table (G below). Approved films leave it out
   A film that loads something itself, such as a recording (app-rec.js), adds its promise to FW.wait: recording starts after it.
   Every spoken sentence has its caption, over the opening and the end card too. Their pictures leave the caption band free.
   When the voice goes on over the end card, its address moves up under the slogan (end.talk).
   K is the kit: { $, $$, lin, eo, ease, rv, draw, wire, fade }.

   URL #rec-<slug>-<fmt> shows one film in one format at full size with no player, for recording:
   window.__ready, window.__T and window.__render(t). */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const lin = (t, a, b) => cl((t - a) / (b - a));
  const eo = x => 1 - (1 - cl(x)) ** 3;
  const ease = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2; };
  const NS = "http://www.w3.org/2000/svg";

  /* reveal: fade in and rise into place from t0 */
  function rv(el, t, t0, rise = 18, dur = .5) { if (!el) return; const k = eo(lin(t, t0, t0 + dur)); el.style.opacity = k.toFixed(3); el.style.transform = `translateY(${((1 - k) * rise).toFixed(1)}px)`; }
  /* fade an element out from t0 (keeps its transform) */
  function fade(el, t, t0, to = 0, dur = .4) { if (!el || t < t0) return; el.style.opacity = (1 - (1 - to) * ease(lin(t, t0, t0 + dur))).toFixed(3); }
  /* a connector: a path drawn in, then a dot running along it */
  function wire(svg, d) { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("pathLength", "1"); svg.appendChild(p);
    const c = document.createElementNS(NS, "circle"); c.setAttribute("r", "6"); c.style.opacity = 0; svg.appendChild(c); return { p, c }; }
  function draw(w, t, t0, dur = .6, pulse = true) { const k = ease(lin(t, t0, t0 + dur)); w.p.style.strokeDasharray = "1 1"; w.p.style.strokeDashoffset = (1 - k).toFixed(4);
    if (!pulse || t < t0 + dur) { w.c.style.opacity = 0; return; }
    const L0 = w.L || (w.L = w.p.getTotalLength()), ph = ((t - t0 - dur) / 1.6) % 1, pt = w.p.getPointAtLength(L0 * ph);
    w.c.setAttribute("cx", pt.x.toFixed(1)); w.c.setAttribute("cy", pt.y.toFixed(1)); w.c.style.opacity = (Math.sin(Math.PI * ph) * .95).toFixed(3); }
  /* never one word alone on the last row: in every paragraph of three words or more the last two stay together.
     The real app's own text (.app) and code listings (pre) are left as they are */
  function lastTwo(root) {
    const blocks = new Map(), w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; let e = n.parentElement; if (e.closest("svg,.app") || getComputedStyle(e).whiteSpace.startsWith("pre")) continue;
      while (e !== root && getComputedStyle(e).display.startsWith("inline")) e = e.parentElement;
      blocks.set(e, [...(blocks.get(e) || []), n]); }
    blocks.forEach(ns => { if (ns.map(n => n.data).join("").trim().split(/\s+/).length < 3) return;
      let after = false;   // a word has been seen to the right of here
      for (const n of ns.reverse()) for (let i = n.data.length - 1; i >= 0; i--) { if (/\S/.test(n.data[i])) after = true;
        else if (after) { n.data = n.data.slice(0, i) + "\u00a0" + n.data.slice(i + 1); return; } } }); }
  const K = { $, $$, lin, eo, ease, rv, draw, wire, fade };
  const fm0 = x => Math.round(x * 100) / 100;

  /* where things sit in each format: heading top, figure box, caption centre, width and size, title card top,
     intro logo centre and line. open: the picture area under the opening line, the line's size and width.
     end: logo centre, slogan top, address top. The storyboard reads the same table. Explained in 21-social-films.md. */
  const L = {
    "9x16": { W: 1080, H: 1920, head: 300, fig: [60, 430, 1020, 1235], cap: 1440, capW: 780, capS: 46, tc: 250, img: "9x16", lock: 820, tag: 1010,
              open: { fig: [60, 560, 1020, 1365], size: 88, width: 900 }, end: { lock: 310, tag: 410, web: 1404, talk: 548 } },
    "4x5":  { W: 1080, H: 1350, head: 92,  fig: [60, 200, 1020, 985],  cap: 1185, capW: 780, capS: 42, tc: 96,  img: "4x5", lock: 520, tag: 710,
              open: { fig: [60, 360, 1020, 1120], size: 78, width: 900 }, end: { lock: 150, tag: 240, web: 1150, talk: 382 } },
    "16x9": { W: 1920, H: 1080, head: 70,  fig: [260, 170, 1660, 880], cap: 985,  capW: 1300, capS: 32, tc: 64, img: "16x9", lock: 350, tag: 540,
              open: { fig: [260, 266, 1660, 922], size: 80, width: 1700 }, end: { lock: 120, tag: 205, web: 962, talk: 344 } }
  };
  /* Grid (22-grid.md, section 7): a film with grid: true uses this table. One square is 90 px; the picture area,
     heading and captions keep the 8 to 5 split. Films made before it leave grid out and keep the table above.
     The intro, title cards and end card stay where they were. The opening line (wordmark and two lines) takes
     three rows, one more than a heading, so its picture starts a row lower. */
  const G = {
    "9x16": { ...L["9x16"], head: 270, fig: [90, 450, 990, 1260], cap: 1395, capW: 832, tc: 270, free: [270, 390],
              open: { fig: [90, 540, 990, 1260], size: 72, width: 900 } },
    "4x5":  { ...L["4x5"],  head: 90,  fig: [90, 270, 990, 990],  cap: 1125, capW: 832, tc: 90,
              open: { fig: [90, 360, 990, 990], size: 72, width: 900 } },
    "16x9": { ...L["16x9"], head: 90,  fig: [285, 180, 1635, 810], cap: 900, capW: 1282, tc: 90,
              open: { fig: [285, 270, 1635, 810], size: 72, width: 1350 } }
  };
  /* the table a stage uses: mount() and the storyboard mark a grid film's stage with data-grid */
  const table = (fmt, st) => (st && st.dataset.grid ? G : L)[fmt];

  /* ---- the cards before and after the scenes ----
     A card is { id, a, b, under, html, render(t, st) }: under goes behind every section, html is its section.
     check: the first check frame. still: the time a storyboard shows it at.
     Pictures carry data-img, a path under the image folder with {fmt} for the format. place() loads them: as src on an
     img, as background on any other element (Chrome scales a background down more smoothly, so small photos use one). */
  const OPENINGS = {}, PATHS = { img: "img/", icons: "i/" };
  /* the wordmark alone: the symbol and the wordmark never stand together */
  const wordmark = (p, c) => `<img class="${c}" src="${p.icons}feedwrk-wordmark.svg" alt="Feedwrk">`;
  const photo = (id, name) => `<div class="img im-${id}"><img data-img="${name}-{fmt}.jpg" alt=""></div>`;
  /* the slow push-in on a card's photo, 100 to 105% */
  function pushIn(st, { id, a, b }, T, t) {
    const box = $(".im-" + id, st), v = t >= a && t < b ? Math.min(eo(lin(t, a, a + .4)), b > T ? 1 : 1 - ease(lin(t, b - .25, b))) : 0;
    box.style.opacity = v.toFixed(3);
    $("img", box).style.transform = `scale(${(1 + .05 * lin(t, a, Math.min(b, T))).toFixed(4)})`; }

  const introCard = (f, p) => ({ id: "intro", a: 0, b: 2.25, check: 1.8, under: `<div class="glow"></div>`,
    html: `<div class="lock">${wordmark(p, "wmb")}</div><div class="tag">${f.intro.tag}</div>`,
    render(t, st) {
      $(".glow", st).style.opacity = (eo(lin(t, 0, .6)) * (1 - ease(lin(t, 2.0, 2.25)))).toFixed(3);
      rv($(".lock .wmb", st), t, .15, 20, .6);
      rv($(".lock+.tag", st), t, .95, 20, .55); } });

  function titleCard(f, p, id) { const c = f[id], card = { id, a: c.a, b: c.b ?? f.T + 1, under: photo(id, `${f.img}-${id}`),
    html: `<div class="tc tc-${id}">${wordmark(p, "wm")}<h1>${c.title}</h1>${c.sub ? `<p>${c.sub}</p>` : ""}</div>`,
    render(t, st) { pushIn(st, card, f.T, t); [...$(".tc-" + id, st).children].forEach((el, i) => rv(el, t, c.a + .2 + i * .18, 22, .6)); } };
    return card; }

  function openCard(f, p) { const { b, line, art } = f.open, o = typeof art === "string" ? OPENINGS[art] : art;
    if (!o) throw new Error(`${f.slug}: no opening called "${art}" (openings.js has ${Object.keys(OPENINGS).join(", ")})`);
    const full = (name, c) => name ? `<img class="${c}" data-img="openings/${name}-{fmt}.jpg" alt="">` : "";
    return { id: "open", a: 0, b, check: 0, still: b - .35, under: "",
      html: `<div class="opening">${full(o.plain, "o-plain")}${full(o.photo, "o-photo")}<div class="o-line">${wordmark(p, "wm")}<h2>${line}</h2></div><div class="o-pic">${o.html}</div></div>`,
      render(t, st) { o.render(t, K, $(".opening", st)); } }; }

  function endCard(f, p) { const card = { id: "end", a: f.end.a, b: f.T + 1, still: f.T - .6, under: photo("end", `${f.img}-outro`),
    html: `<div class="lock sm">${wordmark(p, "wmb")}</div><div class="tag sm${f.end.demo ? " demo" : ""}">${f.end.demo ? "Book a demo" : "Product data every<br>channel can <b>read.</b>"}</div><div class="web${(f.caps || []).some(c => c[1] > f.end.a + .6) ? " talk" : ""}">feedwrk.com</div>`,
    render(t, st) { pushIn(st, card, f.T, t); $$(".lock.sm,.lock.sm~.tag,.lock.sm~.web", st).forEach((el, i) => rv(el, t, f.end.a + .2 + i * .18, 22, .6)); } };
    return card; }

  /* the one place that knows there are two framings */
  function framing(f, p = PATHS) { return f.open ? { first: [openCard(f, p)], last: [endCard(f, p)] }
    : { first: [introCard(f, p), titleCard(f, p, "hero")], last: [titleCard(f, p, "outro")] }; }

  /* put a stage's cards where format fmt wants them, and load that format's pictures.
     The opening's picture is drawn in a 960 x 900 box, scaled into the format's picture area. */
  function place(st, fmt, dir = PATHS.img) {
    const l = table(fmt, st), at = (s, top) => $$(s, st).forEach(e => e.style.top = top + "px");
    st.dataset.fmt = fmt;
    at(".tc", l.tc); at(".lock:not(.sm)", l.lock - 75); at(".lock:not(.sm)+.tag", l.tag - 60);
    at(".lock.sm", l.end.lock - 56); at(".lock.sm~.tag", l.end.tag); at(".lock.sm~.web", l.end.web); at(".lock.sm~.web.talk", l.end.talk);
    const [x0, y0, x1, y1] = l.open.fig, z = Math.min((x1 - x0) / 960, (y1 - y0) / 900);
    $$(".o-line", st).forEach(e => { e.style.top = l.tc + "px"; e.style.setProperty("--size", l.open.size + "px"); e.style.setProperty("--width", l.open.width + "px"); });
    $$(".o-pic", st).forEach(e => e.style.transform = `translate(${x0 + (x1 - x0 - 960 * z) / 2}px,${y0}px) scale(${z})`);
    $$("[data-img]", st).forEach(e => { const src = dir + e.dataset.img.replace("{fmt}", l.img);
      if (e.tagName !== "IMG") e.style.backgroundImage = `url("${src}")`; else if (e.getAttribute("src") !== src) e.src = src; });
  }

  const LEAD = .2;   // a caption comes up this long before its first word, so it is never behind the voice. The first is there from the first frame
  const FILMS = [];
  let film = null, F = "9x16", CARDS = [], SC = [], capIdx = -2, filmCss = null;

  function mount(fm) {
    film = fm; capIdx = -2;
    const st = $("#stage"); if (fm.grid) st.dataset.grid = "1"; else delete st.dataset.grid;
    const { first, last } = framing(fm), section = (id, html) => `<section class="sc" id="s-${id}">${html}</section>`;
    CARDS = [...first, ...last];
    st.innerHTML = `${CARDS.map(c => c.under).join("")}${first.map(c => section(c.id, c.html)).join("")}
      ${fm.scenes.map(s => section(s.id, `${s.head ? `<div class="head">${s.head}</div>` : ""}<div class="fig" data-w="${s.w}" data-h="${s.h}" data-w16="${s.w16 || s.w}" data-h16="${s.h16 || s.h}">${s.html || ""}</div>`)).join("")}
      ${last.map(c => section(c.id, c.html)).join("")}<div id="cap" class="cap"></div>`;
    if (!filmCss) { filmCss = document.createElement("style"); document.head.appendChild(filmCss); }
    filmCss.textContent = fm.css || "";
    SC = [...first, ...fm.scenes, ...last].map(({ id, a, b }) => ({ id, a, b, el: $("#s-" + id) }));
    fm.scenes.forEach(s => { s.fig = $(`#s-${s.id} .fig`); if (s.build) s.build(s.fig, K); });
    lastTwo(st); layout();
  }

  function sceneVis(s, t) { if (t < s.a || t >= s.b) return 0; const i = s.a === 0 ? 1 : eo(lin(t, s.a - .02, s.a + .2)), o = s.b > film.T ? 1 : 1 - lin(t, s.b - .14, s.b) ** 2; return Math.min(i, o); }

  function layout() {
    const st = $("#stage"), l = table(F, st);
    st.style.width = l.W + "px"; st.style.height = l.H + "px"; place(st, F);
    $$(".head", st).forEach(h => h.style.top = l.head + "px");
    const [x0, y0, x1, y1] = l.fig;
    $$(".fig", st).forEach(f => { const wide = F === "16x9", w = +(wide ? f.dataset.w16 : f.dataset.w), h = +(wide ? f.dataset.h16 : f.dataset.h), s = Math.min((x1 - x0) / w, (y1 - y0) / h, 1.15);
      f.style.width = w + "px"; f.style.height = h + "px";
      f.style.transform = `translate(${(x0 + (x1 - x0 - w * s) / 2).toFixed(1)}px,${(y0 + (y1 - y0 - h * s) / 2).toFixed(1)}px) scale(${s.toFixed(4)})`; });
    film.scenes.forEach(s => { if (s.layout) s.layout(s.fig, K, F); });
    const cap = $("#cap", st); cap.style.fontSize = l.capS + "px"; cap.style.lineHeight = Math.round(l.capS * 1.28) + "px"; cap.style.maxWidth = (l.capW + 68) + "px"; capIdx = -2;
    fit();
  }
  function fit() { const l = table(F, $("#stage")), v = $("#view"), nav = $("#films");
    v.style.top = (document.documentElement.classList.contains("rec") || !nav ? 0 : nav.offsetHeight) + "px";
    const s = Math.min(v.clientWidth / l.W, v.clientHeight / l.H);
    $("#stage").style.transform = `scale(${s})`;
    const f = $("#fit"); f.style.width = l.W * s + "px"; f.style.height = l.H * s + "px"; f.style.left = (v.clientWidth - l.W * s) / 2 + "px"; f.style.top = (v.clientHeight - l.H * s) / 2 + "px"; }

  /* the voice runs on real time t; scenes were timed on their own clock u. A film's warp table
     ([[t, u], ...], one pair per spoken word) maps one onto the other, so every reveal lands on its word. */
  function clockAt(t) { const W = film.warp; if (!W || W.length < 2) return t;
    if (t <= W[0][0]) return t - W[0][0] + W[0][1];
    for (let i = 1; i < W.length; i++) if (t <= W[i][0]) { const a = W[i - 1], b = W[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    const z = W[W.length - 1]; return t - z[0] + z[1]; }

  /* the other way round: the voice time at which the scenes' clock shows u (for the check frames) */
  function voiceAt(u) { const W = film.warp; if (!W || W.length < 2) return u;
    if (u <= W[0][1]) return u - W[0][1] + W[0][0];
    for (let i = 1; i < W.length; i++) if (u <= W[i][1]) { const a = W[i - 1], b = W[i]; return a[0] + (b[0] - a[0]) * (u - a[1]) / (b[1] - a[1]); }
    const z = W[W.length - 1]; return u - z[1] + z[0]; }

  function render(tv) {
    const fm = film, st = $("#stage"), l = table(F, st), t = Math.max(0, clockAt(tv));
    SC.forEach(s => s.el.style.opacity = sceneVis(s, t).toFixed(3));

    CARDS.forEach(c => c.render(t, st));
    fm.scenes.forEach(s => { if (s.render && t >= s.a - .5 && t < s.b + .5) s.render(t, K, s.fig); });

    // caption: one sentence at a time, the spoken word in blue
    const C = fm.caps, ci = C.reduce((hit, c, i) => (i ? tv >= c[0] - LEAD : fm.open || tv >= c[0] - LEAD) && tv < c[1] ? i : hit, -1), cap = $("#cap", st);
    if (ci !== capIdx) { capIdx = ci;
      if (ci >= 0) { cap.innerHTML = C[ci][2].map(w => `<span>${w[0]}</span>`).join(" "); lastTwo(cap);
        cap.style.left = "0px"; const w = cap.offsetWidth, h = cap.offsetHeight;
        cap.style.left = ((l.W - w) / 2) + "px"; cap.style.top = (l.cap - h / 2) + "px"; } }
    cap.classList.toggle("deep", !!$(".o-photo", st) && t < CARDS[0].b);   // over a product photo: the darker blue
    if (ci >= 0) { const c = C[ci], first = ci === 0 || C[ci - 1][1] < c[0] - .05, last = ci === C.length - 1 || C[ci + 1][0] > c[1] + .05;
      cap.style.opacity = Math.min(first && (ci || !fm.open) ? eo(lin(tv, c[0] - LEAD, c[0] - LEAD + .15)) : 1, last ? 1 - lin(tv, c[1] - .25, c[1]) : 1).toFixed(3);
      let hi = -1; c[2].forEach((w, k) => { if (w[1] <= tv) hi = k; });
      $$("span", cap).forEach((s, k) => s.classList.toggle("on", k === hi)); }
    else cap.style.opacity = 0;
  }

  /* ---- player ---- */
  let t = 0, playing = false, clock = 0, base = 0;
  function start() {
    const au = $("#au"), seek = $("#seek"), tc = $("#tc"), play = $("#play");
    const now = () => { if (!playing) return t; if (!au.paused && au.readyState > 1) return au.currentTime; return base + (performance.now() - clock) / 1000; };
    let poster = null;
    const setT = x => { poster = null; t = Math.max(0, Math.min(film.T, x)); base = t; clock = performance.now(); try { au.currentTime = t; } catch (e) {} };
    const stop = () => { playing = false; play.textContent = "Play"; au.pause(); };
    function pick(slug) { const fm = FILMS.find(f => f.slug === slug) || FILMS[0]; stop();
      au.src = `audio/${fm.slug}.mp3`; seek.max = fm.T; mount(fm); setT(0); poster = framing(fm).first.at(-1).a + 1.8;   // a still to look at; Play starts at 0
      $$("#films button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === fm.slug));
      try { history.replaceState(null, "", "#" + fm.slug); } catch (e) {} }
    $("#films").innerHTML = FILMS.map(f => `<button type="button" data-s="${f.slug}" aria-pressed="false">${f.title}</button>`).join("");
    $$("#films button").forEach(b => b.onclick = () => pick(b.dataset.s));
    play.onclick = () => { playing = !playing; play.textContent = playing ? "Pause" : "Play";
      if (playing) { poster = null; if (t >= film.T - .05) setT(0); base = t; clock = performance.now(); au.currentTime = t; au.play().catch(() => {}); } else au.pause(); };
    seek.oninput = () => setT(+seek.value);
    $$(".fmts button").forEach(b => b.onclick = () => { F = b.dataset.f; $$(".fmts button").forEach(x => x.setAttribute("aria-pressed", x === b)); layout(); render(t); });
    addEventListener("keydown", e => { if (e.target.closest && e.target.closest("button,input")) { if (e.key !== " ") return; }
      if (e.key === " ") { e.preventDefault(); play.click(); } if (e.key === "ArrowLeft") setT(t - 2); if (e.key === "ArrowRight") setT(t + 2); });
    addEventListener("resize", fit);
    const loop = () => { if (playing) { t = now(); if (t >= film.T) { t = film.T; stop(); } }
      render(poster ?? t); seek.value = t; tc.textContent = `${t.toFixed(1)} / ${film.T.toFixed(1)}`; requestAnimationFrame(loop); };
    pick(location.hash.slice(1));
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { layout(); });
    requestAnimationFrame(loop);
  }

  function boot() {
    const rec = location.hash.match(/^#rec-([a-z0-9-]+)-(9x16|4x5|16x9)$/);
    if (rec) { document.documentElement.classList.add("rec"); F = rec[2]; mount(FILMS.find(f => f.slug === rec[1]));
      window.__T = film.T; window.__render = x => render(x); const { first } = framing(film);
      window.__times = [first[0].check, ...[first.at(-1).b, ...film.scenes.map(s => s.b)].map(u => fm0(voiceAt(u - .35))), fm0(film.T - .6)];
      const behind = $$("[data-img]:not(img)").map(e => Object.assign(new Image(), { src: e.style.backgroundImage.slice(5, -2) }));
      const imgs = () => Promise.all([...$$("img"), ...behind].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(imgs).then(() => Promise.all(FW.wait || [])).then(() => { layout(); render(0); window.__ready = true; });
      return; }
    start();
  }

  /* Captions for a film without a voice: say([[start, "The sentence."], ...], T) gives each word a time at speaking pace,
     so a voice can be added later without cutting the film again. It refuses a sentence that runs into the next one. */
  function say(rows, T) {
    return rows.map(([start, text], i) => {
      let t = start;
      const words = text.split(" ").map(w => { const at = +t.toFixed(2); t += .17 + .037 * w.length + (/[.,?!]$/.test(w) ? .22 : 0); return [w, at]; });
      const room = rows[i + 1] ? rows[i + 1][0] - .12 : T;
      if (t > room) throw Error(`no time to say "${text}": it ends at ${t.toFixed(1)} s, and has until ${room.toFixed(1)} s`);
      return [start, +Math.min(room, t + 1.75).toFixed(2), words];
    });
  }

  window.FW = { film: f => FILMS.push(f), boot, films: FILMS, formats: L, grid: G, table, openings: OPENINGS, kit: K, framing, place, lastTwo, say };
})();

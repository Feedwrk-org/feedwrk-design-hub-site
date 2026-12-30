/* Feedwrk guide: a page of steps, each with a moving picture of the app. No voice.
   Two languages are at work:
   - lang: the language of the guide's own text. A guide has one link, which opens in English. A reader who picks another
     language keeps it while the tab is open.
   - screenLang(): the language of the app screens. Only one the app was captured in (SHOTS), else English.
   The pictures are the real app at desktop size. They stay whole. The camera moves in only where the picture is too small to read,
   as on a phone, and for a click that flow.py marks with zoom. */
{
  const G = window.GUIDE, SHOTS = window.SHOTS, MAIL = 'feedwrk@feedwrk.com';
  const UI = {
    en: { sample: 'Screens show a sample store.', updated: 'Updated:', step: (a, b) => `Step ${a} of ${b}`, play: 'Play', pause: 'Pause', replay: 'Replay', help: 'Need a hand? Write to', language: 'Language', steps: 'Steps', keys: ['Use', 'on your keyboard to move between steps'] },
    lv: { sample: 'Ekrānos redzams parauga veikals.', updated: 'Atjaunināts:', step: (a, b) => `${a}. solis no ${b}`, play: 'Atskaņot', pause: 'Pauzēt', replay: 'Atkārtot', help: 'Vajadzīga palīdzība? Rakstiet uz', language: 'Valoda', steps: 'Soļi', keys: ['Izmantojiet', 'tastatūrā, lai pārvietotos starp soļiem'] },
    ...G.ui,
  };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'fw-guide-lang', kept = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
  /* ?lang= is in links sent before a guide had one link. It still works, and goes when the reader picks a language. */
  let lang = [new URLSearchParams(location.search).get('lang'), kept()].find((l) => G.langs[l]) || 'en';
  const keep = () => { try { sessionStorage.setItem(KEY, lang); } catch {} try { history.replaceState(null, '', location.pathname + location.hash); } catch {} };
  const screenLang = () => SHOTS[lang] ? lang : 'en';

  class Screen {
    constructor(host, i) {
      const { size, steps } = SHOTS[screenLang()];
      this.host = host; this.run = 0; this.paused = false; [this.W, this.H] = size; this.step = steps[i];
      const pic = `<img alt="" width="${this.W}" height="${this.H}">`;
      host.innerHTML = `<div class="app"><div class="wld" style="width:${this.W}px;height:${this.H}px">${pic}${pic}<div class="ring"></div></div><svg class="cur" width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M2 2v18l4.6-4.3 3 7.1 3.6-1.5-3-7H17z" fill="#18181b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`;
      this.app = $('.app', host); this.world = $('.wld', host); this.pics = $$('img', host); this.ring = $('.ring', host); this.cur = $('.cur', host);
    }
    load() {
      const names = [this.step.start, ...this.step.acts.flatMap((a) => [a.over, ...(a.typed ?? []), a.after])];
      return this.loaded ??= Promise.all([...new Set(names)].map((n) => { const im = new Image(); im.src = `shots/${n}`; return im.decode().catch(() => {}); }));
    }
    /* The new picture fades in over the old one, so nothing flashes. */
    show(name, ms = 160) {
      if (this.now === name) return;
      this.now = name;
      const [under, top] = this.pics;
      under.src = top.src || `shots/${name}`; top.src = `shots/${name}`;
      top.getAnimations().forEach((a) => a.cancel());
      if (ms && !calm.matches) top.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: 'ease-out' });
    }
    /* The camera. No box: the whole screen. With a box: in until the app is about its real size, so a large picture moves in
       a little and a small one a lot. The box always fits, and the camera never goes past the edge. */
    look(box, ms = 900) {
      const w = this.app.clientWidth, h = this.app.clientHeight;
      let k = w / this.W, x = 0, y = 0;
      if (box) {
        const [bx, by, bw, bh] = box, real = w < 600 ? .8 : w < 900 ? .9 : 1;
        k = Math.max(k, Math.min(Math.max(real, k * 1.15), w / (bw * 1.1), h / (bh * 1.1)));
        x = Math.min(0, Math.max(w - this.W * k, w / 2 - (bx + bw / 2) * k));
        y = Math.min(0, Math.max(h - this.H * k, h / 2 - (by + bh / 2) * k));
      }
      this.cam = { k, x, y };
      const move = `transform ${calm.matches ? 0 : ms}ms cubic-bezier(.3,.1,.1,1)`;
      this.world.style.transition = move; this.world.style.transform = `translate(${x}px,${y}px) scale(${k})`;
      this.ring.style.setProperty('--k', k);
      this.cur.style.transition = `${move},opacity .25s`;
      if (this.at) { const [cx, cy] = this.at; this.cur.style.transform = `translate(${cx * k + x - 3}px,${cy * k + y - 2}px)`; }
    }
    /* A next click that is already in view moves only the pointer. */
    sees([x, y, w, h]) { const c = this.cam; return x * c.k + c.x >= 0 && y * c.k + c.y >= 0 && (x + w) * c.k + c.x <= this.app.clientWidth && (y + h) * c.k + c.y <= this.app.clientHeight; }
    mark(a) {
      this.ring.classList.toggle('on', !!a);
      if (a) ['left', 'top', 'width', 'height'].forEach((p, n) => { this.ring.style[p] = a.rect[n] + (n < 2 ? -3 : 6) + 'px'; });
    }
    wait(ms) {
      const id = this.run;
      return new Promise((ok, no) => { let left = ms, t = performance.now(); const tick = () => { if (id !== this.run) return no('stop'); const n = performance.now(); if (!this.paused) left -= n - t; t = n; left <= 0 ? ok() : setTimeout(tick, 30); }; tick(); });
    }
    stop() { this.run++; this.cur.classList.remove('on', 'dwn'); }
    /* Below this width the whole app is too small to read, so the camera moves in to every click. */
    get small() { return this.app.clientWidth < 700; }
    /* The whole screen, each click, and what the app does after it. */
    async play() {
      this.stop(); this.paused = false;
      const id = this.run;
      try {
        await this.load();
        if (id !== this.run) return false;
        this.mark(); this.show(this.step.start, 0); this.at = [this.W * .62, this.H * .72]; this.look(null, 0); this.cur.classList.add('on');
        await this.wait(500); let box;
        for (const a of this.step.acts) {
          this.mark(a); this.at = a.at; const close = a.close || this.small, near = !close || (box && this.sees(a.zoom)), go = close && near ? 300 : close || box ? 650 : a === this.step.acts[0] ? 450 : 330;
          if (!close) box = null; else if (!near) box = a.zoom;
          this.look(box, go); await this.wait(go + 50);
          this.show(a.over, 100); await this.wait(near ? 170 : 250);
          this.cur.classList.add('dwn'); await this.wait(110); this.cur.classList.remove('dwn'); this.mark();
          for (const n of a.typed ?? []) { this.show(n, 0); await this.wait(60); }
          this.show(a.after, 120); await this.wait(a === this.step.acts.at(-1) ? 900 : 320);
        }
        this.cur.classList.remove('on'); if (box) { this.look(null, 650); await this.wait(700); }
        return true;
      } catch (e) { if (e !== 'stop') throw e; return false; }
    }
    /* Before it plays: the whole screen. The ring waits for the pointer, or it would show, go and come back.
       With reduced motion nothing plays by itself, so there the ring marks the first click. */
    still() { this.show(this.step.start, 0); this.mark(calm.matches && this.step.acts[0]); this.look(null, 0); }
    /* As large as fits under the step's text, so one step always fits one screen. */
    fit() {
      const step = this.host.closest('.stp'), room = innerHeight - (innerWidth <= 900 ? 104 : 56) - $('.tx', step).offsetHeight - $('.ctl', step).offsetHeight;
      this.app.style.aspectRatio = `${this.W}/${this.H}`;
      this.app.style.width = Math.max(280, Math.min(step.clientWidth, room * this.W / this.H)) + 'px';
      this.still();
    }
  }

  const ico = { play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>', replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' };
  const face = (b, k) => { b.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg><span>${UI[lang][k]}</span>`; };
  const date = () => new Date(G.updated + 'T12:00').toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', year: 'numeric' });
  let off = () => {};

  const show = () => {
    const u = UI[lang], [use, move] = u.keys ?? UI.en.keys, hint = `<p class="keys">${use} <kbd>↑</kbd><kbd>↓</kbd> ${move}</p>`;
    off();
    document.documentElement.lang = lang; document.title = `${G.title[lang]} · Feedwrk`;
    const pick = $('.lng select');
    $('.lng').hidden = Object.keys(G.langs).length < 2;
    pick.setAttribute('aria-label', u.language);
    pick.innerHTML = Object.entries(G.langs).map(([k, v]) => `<option value="${k}" lang="${k}"${k === lang ? ' selected' : ''}>${v}</option>`).join('');
    pick.onchange = () => { lang = pick.value; keep(); const y = scrollY; show(); scrollTo(0, y); };
    $('main').innerHTML = `<header class="top"><h1>${G.title[lang]}</h1><p class="lede">${G.lede[lang]}</p></header>
      <section class="pre"><h2>${G.before.title[lang]}</h2><ul>${G.before.items[lang].map((b) => `<li>${b}</li>`).join('')}</ul></section>${hint}
      ${G.steps.map((s, i) => `<section class="stp" id="step-${i + 1}"><div class="tx"><p class="no">${u.step(i + 1, G.steps.length)}</p><h2>${s.title[lang]}</h2><p>${s.body[lang]}</p>${s.tip ? `<p class="tip">${s.tip[lang]}</p>` : ''}</div><div class="pic"><div class="scr" role="img" aria-label="${s.title[lang]}"></div><div class="under"><button class="ctl" type="button"></button>${hint}</div></div></section>`).join('')}
      <section class="end"><h2>${G.after.title[lang]}</h2><p>${G.after.body[lang]}</p></section>
      <footer><p>${u.help} <a href="mailto:${MAIL}">${MAIL}</a></p><p>${u.updated} ${date()}. ${u.sample}</p></footer>`;
    /* The timeline: where the customer is, and a way to jump to a step. */
    const rail = $('.rail');
    rail.setAttribute('aria-label', u.steps);
    rail.innerHTML = G.steps.map((s, i) => `<button type="button" aria-label="${u.step(i + 1, G.steps.length)}: ${s.title[lang]}"><i>${i + 1}</i><span>${s.title[lang]}</span></button>`).join('');
    const stops = $$('.stp'), marks = $$('button', rail);
    marks.forEach((b, i) => b.onclick = () => stops[i].scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }));
    const place = () => {
      const mid = innerHeight / 2, at = stops.findIndex((e) => e.getBoundingClientRect().bottom > mid), last = at < 0 ? stops.length : at;
      const on = at >= 0 && stops[at].getBoundingClientRect().top <= innerHeight / 4;
      marks.forEach((b, i) => { b.className = i < last ? 'dn' : ''; if (on && i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    };
    /* The keyboard: down, right or Page Down for the next stop, up, left or Page Up for the one before.
       The stops are the top of the page, each step, and the end. Quick presses add up. */
    const NEXT = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
    let goal = null;
    const keys = (e) => {
      const d = NEXT[e.key];
      if (!d || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest?.('select,input,textarea')) return;
      e.preventDefault();
      const end = document.documentElement.scrollHeight - innerHeight, tops = [0, ...stops.map((s) => Math.min(end, s.offsetTop)), end];
      const near = tops.reduce((b, t, i) => Math.abs(t - scrollY) < Math.abs(tops[b] - scrollY) ? i : b, 0);
      goal = Math.max(0, Math.min(tops.length - 1, (goal ?? near) + d));
      scrollTo({ top: tops[goal], behavior: calm.matches ? 'auto' : 'smooth' });
    };
    addEventListener('keydown', keys);
    const done = new Set();
    const all = $$('.stp').map((el, i) => {
      const sc = new Screen($('.scr', el), i), b = $('.ctl', el); let on = false;
      sc.fit(); face(b, 'play');
      const x = {
        el, sc, pic: $('.pic', el),
        async play() { all.forEach((y) => y !== x && y.halt()); if (on) return; on = true; face(b, 'pause'); if (await sc.play()) { on = false; done.add(x); face(b, 'replay'); } },
        halt() { if (on) { sc.stop(); on = false; sc.still(); face(b, 'play'); } },
      };
      b.onclick = () => { if (!on) return x.play(); sc.paused = !sc.paused; face(b, sc.paused ? 'play' : 'pause'); };
      return x;
    });
    /* Scrolling stops at each step (scroll-snap in index.html). Only then, and only there, the picture plays:
       never two at once. A step that has played to the end waits for Replay. */
    let timer;
    const settle = () => {
      goal = null;
      const mid = innerHeight / 2, here = all.find((x) => { const r = x.pic.getBoundingClientRect(); return r.top < mid + r.height / 2 && r.bottom > mid && (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / r.height >= .9; });
      all.forEach((x) => x !== here && x.halt());
      if (here && !done.has(here) && !calm.matches) here.play();
    };
    const moved = () => { place(); clearTimeout(timer); timer = setTimeout(settle, 180); };
    addEventListener('scroll', moved, { passive: true }); moved();
    let w = innerWidth; const size = () => { if (innerWidth !== w) { w = innerWidth; all.forEach((x) => { x.halt(); x.sc.fit(); }); moved(); } };
    addEventListener('resize', size);
    document.fonts?.ready.then(() => { all.forEach((x) => { if (x.el.isConnected) { x.halt(); x.sc.fit(); } }); moved(); });
    off = () => { removeEventListener('resize', size); removeEventListener('scroll', moved); removeEventListener('keydown', keys); clearTimeout(timer); all.forEach((x) => x.sc.stop()); };
  };
  show();
}

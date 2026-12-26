/* Feedwrk network film: sound effects (marketing system, 20-sound-effects).
   A plain Web Audio port of templates/video/intro-film/sound/film-sfx.ts: the same bus (high-pass 70 Hz,
   room 1.6 s at 0.32), the same five sound types with the same settings, seeded noise (seed 7). Only the
   audiorective wrapper is left out. The cue sheet mirrors network-film.html's STORY and video.js easing.
   Render: open in Chromium and call window.renderNetworkSfx(45); it returns 16-bit stereo PCM, base64. */
(function () {
  /* ---- the film's own easing (video.js) ---- */
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const inv = (f, y) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; f(m) < y ? (lo = m) : (hi = m); } return hi; };
  const curve = (f, a, b, n = 256) => { const c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = a + (b - a) * f(i / (n - 1)); return c; };
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function noiseBuffer(ctx, seconds, seed) {
    const r = rng(seed), b = ctx.createBuffer(2, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
    return b;
  }
  function roomIR(ctx, seconds = 1.6) {
    const r = rng(11), b = ctx.createBuffer(2, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < d.length; i++) { const t = i / ctx.sampleRate, k = 0.35 + 0.6 * Math.exp(-t * 3); lp += k * ((r() * 2 - 1) - lp); d[i] = lp * Math.exp(-t * 3.2); }
    }
    return b;
  }

  class FilmSfx {
    constructor(ctx) {
      this.ctx = ctx; this.noiseBuf = noiseBuffer(ctx, 4, 7);
      this.bus = new GainNode(ctx); this.out = new GainNode(ctx, { gain: 0.8 }); // stem peak about -18 dBFS (20-sound-effects)
      const tone = new BiquadFilterNode(ctx, { type: "highpass", frequency: 70 });
      const send = new GainNode(ctx, { gain: 0.32 });
      const room = new ConvolverNode(ctx, { buffer: roomIR(ctx), disableNormalization: false });
      this.bus.connect(tone); tone.connect(this.out); tone.connect(send); send.connect(room); room.connect(this.out);
    }
    noise(when, dur, offset = 0) { const s = new AudioBufferSourceNode(this.ctx, { buffer: this.noiseBuf, loop: true }); s.start(when, offset % 3, dur + 0.05); return s; }
    env(when, attack, hold, release, peak) {
      const g = new GainNode(this.ctx, { gain: 0 }), p = g.gain;
      p.setValueAtTime(0, when); p.linearRampToValueAtTime(peak, when + attack);
      p.setValueAtTime(peak, when + attack + hold); p.setTargetAtTime(0, when + attack + hold, release / 4); return g;
    }
    pan(when, dur, from, to) { const p = new StereoPannerNode(this.ctx, { pan: from }); p.pan.setValueAtTime(from, when); p.pan.linearRampToValueAtTime(to, when + dur); return p; }
    /** particle: a 4 ms click of airy noise, no pitch */
    particle(when, freq, level, pan = 0) {
      const n = this.noise(when, 0.03, when * 0.731);
      const hp = new BiquadFilterNode(this.ctx, { type: "highpass", frequency: freq, Q: 0.5 });
      const lp = new BiquadFilterNode(this.ctx, { type: "lowpass", frequency: freq * 3, Q: 0.5 });
      n.connect(hp).connect(lp).connect(this.env(when, 0.0008, 0.002, 0.018, level * 2.0)).connect(new StereoPannerNode(this.ctx, { pan })).connect(this.bus);
    }
    /** stream: filtered noise that opens along the motion's own curve */
    stream(when, dur, f0, f1, shape, level, panFrom = -0.2, panTo = 0.2) {
      const n = this.noise(when, dur + 0.5, when);
      const hp = new BiquadFilterNode(this.ctx, { type: "highpass", frequency: 400, Q: 0.5 });
      const lp = new BiquadFilterNode(this.ctx, { type: "lowpass", Q: 0.5 });
      lp.frequency.setValueCurveAtTime(curve(shape, f0, f1), when, dur);
      n.connect(hp).connect(lp).connect(this.env(when, dur * 0.35, dur * 0.3, 0.5, level)).connect(this.pan(when, dur, panFrom, panTo)).connect(this.bus);
    }
    /** breath: one scene change, crossing the stereo field */
    breath(when, level = 0.055, panFrom = -0.5, panTo = 0.5) {
      const d = 0.8, n = this.noise(when, d, when * 1.3);
      const bp = new BiquadFilterNode(this.ctx, { type: "bandpass", Q: 0.6 });
      bp.frequency.setValueAtTime(3800, when); bp.frequency.exponentialRampToValueAtTime(1400, when + d);
      n.connect(bp).connect(this.env(when, d * 0.4, 0.05, d * 0.5, level)).connect(this.pan(when, d, panFrom, panTo)).connect(this.bus);
    }
    /** river: a slow band of air under the code-motion ground */
    river(when, dur, level) {
      const n = this.noise(when, dur, 1.9), bp = new BiquadFilterNode(this.ctx, { type: "bandpass", Q: 0.8 });
      const pts = new Float32Array(64); for (let i = 0; i < 64; i++) pts[i] = 600 + 260 * Math.sin((i / 63) * Math.PI * 2 * (dur / 12));
      bp.frequency.setValueCurveAtTime(pts, when, dur);
      const a = Math.min(1.5, dur * 0.3);
      n.connect(bp).connect(this.env(when, a, Math.max(0, dur - a - 1.2), 1.4, level)).connect(this.bus);
    }
    /** resolve: low air that swells and fades with the film. The guide's 1.2 s in / 2.4 s out is
        scaled to fit this film's 3.4 s end card (1.0 s in, 2.2 s out). */
    resolve(when, dur, level) {
      const n = this.noise(when, dur, 2.3), lp = new BiquadFilterNode(this.ctx, { type: "lowpass", Q: 0.5, frequency: 300 });
      lp.frequency.setValueAtTime(300, when); lp.frequency.linearRampToValueAtTime(900, when + dur * 0.4); lp.frequency.linearRampToValueAtTime(350, when + dur);
      const fin = Math.min(1.2, dur * 0.3), fout = Math.min(2.4, dur - fin - 0.2);
      n.connect(lp).connect(this.env(when, fin, Math.max(0, dur - fin - fout), fout, level)).connect(this.bus);
    }
    /** count (ease-out): one particle per value step, so they slow as the number settles */
    count(when, dur, steps, f0, level, pan = 0) {
      for (let j = 1; j <= steps; j++) this.particle(when + dur * inv(eo, (j / steps) * 0.999), f0 * (j % 2 ? 1 : 1.12), level, pan);
    }
  }

  /* ---- cue sheet: network-film.html STORY. Title 5 s · five 7 s steps · end 5 s = 45 s.
     Step starts: 5, 12, 19, 26, 33; end card 40. No code-motion ground in this film (it keeps the
     current landing video's plain gradient), so the River air is left out, as 20-sound-effects says. ---- */
  function cueSheet(s) {
    // One breath per scene change, 0.3 s early, alternating direction like a page turning
    [5, 12, 19, 26, 33, 40].forEach((t, i) => s.breath(t - 0.3, 0.055, i % 2 ? 0.5 : -0.5, i % 2 ? -0.5 : 0.5));

    // AI · +693% counts at 5.4 s for 1.6 s (ease-out)
    s.count(5.4, 1.6, 10, 3500, 0.04);

    // Missing data · two bars grow at 12.4 / 12.6 s for 1.2 s (ease-out), left to right as far as each fills
    s.stream(12.4, 1.2, 1000, 2600, eo, 0.045, -0.7, 0.28);   // 70%
    s.stream(12.6, 1.2, 1000, 2600, eo, 0.045, -0.7, 0.21);   // 65%, the key bar

    // Snapshots · "4" counts at 19.4 s for 1.0 s: one click per step
    s.count(19.4, 1.0, 4, 3500, 0.045);

    // Supplier and retailer statements (26–40): text only, so a breath at each change and nothing else

    // End card 40–45: low air that swells and fades with the film
    s.resolve(40.0, 5.0, 0.06);
  }

  window.renderNetworkSfx = async function (seconds = 45) {
    const ctx = new OfflineAudioContext({ numberOfChannels: 2, length: Math.ceil(seconds * 44100), sampleRate: 44100 });
    const sfx = new FilmSfx(ctx); sfx.out.connect(ctx.destination); cueSheet(sfx);
    const buf = await ctx.startRendering();
    const L = buf.getChannelData(0), R = buf.getChannelData(1), pcm = new Int16Array(L.length * 2); let peak = 0;
    for (let i = 0; i < L.length; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    const bytes = new Uint8Array(pcm.buffer); let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { b64: btoa(bin), peak, frames: L.length };
  };
})();

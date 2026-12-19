/* Read a social film's scenes and write what check.py needs: one .film.json for each recording the film uses.
   usage: node social-check.cjs FILM_DIR slug OUT_DIR      then check.py OUT_DIR/<slug>.<rec>.film.json REC_DIR/<rec>.log.json ...
   A film names what it leaves out: cuts: { "<rec>": { "<reason>": ["step", ...] } } */
const fs = require("fs"), path = require("path"), vm = require("vm"); const [dir, slug, out] = process.argv.slice(2);
const films = [], noop = () => {}; global.window = global; global.document = new Proxy({}, { get: () => () => ({ style: {}, append: noop, classList: { contains: () => false } }) });
const FW = global.FW = new Proxy({ film: f => films.push(f), flow: (id, a, b, head, rec, s) => ({ id, a, b, flow: { rec, ...s } }), PRESS: .15, openings: {} }, { get: (t, k) => k in t ? t[k] : noop, set: (t, k, v) => (t[k] = v, true) });
for (const m of fs.readFileSync(path.join(dir, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)) if (!/engine|openings|ring|app-rec/.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(dir, m[1]), "utf8"), m[1]);
const f = films.find(x => x.slug === slug); if (!f) throw Error("no film " + slug); const by = f.scenes.filter(s => s.flow);
if (f.scenes.some(s => /appHtml|class="app/.test(s.html || "") && !s.flow)) { console.log(slug + ": a scene shows the app without FW.flow"); process.exit(1); }
for (const rec of new Set(by.map(s => s.flow.rec))) {
  const log = JSON.parse(fs.readFileSync(path.join(dir, "films/rec", rec + ".log.json"), "utf8")), kind = n => (log.find(b => b.name === n) || {}).kind, S = by.filter(s => s.flow.rec === rec), plan = [], presses = [], tags = [];
  let last = log[0].name;
  S.forEach(s => { if (s.flow.from !== last || s !== S[0]) plan.push([s.a, "@" + s.flow.from]); s.flow.play.forEach(([n, t]) => { const p = ["click", "type"].includes(kind(n)); plan.push([p ? +(t + .15).toFixed(2) : t, n]); if (p) presses.push([t, n]); if (kind(n) === "wait") tags.push([t]); last = n.replace("@", ""); }); });
  const caps = f.caps.filter(c => S.some(s => c[0] >= s.a - .3 && c[0] < s.b)).map(c => c[2]), cut = Object.entries((f.cuts || {})[rec] || {}).flatMap(([why, names]) => names.map(n => [n, why]));
  fs.writeFileSync(path.join(out, `${slug}.${rec}.film.json`), JSON.stringify({ social: true, hold: .6, plan, presses, caps, tags, cut, a: S[0].a, e: S.at(-1).b, ends: S.map(s => s.b) })); console.log(`${slug}.${rec}`);
}

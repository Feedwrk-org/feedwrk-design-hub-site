// List every scene change that falls inside a spoken sentence, with a better time in the pause after it.
// usage: node check-cuts.cjs FILM_DIR   (prints only; edit films/<slug>.js by hand, both the a and the b)
const fs = require("fs"), path = require("path"), vm = require("vm"); const films = []; global.FW = { film: f => films.push(f) };
const dir = path.resolve(process.argv[2] || ".", "films");
for (const f of fs.readdirSync(dir)) if (f.endsWith(".js")) vm.runInThisContext(fs.readFileSync(path.join(dir, f), "utf8"));
const map = (w, x, i, o) => { if (!w) return x; for (let k = 1; k < w.length; k++) if (x <= w[k][i]) { const a = w[k - 1], b = w[k]; return a[o] + (b[o] - a[o]) * (x - a[i]) / (b[i] - a[i]); } return x; };
let bad = 0;
for (const f of films) {
  const sents = f.caps.map(c => [c[2][0][1], c[2][c[2].length - 1][1]]);
  [f.open ? ["opening", f.open.b] : ["title card", f.hero.b], ...f.scenes.map(s => [`scene ${s.id}`, s.b])].forEach(([name, u]) => {
    const t = map(f.warp, u, 1, 0), i = sents.findIndex(([a, z]) => t > a + .15 && t < z + .45); if (i < 0) return;
    const next = i + 1 < sents.length ? sents[i + 1][0] : f.T, tt = Math.min(Math.max(sents[i][1] + .5, next - .35), next - .05);
    bad++; console.log(`${f.slug}: ${name} ends at ${u} (voice ${t.toFixed(2)}), mid-sentence; use ${map(f.warp, tt, 0, 1).toFixed(2)}`);
  });
}
console.log(bad ? `${bad} cut(s) to move` : "every cut lands in a pause");

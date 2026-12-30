/* How Feedwrk works: feeds come in, one format, one catalogue, out to every channel. */
(function () {
  const SRC_C = ["#6c63e0", "#1aa1d8", "#16a394", "#eaa021", "#5b8c3a"];
  const CH = [["google", "Google", "Merchant Center"], ["meta", "Meta", "Catalogue"], ["store", "Your store", "Products and prices"], ["file", "XML or CSV", "A link or a download"]];
  const SRC_AT = [7.3, 9.4, 10.6, 11.6, 12.5], CH_AT = [30.2, 31.0, 31.95, 33.6];
  let srcW, chW, sumIn, sumOut;

  FW.film({
    slug: "how-feedwrk-works", title: "How Feedwrk works", T: 46.37, img: "how",
    intro: { tag: "Product data every<br>channel can <b>read.</b>" },
    hero: { a: 2.25, b: 6.6, title: "How Feedwrk works", sub: "Every feed in. Every channel out." },
    outro: { a: 40.95, title: "One catalogue.<br>Every channel.", sub: "Free store scan at feedwrk.com" },
    caps: [[2.48,4.38,[["How",2.48],["does",2.56],["Feedwrk",2.88],["work?",3.68]]],[4.54,7.22,[["Here",4.54],["it",4.66],["is",4.82],["in",5.06],["under",5.36],["a",5.48],["minute.",5.68]]],[7.22,9.22,[["Your",7.22],["products",7.42],["come",7.74],["in",7.86],["from",8.08],["everywhere:",8.5]]],[9.52,13.54,[["supplier",9.52],["feeds",9.88],["in",10.28],["XML",10.82],["or",11.4],["CSV,",11.76],["and",12.3],["your",12.4],["store.",12.56]]],[14.08,16.56,[["Every",14.08],["feed",14.4],["names",14.7],["things",15.02],["its",15.38],["own",15.6],["way.",15.86]]],[16.79,20.1,[["Feedwrk",16.79],["maps",17.3],["each",17.56],["field",17.88],["into",18.26],["one",18.5],["simple",18.92],["format.",19.32]]],[20.59,22.76,[["Then",20.59],["every",20.92],["product",21.16],["lands",21.42],["in",21.6],["one",21.78],["catalogue.",22.1]]],[22.76,26.9,[["Every",22.76],["supplier",23.08],["side",23.72],["by",23.96],["side,",24.32],["each",24.86],["with",25.1],["its",25.22],["sizes",25.62],["and",25.96],["price.",26.2]]],[27.79,30.6,[["From",27.79],["that",27.86],["one",28.1],["catalogue,",28.44],["products",29.2],["go",29.4],["out",29.52],["to",29.64],["Google,",29.98]]],[30.6,33.94,[["Meta,",30.6],["your",31.24],["store,",31.44],["or",31.88],["an",32.08],["XML",32.26],["or",32.58],["CSV",32.8],["file.",33.24]]],[34.72,37.08,[["Many",34.72],["feeds",35],["in.",35.26],["One",35.92],["catalogue.",36.28]]],[37.14,38.4,[["Every",37.14],["channel",37.5],["out.",37.7]]],[40.2,42.24,[["That",40.2],["is",40.52],["how",40.7],["Feedwrk",40.88],["works.",41.52]]],[42.28,44.89,[["Get",42.28],["a",42.33],["free",42.46],["store",42.7],["scan",42.96],["at",43.38],["feedwrk.com.",43.6]]]],
    // voice-time -> the time the scenes below were written against (scenes keep their own timing; the engine maps)
    warp: [[0,0],[2.25,2.25],[2.56,3.06],[3.68,3.88],[4.54,4.56],[4.82,5.19],[5.36,5.61],[5.68,6.24],[7.22,7.24],[7.74,8.12],[8.5,8.57],[9.52,9.4],[9.88,10.28],[10.28,10.7],[11.4,11.28],[12.3,11.87],[13,13.68],[14.08,14.52],[14.4,15.12],[14.7,15.4],[15.02,15.67],[15.38,16.16],[15.86,16.64],[16.79,17.16],[17.3,18.04],[17.88,18.64],[18.26,19.1],[18.92,19.75],[19.32,20.31],[20.59,21.2],[20.92,21.72],[21.42,22.13],[21.78,22.53],[22.76,23.32],[23.08,23.92],[23.72,24.35],[24.32,24.83],[24.86,25.32],[25.22,25.88],[25.96,26.44],[27.79,28.29],[28.1,28.8],[29.2,29.35],[29.52,29.93],[29.98,30.67],[30.6,31],[31.24,31.63],[31.83,32.78],[31.88,33.53],[32.26,33.95],[32.58,34.27],[33.24,34.79],[34.72,35.6],[35,36.2],[35.26,36.8],[35.92,37.07],[36.28,37.59],[37.14,38.67],[37.5,39.34],[40.2,41.12],[40.52,41.45],[40.88,42],[41.52,42.51],[42.28,43.2],[42.7,43.89],[42.96,44.33],[43.38,44.68],[46.37,47.29]],
    scenes: [
      { id: "src", a: 6.6, b: 14.52, head: "Your products come in", w: 960, h: 608,
        html: `<svg class="w" width="960" height="608" viewBox="0 0 960 608"></svg>
          <div class="card src" style="--c:#6c63e0"><b>Aster Home</b><em>XML feed</em><code>&lt;ProductName&gt;Linen duvet cover&lt;/ProductName&gt;</code></div>
          <div class="card src" style="--c:#1aa1d8"><b>Marlow</b><em>CSV file</em><code>name;groesse;preis</code></div>
          <div class="card src" style="--c:#16a394"><b>Bramble</b><em>XML feed</em><code>&lt;Nazev&gt;Hrnek&lt;/Nazev&gt;&lt;Velikost&gt;350 ml</code></div>
          <div class="card src" style="--c:#eaa021"><b>Nordhem</b><em>Uploaded XML</em><code>&lt;Bezeichnung&gt;Beistelltisch&lt;/Bezeichnung&gt;</code></div>
          <div class="card src" style="--c:#5b8c3a"><b>Your store</b><em>Connected</em><code>products, prices, stock</code></div>
          <img class="hubmk" src="i/feedwrk-mark.svg" alt="" style="left:650px;top:222px">`,
        build(fig, K) { K.$$(".src", fig).forEach((el, i) => { el.style.left = "0px"; el.style.top = (i * 126) + "px"; });
          srcW = SRC_AT.map((_, i) => { const y = 52 + i * 126; return K.wire(K.$("svg", fig), `M440 ${y} C 540 ${y}, 560 292, 640 292`); }); },
        render(t, K, fig) { K.$$(".src", fig).forEach((el, i) => K.rv(el, t, SRC_AT[i], 16));
          K.rv(K.$(".hubmk", fig), t, 6.9, 0, .5);
          srcW.forEach((w, i) => K.draw(w, t, SRC_AT[i] + .3)); } },

      { id: "fmt", a: 14.52, b: 21.2, head: "Every feed, one format", w: 760, h: 620,
        html: [["ProductName", "name", "Nazev", "Bezeichnung", "Title"], ["Size", "groesse", "Velikost", "Größe", "Size"], ["PriceVAT", "preis", "Cena", "Preis", "Price"]]
          .map((r, i) => `<div class="chips" style="top:${i * 216}px">${r.slice(0, 4).map(c => `<span class="chip">${c}</span>`).join("")}</div>
          <div class="vline" style="top:${i * 216 + 64}px;left:378.5px"></div><div class="pill" style="top:${i * 216 + 118}px"><i></i>${r[4]}</div>`).join(""),
        render(t, K, fig) {
          K.$$(".chips", fig).forEach((row, i) => K.$$(".chip", row).forEach((c, j) => { K.rv(c, t, 14.8 + i * .35 + j * .07, 10, .4); K.fade(c, t, 17.8 + i, .55, .5); }));
          K.$$(".vline", fig).forEach((el, i) => { const k = K.eo(K.lin(t, 17.5 + i, 17.9 + i)); el.style.opacity = k > 0 ? 1 : 0; el.style.transform = `scaleY(${k.toFixed(3)})`; el.style.transformOrigin = "50% 0"; });
          K.$$(".pill", fig).forEach((el, i) => K.rv(el, t, 17.8 + i, 12, .45)); } },

      { id: "cat", a: 21.2, b: 28.29, head: "One product catalogue", w: 760, h: 620,
        html: `<div class="card tbl"><h3>One catalogue</h3><div class="th"><span>PRODUCT</span><span>PRICE</span><span>SOURCE</span></div>${
          [["Linen duvet cover", "S · M · L", "€89", "Aster Home", "#d9ccaa"], ["Wool throw", "One size", "€64", "Marlow", "#3d5a45"], ["Stoneware mug", "350 · 500 ml", "€18", "Bramble", "#8a8f99"],
           ["Oak side table", "40 · 50 cm", "€149", "Nordhem", "#b08a5a"], ["Cotton bath towel", "S · M · L", "€24", "Your store", "#ece5d6"]]
          .map((r, i) => `<div class="tr"><div class="p"><span class="sw" style="background:${r[4]}"></span><span class="n">${r[0]}<small>${r[1]}</small></span></div>
            <span class="pr">${r[2]}</span><span class="s"><span class="dot" style="--c:${SRC_C[i]}"></span>${r[3]}</span></div>`).join("")}</div>`,
        render(t, K, fig) { K.rv(K.$(".tbl", fig), t, 21.35, 18, .5); K.$$(".tr", fig).forEach((el, i) => K.rv(el, t, 21.8 + i * .42, 10, .4)); } },

      { id: "chan", a: 28.29, b: 35.6, head: "Out to every channel", w: 960, h: 620,
        html: `<svg class="w" width="960" height="620" viewBox="0 0 960 620"></svg>
          <div class="card mini" style="left:30px;top:170px"><b>One catalogue</b>${SRC_C.map(c => `<div><i class="dot" style="--c:${c};width:11px;height:11px"></i><span></span></div>`).join("")}</div>
          ${CH.map((c, i) => `<div class="card ch" style="left:520px;top:${i * 164}px"><span class="ico"><img src="i/${c[0]}.svg" alt=""></span><span><b>${c[1]}</b><small>${c[2]}</small></span></div>`).join("")}`,
        build(fig, K) { chW = CH.map((_, i) => { const y = 64 + i * 164; return K.wire(K.$("svg", fig), `M240 310 C 330 310, 400 ${y}, 516 ${y}`); }); },
        render(t, K, fig) { K.rv(K.$(".mini", fig), t, 28.5, 14, .5);
          chW.forEach((w, i) => K.draw(w, t, CH_AT[i] - .45, .5)); K.$$(".ch", fig).forEach((el, i) => K.rv(el, t, CH_AT[i], 14, .45)); } },

      { id: "sum", a: 35.6, b: 40.95, head: "Many feeds in.<br>Every channel out.", w: 800, h: 720,
        // sources sit in two staggered rows, so each upper line drops through a gap in the lower row
        html: `<svg class="w" width="800" height="720" viewBox="0 0 800 720"></svg>
          ${[["Aster Home", 130, 80], ["Marlow", 400, 80], ["Bramble", 670, 80], ["Nordhem", 265, 154], ["Your store", 535, 154]]
            .map((s, i) => `<div class="card tagc" data-cx="${s[1]}" style="--c:${SRC_C[i]};top:${s[2]}px">${s[0]}</div>`).join("")}
          <div class="card box" style="left:40px;top:330px"><div class="bm"><img src="i/feedwrk-wordmark.svg" alt="Feedwrk"></div>
            <div class="pl"><span>One format</span><span>One catalogue</span></div></div>
          ${CH.map((c, i) => `<div class="card tile" style="left:${40 + i * 183}px;top:604px"><img src="i/${c[0]}.svg" alt="">${c[1]}</div>`).join("")}`,
        build(fig, K) { const svg = K.$("svg", fig);
          sumIn = [[130, 80], [400, 80], [670, 80], [265, 154], [535, 154]].map(([x, y]) => K.wire(svg, y < 100 ? `M${x} ${y + 58} L ${x} 214 C ${x} 280, 400 262, 400 330` : `M${x} ${y + 58} C ${x} 272, 400 262, 400 330`));
          sumOut = CH.map((_, i) => { const x = 125 + i * 183; return K.wire(svg, `M400 520 C 400 560, ${x} 560, ${x} 604`); }); },
        layout(fig, K) { K.$$(".tagc", fig).forEach(c => c.style.left = (+c.dataset.cx - c.offsetWidth / 2) + "px"); },
        render(t, K, fig) { K.$$(".tagc", fig).forEach((el, i) => K.rv(el, t, 35.75 + i * .12, 12, .4));
          sumIn.forEach((w, i) => K.draw(w, t, 36.5 + i * .06, .5)); K.rv(K.$(".box", fig), t, 37.0, 14, .5);
          K.$$(".pl span", fig).forEach((el, i) => K.rv(el, t, 37.3 + i * .3, 8, .4));
          sumOut.forEach((w, i) => K.draw(w, t, 38.6 + i * .08, .5)); K.$$(".tile", fig).forEach((el, i) => K.rv(el, t, 38.9 + i * .15, 12, .4)); } }
    ]
  });
})();

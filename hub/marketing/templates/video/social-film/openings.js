/* The opening pictures: FW.openings = { key: { html, photo, plain, clear, render(t, K, box) } }.
   A film picks one with open: { b, line, art: "<key>" }, or passes its own object of the same shape as art.
     html    the picture, in a box 960 x 900 px that the engine scales into the format's picture area, above the caption
     photo   optional full-frame photo behind it: img/openings/<photo>-<format>.jpg (tools/fit_product.py makes it)
     plain   optional: the same backdrop without the product, under the photo, so the product can go
     clear   with a photo: the product's box in each format, in frame px. No label and no caption may come near it
     render  draws the picture at t seconds from the first frame. box is the whole opening, photos included.
             It sets every moving part on every call, so any t can follow any other
   Hairlines, small type, real codes and prices. Blue is a line, a tick or a word, never a filled box.
   The first frame is complete: a part that arrives later is already there, pale.
   data-part marks what tools/check-openings.py measures: each label, photo and card. Load after engine.js, with openings.css. */
(function () {
  "use strict";
  const CHAIR = { "9x16": [260, 765, 820, 1325], "4x5": [272, 545, 808, 1080], "16x9": [848, 290, 1452, 895] };
  const VASE = { "9x16": [405, 765, 675, 1325], "4x5": [411, 545, 669, 1080], "16x9": [1004, 290, 1296, 895] };
  const CUSHIONS = { "9x16": [112, 800, 968, 1325], "4x5": [141, 590, 939, 1080], "16x9": [270, 333, 1180, 892] };
  const LAMP = { "9x16": [361, 765, 719, 1325], "4x5": [369, 545, 711, 1080], "16x9": [956, 290, 1344, 895] };
  const svg = (d, c = "") => `<svg class="d-i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const TICK = svg("M5 12.5l4.6 4.6L19 7.5"), LINK = svg("M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"), COPY = svg("M9 9h10v10H9zM5 15V5h10");
  const pic = (p, c = "") => `<div class="d-ph ${c}" data-img="products/${p}.webp"></div>`;
  function land(K, el, t, t0, dy, dur = .45) { const k = K.eo(K.lin(t, t0, t0 + dur)); el.style.opacity = k.toFixed(3); el.style.translate = `0 ${((1 - k) * dy).toFixed(1)}px`; }

  /* a data strip above a product photo, clear of the caption below it: three cells split by hairlines. In 16:9 it is a column beside the product.
     cell: [label, value, note, plain]. A plain note stays grey. The others turn blue and get a tick when they settle */
  const strip = (cells, side = "") => `<div class="d-strip ${side}" data-part="label strip">${cells.map(([l, v, n, plain]) => `<div class="d-cell${plain ? " plain" : ""}"><small>${l}</small><b>${v}</b><span>${TICK}<u>${n}</u></span></div>`).join("")}</div>`;
  const settle = (K, box, t, times) => K.$$(".d-cell", box).forEach((el, i) => { const k = K.eo(K.lin(t, times[i], times[i] + .35)), plain = el.classList.contains("plain"); el.style.setProperty("--k", plain ? 0 : k.toFixed(3)); if (plain) K.$("span", el).style.opacity = k.toFixed(3); });

  const NINE = [["cushions", "Linen cushion", "BR-1001"], ["throw", "Wool throw", "BR-1003"], ["vase", "Stoneware vase", "BR-1010"], ["rug", "Wool rug", "BR-1005"], ["basket", "Rattan basket", "BR-1008"], ["mirror", "Round mirror", "BR-1012"], ["table-lamp", "Table lamp", "BR-1015"], ["side-table", "Oak side table", "BR-1017"], ["lounge-chair", "Lounge chair", "BR-1019"], ["lamp", "Linear pendant", "BR-1020"]];   /* the tenth fills the row in 16:9 */
  const MAP = [["Item name", "Title", "Rattan basket"], ["Trade price", "Price", "€24.00"], ["In stock", "Stock", "86"]];
  const SHEET = [["cushions", "Linen cushion", "BR-1001", "14.50"], ["basket", "Rattan basket", "BR-1008", "24.00"], ["vase", "Stoneware vase", "BR-1010", "17.00"]];
  const offer = (n, code, price, stock, note, i) => `<div class="d-offer o${i}" data-part="card ${n}">${pic("floor-lamp")}<div class="d-of"><p><span>${n}</span><code>${code}</code></p><b>${price}</b><p class="d-line"><span>In stock</span><span>${stock}</span></p><p class="d-line d-note">${note}</p></div></div>`;

  Object.assign(FW.openings, {
    /* ---- the shop films ---- */

    /* three sources, one product, three channels: the lines draw in, then out */
    flow: {
      html: `<div class="d-flow">${[["Bramble", "XML"], ["Marlow", "CSV"], ["Your store", "Live"]].map(([a, b], i) => `<div class="d-node in n${i}" data-part="card ${a}"><b>${a}</b><code>${b}</code></div>`).join("")}
        <svg class="d-w tall up" viewBox="0 0 960 92" fill="none"><path pathLength="1" d="M150 0C150 60 480 30 480 92"/><path pathLength="1" d="M480 0V92"/><path pathLength="1" d="M810 0C810 60 480 30 480 92"/></svg>
        <svg class="d-w wide up" viewBox="0 0 150 640" fill="none"><path pathLength="1" d="M0 80C90 80 60 320 150 320"/><path pathLength="1" d="M0 320H150"/><path pathLength="1" d="M0 560C90 560 60 320 150 320"/></svg>
        <div class="d-hub" data-part="card product">${pic("lounge-chair")}<p><span>Bouclé lounge chair</span><code>BR-1019</code></p><p class="d-line"><span>€345.00</span><span>9 in stock</span></p></div>
        <svg class="d-w tall dn" viewBox="0 0 960 92" fill="none"><path pathLength="1" d="M480 0C480 60 150 30 150 92"/><path pathLength="1" d="M480 0V92"/><path pathLength="1" d="M480 0C480 60 810 30 810 92"/></svg>
        <svg class="d-w wide dn" viewBox="0 0 150 640" fill="none"><path pathLength="1" d="M0 320C90 320 60 80 150 80"/><path pathLength="1" d="M0 320H150"/><path pathLength="1" d="M0 320C90 320 60 560 150 560"/></svg>
        ${[["google", "Google"], ["meta", "Meta"], ["store", "Your store"]].map(([i, n], k) => `<div class="d-node out n${k}" data-part="card ${n}"><img src="i/${i}.svg" alt=""><b>${n}</b></div>`).join("")}</div>`,
      render(t, K, box) { const line = (s, a) => K.$$(s + " path", box).forEach((p, i) => { p.style.strokeDashoffset = (1 - K.ease(K.lin(t, a + (i % 3) * .18, a + .7 + (i % 3) * .18))).toFixed(4); });
        line(".up", -.25); line(".dn", 1.3); K.$$(".out", box).forEach((e, i) => e.style.setProperty("--k", K.eo(K.lin(t, 1.95 + i * .18, 2.3 + i * .18)).toFixed(3))); } },

    /* one lamp, and what it is called and costs in three countries */
    abroad: { photo: "lamp-op", clear: LAMP,
      html: strip([["Sweden", "Bordslampa", "1 790 kr"], ["Germany", "Tischleuchte", "159,00 €"], ["Latvia", "Galda lampa", "159,00 €"]]),
      render(t, K, box) { settle(K, box, t, [-1, .6, 1.3]); } },

    /* five suppliers, five names for the same field */
    five: {
      html: `<div class="d-mapped d-five" data-part="card five">${pic("rug")}<div class="d-map">${[["Kestrel", "XML", "ProductSKU", "KC-2041"], ["Marlow", "CSV", "product_code", "M20449"], ["Bramble", "Excel", "Item code", "BR-1008"], ["Nordhem", "XML", "Artikelnummer", "NH-310"], ["Aster", "CSV", "kods", "AC-77"]].map(([a, f, n, v]) => `<div class="d-row"><b>${a}</b><em>${f}</em><code>${n}</code><span>${v}</span></div>`).join("")}</div></div>`,
      render(t, K, box) { K.$$(".d-row", box).forEach((el, i) => { const k = K.eo(K.lin(t, i * .42 - .4, i * .42)); el.style.opacity = (.22 + .78 * k).toFixed(3); K.$("code", el).style.color = k > .5 ? "#005a9e" : ""; }); } },

    /* a German shop page whose text is still English, until it is not */
    german: {
      html: `<div class="d-shop" data-part="card shop"><header><i></i><i></i><i></i><code>aster-home.de</code><em></em></header>${pic("cushions")}<div class="d-txt"><h4></h4><p></p><p></p></div><div class="d-line"><b>29,00 €</b><span></span></div></div>`,
      render(t, K, box) { const de = t >= 1.15, k = de ? K.eo(K.lin(t, 1.15, 1.6)) : 1 - K.lin(t, .9, 1.15), p = K.$$(".d-txt p", box); K.$("em", box).textContent = de ? "Deutsch" : "English"; K.$("em", box).classList.toggle("on", de);
        K.$("h4", box).textContent = de ? "Leinenkissen, Salbei" : "Linen cushion, sage"; p[0].textContent = de ? "Gewaschenes Leinen, weiche Füllung." : "Washed linen with a soft filling."; p[1].textContent = de ? "Der Bezug ist bei 30 Grad waschbar." : "The cover washes at 30 degrees.";
        K.$(".d-line span", box).textContent = de ? "Auf Lager" : "In stock"; K.$(".d-txt", box).style.opacity = K.$(".d-line span", box).style.opacity = k.toFixed(3); } },

    /* a supplier's PDF, retyped one field at a time */
    typing: {
      html: `<div class="d-pdf" data-part="card pdf"><header>${svg("M7 3h7l5 5v13H7zM14 3v5h5")}<code>Bramble_range_2027.pdf</code><span>Page 3 of 24</span></header>${pic("throw")}<div class="d-form">${["Title", "Price", "Size"].map(l => `<div><small>${l}</small><b></b></div>`).join("")}</div><div class="d-count"><span><b></b> of 240 typed in</span><i><u></u></i></div></div>`,
      render(t, K, box) { const W = ["Wool throw, oat", "39.00", "130 × 170 cm"], A = [-.5, 1.3, 2], B = [1.1, 1.8, 3]; K.$$(".d-form div", box).forEach((el, i) => { const n = Math.round(K.lin(t, A[i], B[i]) * W[i].length), on = t >= A[i] && t < (A[i + 1] ?? 99); K.$("b", el).innerHTML = W[i].slice(0, n) + (on ? `<i style="opacity:${t > B[i] && Math.floor(t * 2.5) % 2 ? 0 : 1}"></i>` : ""); el.classList.toggle("on", on); });
        K.$(".d-count b", box).textContent = t >= 3.1 ? 38 : 37; K.$(".d-count u", box).style.width = (t >= 3.1 ? 38 : 37) / 2.4 + "%"; } },

    /* one colour, three suppliers, three words for it */
    greens: { photo: "cushions-op", clear: CUSHIONS,
      html: strip([["Bramble, XML", "Sage", "Colour", 1], ["Marlow, Excel", "Green 04", "Col.", 1], ["Nordhem, CSV", "Salbei", "Farbe", 1]], "right"),
      render(t, K, box) { settle(K, box, t, [-1, .5, 1.1]); K.$$(".d-cell", box).forEach((e, i) => e.style.opacity = (.3 + .7 * K.eo(K.lin(t, [-1, .4, 1][i], [-1, .4, 1][i] + .4))).toFixed(3)); } },

    /* an import template, filled in by hand */
    template: {
      html: `<div class="d-sheet d-fill" data-part="card template"><div class="d-hd"><code>sku</code><code>title</code><code class="num">price</code></div>${SHEET.map(([p, n, c, v]) => `<div class="d-tr"><code>${c}</code><span>${pic(p)}<b></b></span><code class="num"></code></div>`).join("")}<div class="d-count"><span>Row <b></b> of 2,140</span><i><u></u></i></div></div>`,
      render(t, K, box) { const s = SHEET[1][1], n = Math.round(K.lin(t, -.3, 1.4) * s.length), m = K.lin(t, 2.2, 3.6); K.$$(".d-tr", box).forEach((el, i) => { const b = K.$("b", el), c = K.$(".num", el), v = SHEET[i][3];
          const txt = i === 0 ? SHEET[0][1] : i === 1 ? s.slice(0, n) : SHEET[2][1].slice(0, Math.round(m * SHEET[2][1].length)), on = i === 1 ? t < 2.2 : i === 2 && t >= 2.2; b.innerHTML = txt + (on ? "<i></i>" : ""); c.textContent = i === 0 || (i === 1 && t >= 1.8) ? v : ""; el.classList.toggle("on", on); });
        K.$(".d-count b", box).textContent = t >= 2.2 ? "838" : "837"; K.$(".d-count u", box).style.width = "39.1%"; } },

    /* a launch that waits: how much of the text is translated */
    waiting: { photo: "vase-op", clear: VASE,
      html: strip([["Titles", "214 of 640", "Translated", 1], ["Descriptions", "88 of 640", "Translated", 1], ["Size charts", "0 of 120", "Not started", 1]]),
      render(t, K, box) { settle(K, box, t, [-1, -1, -1]); const b = K.$$(".d-cell b", box); b[0].textContent = `${214 + Math.floor(Math.max(0, t) / .9)} of 640`; b[1].textContent = `${88 + Math.floor(Math.max(0, t) / 1.7)} of 640`; } },

    /* ---- the supplier and feature films ---- */

    /* one link, and the products under it arrive one by one */
    onelink: {
      html: `<div class="d-link" data-part="card link">${LINK}<div><small>XML link</small><b>Aster Home</b></div><code>…/aster-home.xml</code><span class="d-btn">${COPY}Copy link</span></div>
        <div class="d-grid">${NINE.map(([p, n, c]) => `<div class="d-tile" data-part="photo ${p}">${pic(p)}<p><span>${n}</span><code>${c}</code></p></div>`).join("")}</div>`,
      render(t, K, box) { K.$$(".d-tile", box).forEach((el, i) => { const k = i < 2 ? 1 : K.eo(K.lin(t, .1 + (i - 2) * .18, .55 + (i - 2) * .18)); el.style.opacity = (.3 + .7 * k).toFixed(3); el.style.filter = `grayscale(${(1 - k).toFixed(3)})`; }); } },

    /* the new cushions, and the retailers who have them */
    collection: { photo: "cushions-op", clear: CUSHIONS,
      html: strip([["Retailer", "Aster Home", "In their feed"], ["Retailer", "Kestrel", "In their feed"], ["Retailer", "Marlow", "In their feed"]], "right"),
      render(t, K, box) { settle(K, box, t, [-1, .5, 1.1]); } },

    /* the list price, the agreed discount, and what Nordhem pays */
    deal: { photo: "vase-op", clear: VASE,
      html: strip([["List price", "€39.00", "Unchanged", 1], ["Agreed", "−15%", "Nordhem only", 1], ["Nordhem", "€33.15", "In their feed"]]),
      render(t, K, box) { settle(K, box, t, [-1, .5, 1.2]); } },

    /* price and stock change, and the feeds follow */
    moves: { photo: "chair-op", clear: CHAIR,
      html: strip([["Price", "", "was €689.00", 1], ["In stock", "", "was 14", 1], ["Feeds updated", "", "All up to date"]]),
      render(t, K, box) { const n = t >= .5, b = K.$$(".d-cell b", box), done = Math.max(0, Math.min(12, Math.floor((t - .8) / .1) + 1));
        b[0].textContent = n ? "€659.00" : "€689.00"; b[1].textContent = n ? "9" : "14"; b[2].textContent = `${done} of 12`; settle(K, box, t, [.5, .6, 2]); } },

    /* each of the supplier's columns draws its line to the right field */
    matched: {
      html: `<div class="d-mapped" data-part="card product">${pic("basket")}<div class="d-map">${MAP.map(([a, b, v]) => `<div class="d-row"><code>${a}</code><i></i><b>${b}</b><span>${v}</span></div>`).join("")}</div></div>`,
      render(t, K, box) { K.$$(".d-row", box).forEach((el, i) => { const a = .2 + i * .45; el.style.setProperty("--d", K.ease(K.lin(t, a, a + .45)).toFixed(3)); el.style.setProperty("--k", K.eo(K.lin(t, a + .35, a + .65)).toFixed(3)); }); } },

    /* two lamps are in the catalogue; the new one waits, pale, then joins and the count goes up */
    joins: {
      html: `<div class="d-cat" data-part="card catalogue"><header><b>Lighting</b><code>Type is Lighting</code><span></span></header>
        <div class="d-new"><div class="d-slot">${pic("lamp")}</div><p><span>Linear pendant</span><code>BR-1020</code><em>${TICK}Added by the rule</em></p></div>
        <div class="d-old">${[["floor-lamp", "Dome floor lamp", "BR-1016"], ["table-lamp", "Table lamp", "BR-1015"]].map(([p, n, c]) => `<div>${pic(p)}<p><span>${n}</span><code>${c}</code></p></div>`).join("")}</div></div>`,
      render(t, K, box) { const k = K.eo(K.lin(t, .35, .9)), el = K.$(".d-new", box); K.$(".d-ph", el).style.cssText += `;opacity:${(.34 + .66 * k).toFixed(3)};filter:grayscale(${(1 - k).toFixed(3)});transform:scale(${(1.06 - .06 * k).toFixed(4)})`;
        K.$("p", el).style.opacity = k.toFixed(3); el.style.setProperty("--k", k.toFixed(3)); K.$("header span", box).textContent = `${t >= .7 ? 3 : 2} products`; } },

    /* a sheet with one column being renamed */
    header: {
      html: `<div class="d-sheet" data-part="card sheet"><div class="d-hd"><code>sku</code><code class="on"><s>title</s><b></b><i></i></code><code class="num">price</code></div>${SHEET.map(([p, n, c, v]) => `<div class="d-tr"><code>${c}</code><span class="on">${pic(p)}${n}</span><code class="num">${v}</code></div>`).join("")}</div>`,
      render(t, K, box) { const s = "Product name"; K.$(".d-hd b", box).textContent = s.slice(0, Math.round(K.lin(t, .5, 1.6) * s.length)); K.$(".d-hd s", box).classList.toggle("off", t >= .3);
        K.$(".d-hd i", box).style.opacity = Math.floor(t * 2.5) % 2 && t > 1.7 ? 0 : 1; } },

    /* the same lamp from two suppliers; a thin ring finds the cheaper one */
    offers: {
      html: offer("Bramble", "BR-1016", "€69.00", 26, "€4.83 more", 0) + offer("Marlow", "M20467", "€64.17", 45, `${TICK}Cheapest in stock`, 1),
      render(t, K, box) { K.$(".o1", box).style.setProperty("--k", K.eo(K.lin(t, .8, 1.2)).toFixed(3)); K.$$(".d-note", box).forEach(e => e.style.opacity = K.eo(K.lin(t, .9, 1.3)).toFixed(3)); } },

    /* your price, the rule, and the price Nordhem gets */
    ruled: { photo: "chair-op", clear: CHAIR,
      html: strip([["Your price", "€345.00", "Unchanged", 1], ["Rule", "Lower by 10%", "Ending .95", 1], ["Nordhem", "€310.95", "12 prices set"]]),
      render(t, K, box) { settle(K, box, t, [-1, .5, 1.2]); } }
  });
})();

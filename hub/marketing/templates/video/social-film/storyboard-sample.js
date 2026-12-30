/* Storyboard: Half the file is empty. Add build()/render(), caps and warp to turn it into the film. */
FW.film({ grid: true,
  slug: "empty-file", title: "Half the file is empty", T: 28, img: "how",
  problem: "Supplier files arrive with weights, materials and colours missing. The shop chases the supplier and waits, or fills the gaps itself and risks returns.",
  open: { b: 3.2, line: "2,140 rows. Filled in by hand.", art: "template",
    motion: "Titles are typed into the empty cells, row by row. The row count goes up." },
  end: { a: 24.6 },
  css: `.q{left:0;top:0;width:860px;display:flex;flex-direction:column;gap:24px}
.q .card{position:relative;padding:26px 30px;font:400 28px/1.35 Inter,sans-serif}
.q h4{margin:0 0 12px;font:600 30px/1.2 Inter,sans-serif;display:flex;align-items:center;gap:14px}
.q .rw{display:grid;grid-template-columns:var(--g);gap:14px;align-items:center;min-height:62px;border-top:1px solid #ececef}
.q .rw.hd{min-height:44px;border:0;font-size:22px;color:#52525b}
.q .no{height:38px;border-radius:7px;background:#fde8d8;color:#c2410c;display:grid;place-items:center;font-weight:500}
.q .mono{font-family:"IBM Plex Mono",monospace;font-size:25px}
.q .mut{color:#52525b}.q .nw{color:#0071c6;font-weight:600}
.q .pl{display:inline-block;border-radius:999px;padding:10px 22px;font:600 25px/1.2 Inter,sans-serif;background:#e3eef8;color:#005a9e}
.q .pl.o{background:#fde8d8;color:#c2410c}.q .pl.g{background:#f1f1f3;color:#3f3f46}
.q .days{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;text-align:center}
.q .days span{padding:14px 0;border-radius:10px;background:#fff;color:#52525b;font:500 26px/1 Inter,sans-serif}.q .days .on{background:#0071c6;color:#fff}
.q .ph3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.q .ph{border-radius:10px;height:var(--h,150px);background:repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 5px,transparent 5px 13px),var(--c)}
.q .ph3 small{display:block;margin-top:8px;font:400 22px/1.2 "IBM Plex Mono",monospace;color:#52525b}
.q .sel{outline:5px solid #0071c6;outline-offset:4px}
.q .bar{height:12px;border-radius:6px;background:#e4e4e7;margin-top:16px}.q .bar i{display:block;height:100%;border-radius:6px;background:#0071c6}
.q .sw{width:34px;height:34px;border-radius:8px;background:#27406b}
.q .bx{width:30px;height:30px;border-radius:7px;border:2px solid #a1a1aa}.q .bx.on{background:#0071c6;border-color:#0071c6}
.q mark{background:#fde8d8;color:inherit;border-radius:4px;padding:2px 4px}
.q .cu{display:inline-block;width:3px;height:30px;background:#0071c6;vertical-align:-5px;margin-left:3px}`,
  scenes: [
    { id: "gaps", a: 3.2, b: 10.6, head: "The file arrives", w: 860, cap: 4,
      html: "<div class=\"q\"><div class=\"card\"><h4><i class=\"dot\" style=\"--c:#eaa021\"></i>Nordhem_spring.xlsx</h4><div class=\"rw hd\" style=\"--g:150px 1fr 1fr 1fr\"><span>SKU</span><span>Weight</span><span>Material</span><span>Colour</span></div><div class=\"rw \" style=\"--g:150px 1fr 1fr 1fr\"><span>NH-401</span><span class=\"no\">empty</span><span class=\"no\">empty</span><span>Sand</span></div><div class=\"rw \" style=\"--g:150px 1fr 1fr 1fr\"><span>NH-402</span><span>0.4 kg</span><span class=\"no\">empty</span><span class=\"no\">empty</span></div><div class=\"rw \" style=\"--g:150px 1fr 1fr 1fr\"><span>NH-403</span><span class=\"no\">empty</span><span>Wool</span><span class=\"no\">empty</span></div><div class=\"rw \" style=\"--g:150px 1fr 1fr 1fr\"><span>NH-404</span><span class=\"no\">empty</span><span class=\"no\">empty</span><span>Moss</span></div></div></div>",
      vo: ["Does this sound like you?", "The supplier's file arrives.", "No weights.", "No materials.", "Half the colours are missing."],
      motion: "The rows come in one by one. Each column's empty cells turn orange on the word that names it." },
    { id: "wait", a: 10.6, b: 17.6, head: "So you ask, and wait", w: 860, cap: 1,
      html: "<div class=\"q\"><div class=\"card\"><h4>To: Nordhem</h4><span class=\"mut\">Could you send the weights and materials for the spring range?</span></div><div class=\"days\"><span class=\"\">Mon</span><span class=\"\">Tue</span><span class=\"\">Wed</span><span class=\"on\">Thu</span><span class=\"\">Fri</span></div><div class=\"card\"><h4>New products</h4><span class=\"pl g\">48 drafts</span> &nbsp; <span class=\"pl g\">0 live</span></div></div>",
      vo: ["So you email them, and wait.", "The products sit in drafts all week."],
      motion: "The email lands on “email”. The blue day moves from Monday to Friday while the drafts stay at 48." },
    { id: "guess", a: 17.6, b: 24.6, head: "Or you guess", w: 860, cap: 1,
      html: "<div class=\"q\"><div class=\"card\"><h4><i class=\"dot\" style=\"--c:#eaa021\"></i>Merino jumper, moss</h4><div class=\"rw \" style=\"--g:220px 1fr\"><span>Material</span><span>Cotton?<i class=\"cu\"></i></span></div><div class=\"rw \" style=\"--g:220px 1fr\"><span>Weight</span><span>0.3 kg?</span></div></div><div class=\"card\"><h4>Return</h4>Reason: not as described<br><br><span class=\"pl o\">Refund €64</span></div></div>",
      vo: ["Or you fill the gaps yourself.", "And the returns show where you guessed wrong.", "Sound familiar?"],
      motion: "The two guesses are typed in. The return card arrives on “returns”." },
  ]
});

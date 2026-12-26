# Social film

The template for Feedwrk's social films: 30 to 60 s, with voice and captions, drawn in code in 9:16, 4:5 and 16:9. The rules are in **Social films** (`21-social-films.md`). The sample is "How Feedwrk works".

Every new film uses `open` and `end`. It opens on the problem and closes on the fixed end card. The sample film still uses the older framing (`intro`, `hero` and `outro`). Do not copy its opening or its end card. Copy them from `storyboard-sample.js`.

Every new film sets `grid: true`, so it sits on the 90 px squares (**Grid**, section 7). `storyboard-sample.js` already has it. Approved films leave it out and do not change.

| File | What it is |
|---|---|
| `index.html` | The player. Loads the engine, the openings and each film. Serve the folder over HTTP to play it with sound |
| `engine.js` | Layout table, clock, opening, title and end cards, captions, recording mode. Its header comment documents a film entry |
| `engine.css` | The stage, the card kit, the caption style and the app window of feature films |
| `openings.js`, `openings.css` | The seventeen opening pictures. The header comment of `openings.js` documents an opening |
| `openings.html` | All the openings and the end card, looping, in each format. Open it to pick one |
| `films/how-feedwrk-works.js` | The sample film. Older framing |
| `audio/`, `img/`, `i/` | The sample's voice, its title and end images in three formats, the logos |
| `img/openings/`, `img/products/` | The openings' full-frame photos and small product photos |
| `storyboard.html` | The storyboard page. Copy it for a new set of films |
| `storyboard-sample.js` | A sample storyboard entry. It has the same shape as a film |
| `storyboard.js`, `storyboard.css` | Draw the frames from the engine's layout table and styles |
| `tools/fit_images.py` | Fits a title or end image to the three formats. `--subject` centres the glass by hand |
| `tools/fit_product.py` | Fits a product photo to the full frame in the three formats, for an opening. Can also write the backdrop without the product |
| `tools/check-openings.py` | Checks that no opening label comes near the product, the frame edge or the area the apps cover |
| `tools/align.py` | Times the caption words from the voice and writes the `warp` table |
| `tools/check-cuts.cjs` | Lists scene changes that land inside a sentence |
| `tools/shot.py` | Makes a contact sheet of check frames |
| `tools/check-motion.py` | Goes through every frame: jumps, flashes, an outline off its word, text over text, a heading too close to its card |
| `ring.js` | `FW.ring`: the one blue outline that follows the voice. Its header comment shows how to use it |
| `app-rec.js` | Plays a recording of the real app inside a scene: beats, cursor, rings and zoom, all from time. Its header comment documents a scene |
| `tools/record_app.py` | Records the running app for `app-rec.js` |

## Make a film

1. Copy this folder. Write one entry per film from `storyboard-sample.js`, and load it in `storyboard.html`.
2. Pick an opening in `openings.html` and write its line in `open`. The voice starts at once, and every sentence has its caption, over the opening too. Set `end.a` so the end card holds for 3 s or more.
3. Get the storyboard approved. Fix every red note under a frame first.
4. Render the voice in one take (**Voiceover**) and save it as `audio/<slug>.mp3`. For a film without a voice, skip this step and step 6, and write the captions in step 5 as `caps: FW.say([[start, "The sentence."], …], T)`.
5. Copy the entry to `films/<slug>.js`. Add each scene's height `h`, its `build` or `render`, and `caps`: one `[start, end, [[word, start], …]]` per sentence, with the times the scenes were planned for.
6. Run `align.py`. Paste `caps` and `warp` into the film.
7. Run `check-cuts.cjs`. Move every scene change it lists.
8. Run `check-motion.py` and fix what it lists. Run `shot.py` with `auto` in all three formats, and go through the checks in **Social films**.
9. Get the code film approved, then record the MP4s: open `index.html#rec-<slug>-<format>`, call `window.__render(t)` for each frame and add the voice.

## Show the real app

A feature film puts a recording of the app in each scene (**Social films**, Feature films). Give the scene both windows, and a size for each layout:

```js
{ id: "s1", a: 3.4, b: 7.4, head: "Name it", w: 960, h: 800, w16: 1400, h16: 710,
  html: `<div class="app t"><img src="img/app/name-t.webp" alt=""></div><div class="app w"><img src="img/app/name-w.webp" alt=""></div>` }
```

That is enough for a storyboard. Inside a window, `.cur` is the cursor, `.rip` its press and `.ring` a ring around a result.

For a new film, record the app with `../walkthrough/flow.py` and play it with `FW.flow`: see **Social films**, Record and play. The older way follows, for films made before 16 December 2026. Record the app with `tools/record_app.py`, load `app-rec.js` after `engine.js`, and play the recording:

```js
{ id: "s1", a: 3, b: 7, head: "Name it", w: 960, h: 800, w16: 1400, h16: 710, html: FW.appHtml,
  build(fig) { FW.appLoad("catalogue-rule", fig); },
  render(t, K, fig) { FW.appDraw(t, K, fig, { start: "new", play: [["name", 4.9]], cur: [["name", 3.7, true]] }); } }
```

## Add an opening

1. Make the photo with `fit_product.py` if the picture fills the frame. It prints the `clear` box.
2. Pass an object of the same shape as an entry in `openings.js` as the film's `art`. Put its styles in the film's `css`.
3. If other films can use it, add it to `openings.js`, `openings.css` and the list in `openings.html`.
4. Run `check-openings.py`. It reads `openings.html`, so it only covers the openings listed there.

The first frame must already show the problem. Draw everything from `t`, with no CSS animation.

`engine.js` and `engine.css` are shared. Put styles that only one film needs in that film's `css`.

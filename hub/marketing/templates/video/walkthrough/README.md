# Walkthrough

Films a job that was really done in the app. The rules are in **Walkthroughs** (`15-walkthroughs.md`), Film what was done.

| File | What it does |
|---|---|
| `flow.py` | Does the job in the running app and records it: `rec/<name>.js` for the film, `rec/<name>.log.json` for the check |
| `film.py`, `film.html` | Build the page from the recording: parts, captions, outlines. The cursor comes from the recording |
| `social-check.cjs` | Reads a social film that shows the app, and writes what `check.py` needs |
| `check.py` | Compares the film, the recording, a second run, the app's code and the API. Exits 1 on a problem |
| `viewer-check.md` | What to ask a fresh Claude, which follows the film as a new user |

## Make one

1. Start the app and the backend on your computer, with made-up data and the viewer's account type.
2. Write the take: `f.start(...)`, then one `f.click`, `f.type`, `f.scroll` or `f.wait` for each thing a person does. `until` is what the app shows when the step is done. `f.mark` names something the film may outline.
3. Write the parts and call `film.build(parts, "rec/<name>.js", "<name>.html")`.
4. Do the job a second time with `Flow(..., again=True)`, saved to `again/`.
5. `python3 check.py <name>.film.json rec/<name>.log.json <app repo> <openapi.json> --again again/<name>.log.json --filmed <the copy you filmed> --table truth.md`, with the app and the API on the newest `main`. Without `--again` and `--filmed` the film keeps its Draft badge.
6. Do the viewer's check (`viewer-check.md`).
7. Record the page with `../record.py`.

## For a social film

Record with `Flow(page, name, base, size=(840, 426), k=2.5, boxes=[])` for 16:9, and with `size=(480, 400)` as `<name>-t` for 9:16 and 4:5. Play the steps with `FW.flow` in `../social-film/app-rec.js`. Then:

    node social-check.cjs FILM_DIR <slug> OUT
    python3 check.py OUT/<slug>.<recording>.film.json FILM_DIR/films/rec/<recording>.log.json <app repo> <openapi.json> --again again/<recording>.log.json --filmed <the copy you filmed>

Then the viewer's check, as above.

## When it stops

| It says | Do |
|---|---|
| control not on screen, disabled or covered | The flow is different from your script. Look at the app, then change the script |
| the menu item is called ... here, but the app names it ... | The name changes with the state of the account. Use the button the app shows for that step |
| pressing ... changed nothing | That step is not needed, or it is the wrong control |
| ... was done in the app but is not in the film | Show the step, or give the reason it is left out |
| ... is not on the screen | Change the caption to what the app shows |

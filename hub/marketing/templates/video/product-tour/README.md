# Product tour template

The film "Feedwrk, both sides" (2:19, December 2026), kept so it can be changed and made again. Rules: **Product tours** (`22-product-tours.md`).

| File | What it is |
|---|---|
| `film.html`, `film.css`, `film.js` | The film. Every frame is drawn from time alone: `__render(t)` |
| `scenes.json` | Each scene's length and where its voice lines start; `stretch` slows the picture |
| `vo/lines.json` | The captions, by scene. `vo/tts.txt` is the same text as the voice says it ("Feedwork", "sixty-five percent") |
| `vo/take.wav` | The voice take (Achird, 18 Dec 2026). `vo/words.json` holds each word's time in it |
| `setup.sh` | Copies the pictures and cuts the app clips from the sample films. Run it first |
| `align.py` | Times each word of the take (needs `pip install pocketsphinx`) |
| `timing.py` | Writes the caption times and scene lengths into `film.js`, and `vo/cuts.json` |
| `rec.py A B out.mp4` | Records frames A to B (30 a second) to one file. Run two halves at once, then join them |
| `mix.py silent.mp4 out.mp4` | Places the voice line by line, puts the music under it, makes the final file |
| `check_sync.py` | Checks the captions against the mixed voice |

```sh
./setup.sh
python3 rec.py 0 2082 a.mp4 & python3 rec.py 2082 4165 b.mp4 & wait
printf "file a.mp4\nfile b.mp4\n" > l.txt && ffmpeg -f concat -i l.txt -c copy silent.mp4
python3 mix.py silent.mp4 product-tour.mp4 && python3 check_sync.py
```

The page needs Playwright with Chromium and ffmpeg. Fonts load from Google Fonts.

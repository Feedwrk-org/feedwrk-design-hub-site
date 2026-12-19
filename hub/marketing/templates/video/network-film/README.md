# Network film

The Feedwrk network film, kept as a template: 45 s, on why product data has to be live and how Feedwrk joins suppliers and retailers. It runs under the home hero of feedwrk.com. Made December 2026 for the wholesale home page.

| Page | Final video | Style |
|---|---|---|
| `../network-film.html` | `media/network-film.mp4` | intro-film-v2's: faint tint-blue to tint-sand ground, centred title, statements and end card |

1920 x 1080, 30 fps, light theme, 45 s. Voice −17 LUFS, final peak −1.4 dBTP.

## Exceptions the owner asked for

Since 16 December 2026 these are the rules for every landing page film (**Landing page films**), so they are no longer exceptions. They stay out of other types.

- intro-film-v2's exceptions: no label above captions, captions at 64px, no footer, no button, centred text, a gradient ground. The ground and `.v-center` styles are in the page's own `<style>`.
- 45 s and five steps plus title and end (the film guide says 20–40 s).
- No end-card action: no button and no free scan. The film is for suppliers and retailers who need live data sync.
- The voice speaks about "suppliers" and "retailers" rather than to one "you", because it addresses both sides.
- No code-motion ground, so no River air in the effects.

## Story

| Time | Step | Scene | Voice |
|---|---|---|---|
| 0:00 | Title | "Commerce runs on live product data" | Every sale starts with product data, and it has to be live. |
| 0:05 | AI | One number, +693% | AI is a new way to find products. Its traffic to US stores grew almost eightfold. |
| 0:12 | Missing data | Bars, 70% and 65% (key) | When product information is missing, 65% of shoppers walk away. |
| 0:19 | Snapshots | One number, 4 (a count of routes) | Yet supplier data still arrives as snapshots: an email, an FTP drop, a portal upload. |
| 0:26 | Suppliers | Centred statement | With Feedwrk, suppliers keep one live link to every retailer, read every hour or every day. |
| 0:33 | Retailers | Centred statement | Retailers keep every product current, and complete enough for search and AI to read. |
| 0:40 | End | "Live data, supplier to retailer" | Feedwrk. Live data, supplier to retailer. |

Product claims ("read every hour or every day", XML or CSV in the retailer's own format) are the ones checked against feedwrk-backend for feedwrk.com/suppliers.

## Sources for the numbers

- Adobe Analytics: AI traffic to US retail sites +693% year on year, Nov–Dec 2025.
- Akeneo, 2025 Consumer Returns Report: 70% buy a different product, 65% abandon when product information is missing.

## Sound

- **Voice:** one take in Figma Weave (Gemini 3.8 Flash TTS, Achird, en-GB, the **Voiceover** style prompt). The model returns 24 kHz. The first take for this script skipped two lines: check a take's length against the script (about 2.4 words a second) before cutting it. The take had pauses at commas as well as sentences, so it was cut at the sentence pauses by hand (60 ms padding, 30 ms fades), the same steps as `vo_mix.py`.
- **Music:** `assets/Music/feedwrk-music-v1.mp3`, as **Sound** says.
- **Effects:** `sound/network-sfx.js` is a plain Web Audio port of `intro-film/sound/film-sfx.ts`: the same five sound types and settings, seeded noise, no oscillators, and no audiorective dependency. Open it in Chromium and call `window.renderNetworkSfx(45)`; it returns 16-bit stereo PCM as base64. The cue sheet is at the bottom of the file.
- **Mix:** `sound/mix.sh` is `intro-film/mix.sh` with one change: the limiter at −1.5 dB with `level=0`. ffmpeg's `alimiter` auto-levels by default, which pushed the AAC file over −1 dBTP.

## Files

| File | What |
|---|---|
| `media/network-film.mp4` | Final: voice, music and effects mixed |
| `media/network-film-voice.mp3` | The voice alone |
| `media/network-film.srt`, `.vo.json`, `.tts.txt` | Subtitles, line timings, voice text |
| `sound/network-sfx.js`, `sound/mix.sh` | Effects cue sheet and render, the final mix |

Before using the music or the AI voice in paid ads, check the commercial-use terms of Figma Weave and of the models that made them (MiniMax, Google).

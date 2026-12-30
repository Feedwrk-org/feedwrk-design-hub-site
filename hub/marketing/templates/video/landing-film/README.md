# Landing page film

The template for films on feedwrk.com that explain why something is needed. Rules: **Landing page films** (`16-feature-films.md`).

| File | What |
|---|---|
| `../landing-film.html` | The sample: an app page film about Enrich, 40 s, with one of each scene |
| `../landing-film.css` | The look. Do not change it for one film |
| `check.py` | Checks length, sources, type size, margins, panel colours, order, voice speed and button names |

    python3 ../build.py film.html out.html
    python3 check.py out.html --app <modern-ux-shine, newest main> --sheet sheet.jpg
    python3 ../record.py out.html out --name <slug>

`STORY.landing` holds the viewer, the version (`home` or `app`), the page it plays on, and the source of every figure.
The sample has no voice yet. Its figures: 65% is from Akeneo's 2025 Consumer Returns Report. The coverage figures are the demo store's, as on feedwrk.com/apps/enrich.

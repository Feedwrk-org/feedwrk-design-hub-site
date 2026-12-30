# Overview template

`overview.html` is the reference overview artifact, "Where Feedwrk sits" (21 Dec 2026). Copy it, keep the parts the new idea needs, and change the words, the figure data (`D`, `LOGOS`, `VIEW`) and the file cards (`FILES`). Rules: **Overview artifacts** (`24-overview-artifacts.md`).

To publish it as one page: `node scripts/standalone.mjs systems/marketing/templates/overview/overview.html out.html` after `npm run build`, then inline the `../assets/` images (the artifact build turns them into data URIs).

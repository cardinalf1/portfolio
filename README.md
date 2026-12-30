# Raghav Bahadur portfolio

One page: a short film made of live web parts and pixel art (not a video), about how Raghav works and what he has made. Scrolling down plays it, scrolling up rewinds it. It never moves by itself.

## Run it

    python3 build.py        # writes dist/index.html
    open dist/index.html    # or serve dist/ with any static host

The build needs Python and Node. Deploy the whole `dist/` folder: `index.html`, `llms.txt` (plain text for AI agents), and `film.html` and `30s.html`, which redirect old links. Fonts load from Google Fonts, everything else is inlined. Deploy it as is (Netlify, Vercel, GitHub Pages, any host).

## Deploy

Pushing to `main` deploys to GitHub Pages: `.github/workflows/pages.yml` runs `python3 build.py` (with Node, for the plain text pages) and publishes `dist/`. `dist/` is not committed.

## Change the words

Open `CONTENT.md`. Every scene lists its text and the file to edit. Then rebuild. Before publishing, set your real email in `src/js/10-content.js` (`SITE.email`) and add links in `SITE.links` if you want them.

## Layout

- `src/head.html` tab title, meta
- `src/styles.css` all styling
- `src/body.html` top bar, section buttons and scroll cue
- `src/js/00-core.js` helpers
- `src/js/05-pixel.js` the pixel art layer: pixel size, sprites, dithering
- `src/js/10-content.js` project data, timeline, email
- `src/js/20-art.js` the pixel pictures, drawn in code
- `src/js/30-director.js` the beats (all on-screen words), element motion, cursor agents, camera, confetti, timing
- `src/js/35-gags.js` the usage limit window and the resume button that runs away
- `src/js/40-extras.js` opening slate, section links (`#projects`), copy email, hidden jokes, printing
- `src/moved.html` redirect for old addresses
- `lib/` third party files, inlined by build: anime (timelines), Lenis (smooth scroll), simplex-noise (cursor drift)
- `tools/capture.py` still frames for review
- `tools/plain.js` builds the plain text version (`src/plain.html`, `src/llms.txt`) from the content; `build.py` runs it when Node is installed
- `AGENTS.md` rules for AI agents working on this repo

## Test

`python3 tools/capture.py 0 30000 60000` saves screenshots. In the browser console, `__film.snap(ms)` jumps to a time. Software rendering is slow, so judge smoothness on a real GPU.

## Watch it

Open `index.html` and scroll. The section buttons jump. `#projects` or `#contact` in the address opens at that section. Printing gives a plain document.

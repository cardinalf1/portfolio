# Instructions for agents working on this repo

Read README.md and CONTENT.md first. Build with `python3 build.py`. Never edit `dist/` by hand.

## Content rules (non negotiable)
- No em dashes or en dashes anywhere. Check with grep for the characters U+2014 and U+2013 in src; the count must be 0.
- Never claim Raghav built the Team Cardinal race car. He built the website and the management portal.
- Scrub is designed, not built. Never present it as finished.
- Do not advertise libraries or tech stack on the page.
- Pure monochrome: black background, white text, grey borders, mono fonts. No colour.
- Do not praise him. State what a thing is, what his part was and what is wrong with it. No boasting about speed, counts or rank. Team results are always team results.
- Iron Curtain is built on Open Historia (open source, other people's work). Always say so.
- He works for free and is open to unpaid work and internships. Tone: plain, short, a little dry. One idea per scene. Every joke must still be true.
- Email is a placeholder until replaced. `SITE.links` is empty on purpose.

## What the site is
- One page, `dist/index.html`: a short film that plays with the viewer's own scroll, on phones and laptops alike. A flat normal page was tried on 28 Dec 2026 and Raghav rejected it. Do not bring it back.
- It is about Raghav and how he works. No intern jokes, no start screen, no achievements, no sound, nothing that blocks the scroll. Two gags are in on purpose, both in `35-gags.js`: the usage limit window and the `Normal resume` button run away twice and are then caught by the cursors. Both can be ignored by scrolling on, and the top bar always has a plain resume link. The film stays short: 17 scenes, about 100 seconds.
- It has to explain itself to someone who has never seen it. The scroll cue (`#hint`) always says what to do and names the next scene, the counter says `5 of 17`, and the five section buttons (`#nav`) jump. On phones they sit at the bottom, on wide screens at the top.
- `film.html` and `30s.html` are old addresses. Both are `src/moved.html`, which redirects to the front page.

## Architecture
- The film is one stream of beats (`BEATS`, built with `bt({...})` in `30-director.js`). A beat is a few elements; each one enters, holds and leaves on its own. Beats never overlap, with a gap of `GAP`=180 ms. A fit pass (`fitBeat`) scales any beat that would not fit the window. Every beat needs a name, `nm`, because the cue shows it.
- Elements declare their motion in markup: `data-fx` is the entrance (`chars` typed headline, `rise`, `fade`, `left`, `right`, `scale`, `drop`, `wipe`, `type`, `count`), `data-x` the exit (default `past`), `data-d` a delay. Helpers: `hd` headline (`[[text]]` is a typo a cursor types and deletes; `~` starts a grey line; `|` breaks lines), `kk` small label, `sy` line, `as` aside, `nm` big number, `vz` 3D scene. `obj:'name'` adds one small 3D model (see `VZ`).
- One timeline `T` in ms. Each scene (`SC`, every beat except chapter cards) owns `STEP` px of scroll. For the first 76% (`HOLDU`) of it the scene is readable (`b.s` to `b.e`); the rest moves to the next one. If the viewer stops in between, the film finishes the move by itself so a scene is always readable. The page never scrolls by itself. The film chases the scroll with a speed limit, so a hard flick does not blur everything.
- Smoothness rules: animate only transform and opacity, never `filter: blur`, never text that reflows (words and letters are placed first, then slide in). Read positions before writing styles in a frame. 3D scenes are built ahead of time by `warm()`, and `tune()` lowers their resolution on slow devices. The tunnel sits behind the words.
- A jump of more than one scene is a cut (`CUT`): a short fade, then the scene plays from its start.
- `guide()` runs the cue, counter and section buttons. `goScene(i)` and `goChap(name)` are what the buttons call.
- `itemFx` and `charsFx` compute every element's style from `T` and only write when it changes. Each visible beat also drifts toward the camera, the stage has handheld noise (`NZ`, simplex-noise) and the tunnel behind moves with the scroll.
- A beat can define `setup(b)`, `each(b,local)`, `upd()` (called every frame) and `ag(b)` for custom cursor work. `HOOKS` holds per-frame callbacks from `40-extras.js`.
- Agents (`AGS`, six) are spring driven cursors. Script them with `seg(agent, t0, t1, fn, {label, grab, clicks, frame, shape})`, or `pickAg(t0,t1)` for any free one. `FX` holds the cursor actions inside each project's 3D scene (`holdIn`, `projObj`).
- Everything must be reversible: state is a pure function of `T`. Wall clock state is allowed only for overlays that never change the film: confetti, the clipboard, toasts, the cue.
- 3D scene timelines are seeked by `renderViews`.
- 3D is frameless: each model draws on a transparent layer (`.gll`) that covers the whole beat and a bit beyond, so nothing clips. The empty cell in the layout (`.vz`, `.ob`, `.ic`) only marks where the model sits; `v.aim` shifts the camera onto that cell and sizes the model to it times `k` in `VZ`.

- Between chapters `BEATS` gets a generated title card (`b.card`): `scram` decodes the title, `line` draws the rule, `ghost` is the hollow word behind.
- The stage leans (`skewY`) with playhead velocity `TV`.
- The plain text version for agents and screen readers is generated, never hand edited: change `10-content.js` or the lines in `tools/plain.js`, then build. `?plain` shows it. `#stage` is `aria-hidden`; `<main id="plain">` is the accessible page.


## Checks before finishing
1. `python3 build.py` succeeds.
2. `python3 tools/capture.py` shows no page errors.
3. The dash check returns 0.
4. Stop the scroll at random places, at 390x780, 320x568, 844x390 and 1280x720: a readable scene every time, buttons not covered, no sideways scroll.
5. Scrolling up must replay in reverse with no stuck elements.
6. Nothing may look like a page or slide change: elements come and go on their own.

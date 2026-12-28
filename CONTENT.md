# Every word on the site

One page, 17 scenes, played by scrolling. Where the words live:

- `src/js/30-director.js`: every scene. Search for the quoted text, it appears once. `nm` is the scene's name, shown on the cue as `Next: ...`.
- `src/js/10-content.js`: project records (name, status, links), the timeline (`TL`), the email and the resume link (`SITE`).
- `src/body.html`: the top bar and the scroll cue.
- `src/js/20-3d.js`: words drawn inside the 3D scenes.
- `src/head.html`: tab title, search description, share preview.
- `tools/plain.js`: the plain text version for screen readers, search engines and AI agents (`?plain` shows it).

Rules for any change are in AGENTS.md: no em dashes, never say he built the car, Scrub is designed and not built, no tech stack, no praise.

## Always on screen

- `Raghav Bahadur` (back to the start), a counter like `5 of 17`, `Normal resume` (`Resume` on phones).
- Section buttons: `How I work`, `Projects`, `Cardinal` with `F1 in Schools` under it, `About me`, `Contact`.
- The cue: `Scroll down to play` on the first scene, then `Scroll down` with `Next:` and the name of the next scene.

## Scenes

1. **Hello.** `Hi. I am Raghav.` / `A student from Bengaluru. This is a short film about what I make and how I make it. Your scroll plays it.` The `Normal resume` button runs away twice, is caught, and then opens the resume.

How I work

2. `I design the system. Then AI builds it.` / `I decide what it should do. AI tools write most of the code.`
3. `One AI plans. Others build.` / `Their work gets checked against the source. Then I make the final call.`
4. **Usage limit reached.** A window with `Wait 4 hr 52 min` and `Use a free model`. The second button runs away twice (`Nope`, `Too slow`), four cursors catch it, and clicking it shows `Switched to a free model.` and `It is confident and sometimes wrong. So I check everything it writes.` Words in `src/js/30-director.js` and `src/js/35-gags.js`.
5. `Plan. Direct. Test.` / `Then find what broke, and go round again.`

Projects

6. **zeroBloat.** `A study app. My school uses it for teaching.`
7. **Blackbook.** `Digital SAT practice, offline.` Always keep `Not affiliated with the College Board.`
8. **Takt.** `Hold a key. Talk. Text appears.`
9. **Iron Curtain.** `A Cold War game for a history class.` Always keep that it is built on Open Historia.
10. **Scrub.** `A music player with a wheel that clicks back.` Always keep that it is a design.

Cardinal

11. `Cardinal. F1 in Schools.` / what students do there, that the team built the car, and his part. This scene has no title card before it.
12. `2nd at the F1 in Schools national final.` / `In a country of almost 1.5 billion people.` / `That is a joke. Most of them did not enter. You can laugh.`
13. **Cardinal website.** `The team's public site.`
14. **Overture.** `Where the team plans parts, budget and sponsors.`

About me

15. `What I have done since 2022.` The bars come from `TL`.
16. `Applying for design and technology degrees.` / his school and subjects.

Contact

17. `Got a real problem? Email me.` / `I am open to unpaid work and internships.` Buttons: `Copy email`, `Write to me`, `Normal resume`, `Back to the start`. The email copies itself when a cursor clicks `Copy email`; the button then says `Email copied`. Browsers that need a tap first (iPhone) copy it on the next tap anywhere.

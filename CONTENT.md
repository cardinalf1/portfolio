# Every word on the site

One page, 16 scenes, played by scrolling. Where the words live:

- `src/js/30-director.js`: every scene. Search for the quoted text, it appears once. `nm` is the scene's name, shown on the cue as `Next: ...`.
- `src/js/10-content.js`: project records (name, status, links), the timeline (`TL`), the email and the resume link (`SITE`).
- `src/body.html`: the top bar and the scroll cue.
- `src/js/20-3d.js`: words drawn inside the 3D scenes.
- `src/head.html`: tab title, search description, share preview.
- `tools/plain.js`: the plain text version for screen readers, search engines and AI agents (`?plain` shows it).

Rules for any change are in AGENTS.md: no em dashes, never say he built the car, Scrub is designed and not built, no tech stack, no praise.

## Always on screen

- `Raghav Bahadur` (back to the start), a counter like `5 of 16`, `Resume`.
- Section buttons: `How I work`, `Projects`, `My team`, `About me`, `Contact`.
- The cue: `Scroll down to play` on the first scene, then `Scroll down` with `Next:` and the name of the next scene.

## Scenes

1. **Hello.** `Hi. I am Raghav.` / `A student from Bengaluru. This is a short film about what I make and how I make it. Your scroll plays it.`

How I work

2. `I design the system. Then AI builds it.` / `I decide what it should do. AI tools write most of the code.`
3. `One AI plans. Others build.` / `Their work gets checked against the source. Then I make the final call.`
4. `Plan. Direct. Test.` / `Then find what broke, and go round again.`

Projects

5. **zeroBloat.** `A study app. My school uses it for teaching.`
6. **Blackbook.** `Digital SAT practice, offline.` Always keep `Not affiliated with the College Board.`
7. **Takt.** `Hold a key. Talk. Text appears.`
8. **Iron Curtain.** `A Cold War game for a history class.` Always keep that it is built on Open Historia.
9. **Scrub.** `A music player with a wheel that clicks back.` Always keep that it is a design.

My team

10. `My team built the car. I did not.` / `Cardinal is our F1 in Schools team.` / what students do there, and his part.
11. `2nd at the F1 in Schools national final.` / `In a country of almost 1.5 billion people.` / `That is a joke. Most of them did not enter. You can laugh.`
12. **Cardinal website.** `The team's public site.`
13. **Overture.** `Where the team plans parts, budget and sponsors.`

About me

14. `What I have done since 2022.` The bars come from `TL`.
15. `Applying for design and technology degrees.` / his school and subjects.

Contact

16. `Got a real problem? Email me.` / `I am open to unpaid work and internships.` Buttons: `Copy email`, `Write to me`, `Resume`, `Back to the start`. The email copies itself when a cursor clicks `Copy email`; the button then says `Email copied`. Browsers that need a tap first (iPhone) copy it on the next tap anywhere.

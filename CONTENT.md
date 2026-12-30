# Every word on the site

One page, 19 scenes, played by scrolling. Where the words live:

- `src/js/30-director.js`: every scene. Search for the quoted text, it appears once. `nm` is the scene's name, shown on the cue as `Next: ...`.
- `src/js/10-content.js`: project records (name, status, links), the timeline (`TL`), the email and the resume link (`SITE`).
- `src/body.html`: the top bar and the scroll cue.
- `src/js/20-art.js`: words drawn inside the pictures.
- `src/head.html`: tab title, search description, share preview.
- `tools/plain.js`: the plain text version for screen readers, search engines and AI agents (`?plain` shows it).

Rules for any change are in AGENTS.md: no em dashes, never say he built the car, Scrub is designed and not built, no tech stack, no praise.

## Always on screen

- `Raghav Bahadur` (back to the start), a counter like `5 of 19`, `Normal resume` (`Resume` on phones).
- Section buttons: `How I work`, `Projects`, `Cardinal` with `F1 in Schools` under it, `About me`, `Contact`.
- The cue: `Scroll down to play` on the first scene, then `Scroll down` with `Next:` and the name of the next scene. At the usage limit window it says `Pick a button to go on`.

## Scenes

1. **Hello.** `Hi. I am` and then `Raghav.` built from pixels. It comes out as `Rgahav.` and a cursor labelled `FIXING A TYPO` swaps the letters. / `Student. Bengaluru. Makes things. One of them is not built yet. This is a short film. Your scroll plays it.` No resume button here: it lives in the top bar.

How I work

2. `I design the system. Then AI builds it.` / `My ideas come faster than I can type. So the cursors type now. Like that one.`
3. `One AI plans. Others build.` / `A small company. Everyone is a model except me.`
4. **Usage limit reached.** The original window, blocks the scroll. Words in `src/body.html` (`#limit`) and `src/js/35-gags.js`.
5. **The check.** `Everything gets checked against the source.` / `Once a model got a chip pin layout wrong. The datasheet snitched. I make the final call. Management material, apparently.`
6. `Plan. Direct. Test.` / `Then find what broke, and go round again.`

Projects

7. **zeroBloat.** `Kids at my school revise with it before exams.` / `Then the teachers use it to give the exams. I supply both sides. It also works with no internet, so that excuse is gone.`
8. **Blackbook.** `Your laptop is now an exam hall. You double-click, it opens. Revolutionary.` Always keep `Not affiliated with the College Board.`
9. **Takt.** `It works in any app and deletes your "um"s. Most of them. It is not a miracle worker.`
10. **Iron Curtain.** Always keep that it is built on Open Historia.
11. **Scrub.** `Designed. Not built. Not powered on. Please do not ask it to play music.`

Cardinal

12. `Cardinal. F1 in Schools.` / what students do there, that the team built the car, and `I just make the cars look famous.` No title card before it.
13. `2nd at the F1 in Schools national final.` / `In a country of almost 1.5 billion people.` / `That is a joke. Most of them did not enter. You can laugh.`
14. **Cardinal website.** `The team's public site.`
15. **Overture.** `It has a chat assistant. It is switched off. The screen says so. Honesty is a feature.`

About me

16. `What I have done since 2022.` The bars come from `TL`. Wide screens add `Eight things, in order. Two bodies of work. One tired guy.`
17. `Applying for design and technology degrees.` / school and subjects / `Admissions officers: hi. Please keep scrolling.`
18. `I will work for free.` (types `money` first) / `Not a typo. Unpaid work and internships, yes please.`

Contact

19. `Got a real problem? Email me.` / `Email is the best way to reach me. Carrier pigeons keep getting lost.` Buttons: `Copy email`, `Write to me`, `Normal resume`, `Back to the start`. A cursor flies around (`WHERE IS THAT BUTTON`, `FOUND IT`, `LANDING`), clicks `Copy email` by itself, the email is copied, and its tag says `Beat you to it :)`. Browsers that need a tap first (iPhone) copy it on the next tap anywhere, and the tag says `TAP ANYWHERE` until then.

## Hidden jokes (`src/js/40-extras.js`)

- No scrolling for 9 seconds: a cursor drifts in with `STILL THERE?`, `HELLO?`, `SCROLL. PLEASE.`, `WE GET PAID PER SCROLL`, `(WE DO NOT GET PAID)`, `FINE. I WILL WAIT.`
- Poke a cursor and it answers. Type `sudo`, `hire` or `opus`. The Konami code makes the cursors swarm.
- Keep scrolling down three times at the end: the cursors line up as `THANKS FOR SCROLLING. SEE YOU SOON.`
- Copying text that is not the email: `Copying is fine. Hiring is better.` Tab in the background: `Paused. The agents are waiting.` Between midnight and 5 am the loading screen says it is late.

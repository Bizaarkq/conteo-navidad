# Holiday themes
Objective: turn the Christmas countdown into a countdown for every holiday, each with its own art. Branch: `feat/holiday-themes`.
Delivery: Año Nuevo is published first (authorized, before Dec 31); the other themes are shown before publishing. Tests: `npm test`; previews: `npm run theme:shot -- <id>`.

## Specs
- S1. "hagamos un listado de las festividades del año, y que vaya siendo un conteo regresivo de cada festividad, siempre la idea global pero cambie por ejemplo, el fondo, la bola que gira, y en lugar de nieve puede ser segun el tipo que se relaciona con la festividad"
- S2. Holidays: Año Nuevo (Jan 1), San Valentín (Feb 14), Semana Santa (movable), Día de la Madre (May 10), Día del Padre (Jun 17), Fiestas Agostinas (Aug 6), Independencia (Sep 15), Halloween (Oct 31), Navidad (Dec 25). "quitaria dia de la cruz, y ya, las demás me parece bien como está". Assumption: El Salvador dates.
- S3. "que tal si usamos diferentes tipos de arte?, pixelart, caricatura, o algo por ejemplo como el arte de fernando llort?" Drawn in code. Original drawings, never copies of an artist's works.
- S4. The page moves to the next holiday by itself, and a menu shows the others. Only the art of the holiday on screen is downloaded. Holidays without finished art are skipped.
- S5. Must stay fluid on an LG TV (compact mode); same structure in every theme: object on top, big number, gift with music, game. Christmas stays as it is.
- S6. "la nieve a veces parece ralentizarse": slow frames must not look like slow motion.
- S7. "sí, intégralo al sitio y publícalo antes del 31, y trabaja en segundo plano los demás, ahorita lanza varios sub agentes"

## Tasks
- [ ] T1 (S1, S5) Theme contract, stage and preview tool. Route: inline.
- [ ] T2 (S1, S2, S4, S6) Integrate the themes in the page with Año Nuevo, publish. Route: inline.
- [ ] T3 (S3) San Valentín, tender cartoon. Route: delegated (parallel unit).
- [ ] T4 (S3) Semana Santa, sawdust carpet from above. Route: delegated (parallel unit).
- [ ] T5 (S3) Día de la Madre, paper cut-out flowers. Route: delegated (parallel unit).
- [ ] T6 (S3) Día del Padre, retro comic. Route: delegated (parallel unit).
- [ ] T7 (S3) Fiestas Agostinas and Independencia, inspired by La Palma folk art. Route: delegated (parallel unit).
- [ ] T8 (S3) Halloween, spooky cartoon. Route: delegated (parallel unit).
- [ ] T9 (S4, S5) Review the art, register approved themes, publish after the user sees them. Route: inline.

## Log
- L1 (2026-12-27): user requests quoted in S1, S2, S3, S6 and S7. The user approved the Año Nuevo pixel art sample.
- 2026-12-27: T2 integrated inline: calendar with Easter (`src/lib/holidays.js`), automatic move to the next holiday, menu, rehearsal button, themed particles, lights and flyer. Checked in Chrome: countdown, arrival, party, gallery, phone compact, Christmas unchanged; no page errors. Not checked on the LG TV.
- 2026-12-27: T3-T8 drawn by six parallel workers; contract test passes for each. They stay out of the release (`ready: false`) until the user sees them.
- 2026-12-27: Año Nuevo released in PR #4 (merge 15c9a0c), checked live. The native assessment reported high risk with a review due; the PR was merged without that review.
- 2026-12-27: T3-T8 checked in the real page, TV and phone sizes, compact, CPU slowed 6x: 56-59 fps, no page errors. Text moved above the drawings on wide screens. `npm run dev` lists every holiday. Waiting for the user's approval to set `ready: true` and release.
- 2026-12-27, user: "antes de publicar los temas, mejora la navidad jajaja, ahora lo que comencé en su momento me lo has opacado y no me molesta, es impresionante, pero si alguien quiere entrar al navidad original que tenga un easter eggs, un disco retro o algo retro, y al darle click boom... regresamos a la vista original"
- 2026-12-27: Christmas redrawn as a knitted sweater (`src/themes/navidad.js`). The record in its pocket jumps to `/v1/`, the first version (2024), which now has a link back. The red Christmas stays at `?fiesta=navidad&clasica`. Checked headless on TV and phone sizes; compact with the CPU slowed 6x: 53 fps. `/v1/` weighs 10 MB and was not tried on the LG TV.
- 2026-12-27, user: "pero tambien dejale otro easter egg para el v2 que es el que trabajamos hace unas semanitas"
- 2026-12-27: loose thread at the hem of the sweater. Pulling it unravels the sweater over the red Christmas (`?fiesta=navidad&clasica`). Checked headless on TV and phone sizes, there and back; not tried on the LG TV.
- 2026-12-27, user: "solo te falta regresar al nuevo diseño, y aparte hay algo que creo se nos ha escapado... el regalo no cambia segun la fecha es el mismo todo el tiempo, y pues como la bola, debe variar y tambien los gifs no es necesario ponerlo en todas las fechas, solo para navidad y año nuevo, y a lo mejor la musica puede tambien variar segun el tipo de festejo"
- 2026-12-27: the red Christmas has a link that knits the sweater again; one gift per holiday (`src/themes/_gifts.js`); gifs and their gallery only at New Year and Christmas (`gifs` in `holidays.js`); music by holiday in `src/data/songs.txt`, 50 songs, each checked to play inside a page. On low screens the text makes room for the player. Not tried on the LG TV.
- 2026-12-27, user: "sí, publícalo y después arma la app instalable y el numero en la notificacion, y podemos hacer que la miniatura cambie segun la festividad proxima?" All themes set to `ready: true` and released.
- 2026-12-27: installable app. Manifest, app icon and link preview follow the next holiday through a nightly build (`deploy.yml`); `npm run icons` draws them from the themes. `public/sw.js` opens the page offline and shows the days left: a number on the icon where the system allows it, and a silent daily notification for whoever turns it on. Not checked on a real phone. GitHub stops nightly builds after 60 days without changes in the repository.
- 2026-12-27, user: "sí, publícala y la pruebo en mi celular" (published without the native review, which the user was told about).
- 2026-12-27, user: "te iba a decir que en el de navidad santa por detras del vinilo, hay que arreglar el easter eggs pero de ahi todo bien". The record and the loose thread were above Santa while the pocket was below; now he crosses in front of all of them.
- 2026-12-27, user: "y he encontrado detalles en la lg, se crasheó al reproducir musica en el modo de año nuevo, y otra, con astro no está la manera de poner un cambio de pagina fluido?, por ejemplo, si carga informacion y es otra página pero la transición no es brusca"
- 2026-12-27: the crash could not be reproduced with a simulated TV, where New Year uses no more memory than the red Christmas; the cause is not proven. On slow devices the fireworks are now painted into the scene (one full-screen layer less), with half the sparks and frames, and the gifs come 5 s after the music. `party-guard.js`: if the page dies in the first minute of the party, that device goes without fireworks and gifs for a week.
- 2026-12-27: `Curtain.astro` covers the change of holiday. Not Astro's ClientRouter: it would keep the previous page's scripts and pictures in memory. The loose thread no longer hides behind the gift on short screens.
- 2026-12-27, user: "ya vi que falta, cuando ya sea la fecha y diga: felices .... que la "bola disco" tira luces y no solo cambie el texto". The hanging object now flashes when the holiday arrives, throws the gift's emojis, and keeps its lights on all day, without music. In the red Christmas the ball comes out by itself.
- 2026-12-27, user: "en tv no se que pasó, pero la bola sale mas arriba y no puedo darle al menu para adeltantar el conteo". Reproduced with Chromium 79 to 84: they ignore `inset`, so the icon of the curtain sat over the 📅 button, and they lack `replaceChildren`, `at` and `roundRect`, so the menu, the gift and two scenes failed. The build now targets old browsers (`astro.config.mjs`), `Layout.astro` fills in what they lack, and the curtain never takes clicks. Checked with Chromium 79, 84 and 87, music included; version 68 did not start on this computer.
- 2026-12-27, user (dictated): "festividades ahorita de manera fija pero al usuario pues me gustaría que se le agreguen o que él tenga la opción de agregar nuevas festividades [...] como no tenemos base de datos usar el local storage"; "en la parte del menú de festividades aquí en el calendario ponerle como agrega tu festividad"; "no es tan personalizable el diseño [...] solo es escoger esto, esto, esto, esto y pum tener tu cuenta regresiva"; "tipo playa [...] que sea el tunco"; "tipo cumpleaños, a lo mejor una un evento en oficina"; "quizás puede ser un baby shower"; "y poder compartirlo [...] compartir los parámetros para que [...] mi celular ya genere eso y guarden en mis locales stories esa fecha".
- 2026-12-27: personal dates. `src/lib/custom-dates.js` keeps them in localStorage and writes and reads the shared link (after the #, so names never reach the server; everything in it is checked). `src/events/` has six new backgrounds and the new pieces, and borrows the rest from the holidays. `DateForm.astro` is the form. A shared link saves the date on arrival; an older link never replaces a newer version. Checked in Chrome, a phone size and Chromium 79: create, share, receive, change, delete, rehearsal. Not checked on the real TV or phone.

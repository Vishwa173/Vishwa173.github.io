---
version: 2
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (personal site, single page)

Mode: Experience (portfolio). Audience: placement recruiters (30-second scan), engineers/interviewers (depth), Microsoft team, club peers. Action: open the work (repo links, live games), then contact (email / LinkedIn / GitHub). Proof: real repos, real commit log and source on screen, real screenshots of live games, real roles only. Constraint: no fabricated metrics; Atlas labelled in progress; CGPA hidden; no resume button yet.

Memorable moment: the lights come on in his workroom at night, and scrolling walks the camera through it: the monitor running Atlas, the shelf of projects, the arcade cabinet playing his games, the pinboard of roles, the window, and back to the desk.

## Direction contract

THESIS: The work, seen where it is made. A real, explorable room in the dark where every object is evidence: code on the screen is his code, the arcade plays his games, the boxes on the shelf open to his repositories. Refuses the template portfolio and the floating-blob dark hero. Supersedes the v1 Tensegrity Column world at the user's request ("make it like these" references: scroll storytelling, big hero type, 3D object views, basement.studio-style interactive room); the column survives as a small desk sculpture.

OWN-WORLD: Night interior, cinematic. Warm near-black (#0b0a09) with a 2700K desk-lamp pool, a cool monitor glow and blue moonlight through the window: warm/cool contrast is the lighting system. One acting colour in the interface, signal orange-red (#ff5a36), for links, focus and the live state. Text is warm paper white (#ede6da) over dark scrims, never on panels or glass. Archivo at full expanded width and heavy weight for the display voice (the name may run past 6rem: big hero type is the brief), Archivo regular for prose, Martian Mono only for code, hashes, dates and stack names. Real materials: CC0 photoscanned furniture (Poly Haven), hand-modelled hero props (monitor, mechanical keyboard, arcade cabinet), procedural cork, felt and paper. Film finish: ambient occlusion, restrained bloom on emitters only, grain and vignette.

STORY: Chapter 0, the room wide with the name, one line and contact actions. 1 Atlas at the monitor (real wal.go and git log on screen; status, design goals with built/target, build log with commit links). 2 Projects at the shelf (eight labelled archive boxes; hover pulls one out; each opens to its repo). 3 Games at the arcade (CRT cycles real screenshots; Play and Code links). 4 Experience at the pinboard (index cards on a red timeline thread). 5 About at the window (NIT Trichy, what he is exploring, toolkit as book spines). 6 Contact back at the desk under the lamp (email at display size, copy, LinkedIn, GitHub).

FIRST VIEWPORT: Desktop 1440x900: a short loader (real load progress) gives way to darkness, then the lamp clicks on, the monitor boots, the arcade marquee flickers and the hanging lamp warms. Room framed right of centre; left third carries "S VISHWA" in expanded heavy type at the largest size that fits, one sentence (CSE at NIT Trichy, incoming SWE Intern at Microsoft, building Atlas), Email / GitHub / LinkedIn. Floating pill navigation at top centre. Mobile 390x844: room framed in the upper half, text over a bottom scrim, same chapters.

FORM: Room (user-chosen from Assembly / Signal / Room). Camera dolly on scroll with smooth (Lenis) scrolling; one damped camera rig, subtle pointer parallax. Raycast hover on objects with a cursor tag naming the action; click opens the matching content. Motion grammar: physical, damped, film-like; nothing bounces. Reduced motion: no smooth scroll, camera cuts between shots with a short fade, lights on at once, no particles moving. No WebGL: the same chapters as a plain dark document.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance (CC0 Poly Haven models and textures; game screenshots captured from the owner's live deployments; all other imagery rendered in code).

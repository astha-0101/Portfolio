# Customization guide

Three files control the whole site. You never need to edit a component.

| File | What it controls |
|---|---|
| `src/data/portfolioData.js` | **You**: profile, education, experience, projects, skills, achievements, socials, contact |
| `src/data/siteConfig.js` | **Look & behaviour**: colours, fonts, section order/visibility, project layout, animation, effects, music |
| `src/data/assetsConfig.js` | **Files**: model paths, animation clip names, images, audio |

Optional fields can be left out, `''` or `[]` — whatever is empty simply isn't shown (no empty labels, no dead buttons).
Save the file and the page updates (`npm run dev`); run `npm run build` to publish.

## Add a project
In `portfolioData.js` → `projects`, add an object. Only `id`, `title`, `summary` are required:
```js
{
  id: 'my-app', title: 'My App', tagline: 'One italic line.',
  summary: 'Short card text.',
  description: ['Paragraph one.', 'Paragraph two.'],   // detail panel
  highlights: ['Did X', 'Did Y'],
  tech: ['React', 'Node.js'],
  github: 'https://github.com/you/my-app',              // button hidden when ''
  live: 'https://my-app.example.com',                   // button hidden when ''
  highlight: { value: '95%', label: 'accuracy' },       // optional gold badge
  icon: 'code',   // clock | book | crystal | eye | sigil | code | search
  accent: '#8C172D', year: '2026', status: 'In progress',
}
```
The four current projects have **empty `github` / `live`** because no URLs were supplied. Paste real ones to show the buttons.
Remove a project by deleting its block; reorder by moving it.

## Add an internship / job
`experience` is empty, so the Experience timeline (shown in Chapter V, the Hall of Legends, below the achievement records) is hidden. Add:
```js
{ id: 'acme', role: 'Backend Intern', org: 'Acme Ltd', type: 'Internship',
  start: 'Jun 2025', end: 'Aug 2025',        // or: current: true
  summary: 'What you did.', highlights: ['Built X'], tech: ['Node.js'] }
```

## Add a skill
Each skill is drawn as a potion bottle on its category's shelf. All bottles are filled to the same level on purpose — it is decoration, never a skill level. Optional per skill: `note` (small caption), `color` (overrides the shelf colour).
`skills` → `{ name: 'Docker', category: 'tools' }`. Categories: `programming, backend, frontend, databases, aiml, tools`.
New shelf: add to `skillCategories` (`{ id, title, blurb, color }`). A skill with an unknown category lands in "Other". Empty shelves hide.
The Frontend shelf currently only lists React and Streamlit (the only frontend technologies named in your projects) — add the rest yourself.

## Achievements, certifications, education, socials
`achievements`: `{ title, metric, issuer, date, description, type: 'academic'|'competition'|'certification'|'milestone', link }`.
`education`: `{ degree, shortDegree, institution, start, end, grade: { label, value, scale } }`.
`socials`: `{ id: 'github'|'linkedin'|'mail'|'link', label, url, handle }`.
Only list things that are true and verifiable.

## Contact form (you must configure one of these)
1. **`contact.formEndpoint`** — a form backend. Formspree: create a form, paste `https://formspree.io/f/xxxx`. Web3Forms: paste its URL and set `formAccessKey`. The form POSTs JSON `{name,email,message,subject}`; visitors see success/error states.
2. **`personal.email`** — if no endpoint is set, "Send" opens the visitor's mail app with the message prefilled (`mailto:`), and your email is shown in the "reach me" box.
3. With neither set, the form tells visitors honestly that it isn't connected and points to your social links. **It does not pretend to send.**
A hidden honeypot field silently drops bot submissions.

## Theme, fonts, layout (`siteConfig.js`)
- `theme.colors` — page colours (applied as CSS variables). The 3D hall's lighting is separate (`src/config.js`).
- `theme.fonts` — to switch fonts, `npm i @fontsource/<font>`, import it in `src/main.jsx`, then change the family name.
- `sections` — order and `visible: true/false`; nav follows automatically.
- `layout.projects` — `columns: 'auto'|1|2|3|4`, `maxTechChips`, `showTagline`, `detailPanel`.
- `animation` — `scrollReveal`, `aboutCameraShot`, `pointerParallax`.
- `effects.particles` — turn off for slower computers.
- `music` — `enabled`, `volume`, `loop`; also set `audio.music` in `assetsConfig.js`. A speaker button appears; the visitor must click (browsers block autoplay).

## Replace models / assets (`assetsConfig.js`)
Put the file in `public/models/`, change the path. Scarlet's animated file needs clips named `Idle`, `Wave`, `Cast`, `SitIdle`.
If it fails to load, the static `heroine` model is used automatically. The real portal: place it at `public/models/magic-portal.glb`, run `npm run optimize -- portal`; until then a procedural portal is drawn.

## Hero text
The Home chapter text comes from `personal` (name, roles, tagline) and `education[0]` (degree line). Chapter titles/intros are in `chapters`.

## The Chapter II scene (seated Scarlet + mirror)
- Scarlet sits on the stool in front of the enchanted mirror using her existing `SitIdle` clip; the mirror rises behind her as you arrive. Both are automatic — nothing to configure.
- Turn the camera glide/scene change off with `animation.aboutCameraShot: false` (she then stays standing and the mirror never appears).
- The mirror glass is an animated shader, not a true reflection (a real one needs a second render pass, too heavy for integrated GPUs).
- The mirror and stool are built in code (`src/scenes/Mirror.jsx`, `stool.js`); colours/size are constants at the top of those files.

## Project cards (grimoires)
`icon` picks the emblem and `accent` colours the book cover. Cards open an "open book" panel (left page: story, right page: incantations = `highlights`, ingredients = `tech`, links). `layout.projects.detailPanel: false` makes cards plain.

## Reserved for the owl (not built yet)
Contact has an empty `<div class="owl-stage" data-owl-slot>` above the envelope — the owl animation will attach there.

## One continuous hall (Chapters III–VI)
The 3D hall from Home/About stays behind the whole page. Chapters III–VI are translucent, and the camera glides to a different part of the hall for each chapter (arcade windows, the nave, etc.). To change a viewpoint edit `WAY` at the top of `src/scenes/CameraRig.jsx` (`pos`, `look`, `fov` per chapter id). Scrim darkness is the `rgba(...)` alpha in the "v3" block of `src/styles/sections.css` — lower alpha shows more hall, higher is more readable.
Performance: in these chapters the hall renders at ~30 fps and 1× pixel ratio (see `Pulse` in `HeroScene.jsx`). `effects.particles: false` lightens it further.
QA helpers: `?chap=2` pins the camera at a chapter (1 = Projects … 4 = Contact), `?about=1` pins the Chapter II shot.

## The owl (Chapter VI) — optional
`siteConfig.js → owl`: `enabled`, `wingspan` (fraction of screen width), `showLetter`, `sparkles`, `showCredit`.
- It uses the owl's own wing-flap clip; the path, hover and letter drop are code (`src/components/OwlFlight.jsx`). It plays once, drops the letter into the envelope, which then opens, and flies away.
- Automatically skipped (envelope just opens) when WebGL is missing, the visitor prefers reduced motion, the owl fails to load, or `enabled: false` — in which case `owl.glb` is never downloaded.
- Original file: `owl-src/owl-original.glb` (never modified). Optimised copy: `public/models/owl.glb` (434 KB, rebuilt by `npm run optimize:owl`).
- Licence: the owl is "Owl" by kenchoo, CC BY-NC 4.0 (personal, non-commercial use, attribution required). The footer credit comes from `assetsConfig.js → credits.owl`; keep `showCredit: true`. Do not use it on a commercial site.
- QA: `?owlT=4.2` freezes the owl at 4.2 s of its 7.7 s flight.

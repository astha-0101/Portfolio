# Handover — Chapters II–VI, creative pass (owl not built)

Working copy: `astha-portfolio-chapters/`. `astha-portfolio/`, `astha-portfolio-anim/` and all original GLB/FBX files are untouched.

## What changed in this pass
**New:** `src/scenes/Mirror.jsx` (procedural enchanted mirror).
**3D scene:** `HeroineAnimated.jsx` (SitIdle when Chapter II is reached, Idle on return, stool appears after she is seated, no Wave while seated), `HeroScene.jsx` (mounts the mirror), `CameraRig.jsx` (Chapter II shot reframed for the mirror).
**Sections:** `Projects.jsx` (grimoire cards + open-book panel), `Skills.jsx` (potion bottles on shelves), `Achievements.jsx` (parchment records + Experience ledger), `About.jsx` (Experience moved out), `Contact.jsx` (owl slot only).
**Styles:** `src/styles/sections.css` (appended "v2" block).
**Docs:** `CUSTOMIZATION_GUIDE.md`, this file.
Earlier in this milestone: `src/data/{portfolioData,siteConfig,assetsConfig}.js`, shared components, `utils/`.

## Customising
Everything is edited in `src/data/` — see `CUSTOMIZATION_GUIDE.md`. Projects, skills, achievements, experience, links, section order/visibility, colours and layout need no component edits. Empty optional fields are hidden; `experience` is empty so the Experience ledger does not show.

## Still open / not verified
- Real-GPU performance: all rendering was checked in a software-rendered browser. The mirror adds one point light (constant count, no shadows), a shader and ~30 studs — light, but please check frame rate on your laptop.
- The mirror glass is not a true reflection (see guide).
- The sit-down transition was verified in stills (frozen SitIdle pose, mid-transition and settled frames), not watched at full frame rate. Brief leg/stool overlap during the ~0.7 s sit-down is possible.
- Project GitHub/live links, email, form endpoint and experience are still empty (not supplied). Contact form says honestly that it is not connected until you set one.
- Frontend skills limited to React and Streamlit (evidence-based).
- Real portal GLB never seen; procedural portal is used.
- Replacement casting clip not supplied; `Cast` (combat style) is unused.
- Reduced-motion/keyboard paths partly tested.

## For the owl (final feature)
Anchor: `.owl-stage[data-owl-slot]` in `Contact.jsx`, centred above the envelope, `aria-hidden`, `pointer-events: none`. The envelope opens via the `is-open` class (React state `open`), so the owl can trigger it. Keep it CSS/SVG or a tiny sprite; respect `prefers-reduced-motion`.


---
## Update — continuous hall + owl
**Backgrounds:** Chapters III–VI no longer have solid backgrounds. The Home/About 3D hall stays behind the whole page and the camera glides to other viewpoints per chapter (`WAY` in `CameraRig.jsx`); sections are translucent scrims (`sections.css`, "v3" block). Files: `App.jsx` (chapter progress + `deep` flag), `CameraRig.jsx`, `HeroScene.jsx` (30 fps / 1× dpr while deep), `sceneState.js`, `sections.css`.
**Owl:** `components/OwlFlight.jsx` (new, lazy-loaded overlay canvas), `Contact.jsx` (trigger, delivery → envelope opens, credit), `siteConfig.js` (`owl`), `assetsConfig.js` (`models.owl`, `credits`), `scripts/optimize-owl.mjs`, `scripts/inspect-owl.mjs`, `dev/owl.html`, `public/models/owl.glb`, `owl-src/owl-original.glb` (original, untouched).
**Owl inspection result:** the GLB had one skinned wing-flap clip (1.04 s, 32 rotation channels) — reused. Its legacy spec/gloss material was converted to standard PBR; the unused spec/gloss texture dropped; diffuse resized to 1024 WebP; geometry meshopt-compressed: 9.6 MB → 434 KB.

**Unverified:** real-GPU frame rate (everything checked in a software renderer); the owl's flight at full speed (checked as frozen frames at several times, and the full run completed in slow motion without errors — the envelope opened and the overlay was removed); the 14 s failsafe that opens the envelope if the owl is late; the deep-chapter camera blending while actually scrolling (pinned viewpoints were inspected, not the live glide).

## Ambient music + Scarlet diagnostics (latest)
- Music: `public/audio/alchemists-library.mp3` ("The Alchemist's Library", onecinematicstudio). Enabled in `siteConfig.js → music.enabled`, path in `assetsConfig.js → audio.music`. A speaker button appears bottom-corner; browsers require a click to start sound. **Licence/credit for this track has not been verified** - check the source page before publishing, and add it to `assetsConfig.js → credits` if attribution is required.
- If Scarlet ever seems missing: open the browser console and type `__scarlet()`. It prints whether the model mounted, clips, reveal value, position/bounds and whether her shader compiled. A failed load now logs a clear `[heroine] could not load ...` error.

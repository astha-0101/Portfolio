# Astha — The Magic Behind the Code (Milestone 1: Hero)

    npm install
    npm run dev          # http://localhost:5173
    npm run build

## Models
Originals live in `models-src/`; `npm run optimize` writes browser-ready files to `public/models/`.
- **Portal**: keep your original at `public/models/magic-portal.glb`, then run `npm run optimize -- portal`
  (creates `magic-portal.opt.glb`, WebP textures ≤2048, meshopt-compressed). The app prefers `.opt.glb`,
  falls back to the original, and finally to a procedural portal if neither loads.
- The portal is auto-fitted (height/width budget in `src/config.js` → `LAYOUT.portal`), grounded on the floor and
  roughly orientation-corrected. If it faces away from the camera, rotate it in `PortalModel` (src/scenes/MagicPortal.jsx).

## Debug
`/?progress=1` jumps to the final hero frame; `/?progress=0.45` holds mid-intro.

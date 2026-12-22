/**
 * ════════════════════════════════════════════════════════════════════════════
 *  assetsConfig.js — WHERE your files live. Paths are relative to the `public/` folder.
 *  To replace a model: drop the new file in public/models/ and change the path here.
 * ════════════════════════════════════════════════════════════════════════════
 */
export const models = {
  /** Scarlet, animated (needs clips named Idle / Wave / Cast / SitIdle). */
  heroineAnimated: '/models/heroine-animated.glb',
  /** Scarlet, static T-pose — automatic fallback if the animated file fails to load. */
  heroine: '/models/heroine.glb',
  lantern: '/models/candle-lantern.glb',
  book: '/models/spell-book.glb',
  /** Chapter VI owl (optimised copy; the original is kept in owl-src/). Run `npm run optimize:owl` to rebuild. */
  owl: '/models/owl.glb',
  /** The portal is tried in order; the first real GLB wins, otherwise a procedural portal is drawn.
   *  `npm run optimize -- portal` creates the .opt file from your large original. */
  portalCandidates: ['/models/magic-portal.opt.glb', '/models/magic-portal.glb'],
};

/** Clip names inside the animated heroine file (reference — the scene uses these names). */
export const animations = { rest: 'Idle', greeting: 'Wave', desk: 'SitIdle', casting: 'Cast' };

/** Optional extras. Leave '' to skip. */
export const images = {
  favicon: '',
  /** Optional per-project screenshot, keyed by project id: { 'queue-cure': '/images/queuecure.png' } */
  projectScreenshots: {},
};

export const audio = {
  music: '/audio/alchemists-library.mp3',   // ambient track (visitor presses the speaker button; set '' to remove)
};

/** Attribution required by the licences of third-party assets. Shown in the footer. */
export const credits = {
  owl: { title: 'Owl', author: 'kenchoo', url: 'https://sketchfab.com/3d-models/owl-86ec461ab6404628b10fcdc26ac004dd', license: 'CC BY-NC 4.0' },
};

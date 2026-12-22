/**
 * Shared, mutable scene state. GSAP tweens these numbers and the R3F frame loop reads them
 * directly — no React re-renders during animation.
 */
export const sceneState = {
  // 0 → 1 reveal channels (driven by the intro timeline)
  lanterns: 0,
  portal: 0,
  heroine: 0,
  book: 0,
  particles: 0,
  halls: 0,
  // camera rig (final values are written by the intro timeline / scroll)
  cam: { x: 0, y: 2.7, z: 13.5, lx: 0, ly: 2.3, lz: -6, fov: 34 },
  scroll: 0,            // 0 = hero shot, 1 = pushed into the portal
  chap: 0,              // 0 = Chapter II shot; 1.. = glides through the hall as Chapters III–VI scroll by (index into the visible chapter list)
  about: 0,             // 0 = portal push, 1 = Chapter II shot of the heroine
  pointer: { x: 0, y: 0 },
  introDone: false,
  // Heroine animation cues — any chapter can drive her by writing these:
  heroineRest: 'Idle',   // looping clip for the current scene: 'Idle' | 'SitIdle'
  heroineCue: null,      // one-shot to play once, then auto-return to rest: 'Wave' | 'Cast'
  assets: { heroine: false, portal: false, lantern: false, book: false },
  portalSource: 'pending', // 'glb' | 'fallback' | 'pending'
};

/** Shared design tokens + scene tuning in one place. */
export const PALETTE = {
  midnight: '#17151F',
  crimson: '#8C172D',
  crimsonGlow: '#ff3358',
  gold: '#D49A45',
  goldLight: '#f3c777',
  parchment: '#E9DCC7',
  purple: '#2B1B45',
  violet: '#7a4dff',
};

import { models } from './data/assetsConfig';
export const MODELS = models; // paths are edited in src/data/assetsConfig.js

/** World-space layout (metres). Camera looks down -Z; the nave axis is x = 0. */
export const LAYOUT = {
  dais: { z: -2.35, radius: 2.35, step: 0.12, top: 0.36 },
  heroine: { z: -2.2, height: 1.78 },
  portal: { z: -6.4, height: 3.7, maxWidth: 3.4 },
  book: { x: -0.82, y: 1.42, z: -1.5, height: 0.44 },
  lantern: { x: 0.82, z: -0.35, height: 0.48, plinth: 0.5 },
};

/** Camera: where the intro starts, and the final hero shot. */
export const CAMERA = {
  start: { pos: [0, 2.7, 13.5], look: [0, 2.4, -6.4], fov: 34 },
  mid:   { pos: [0, 1.95, 8.4], look: [0, 1.9, -4.6], fov: 32 },
  hero:  { pos: [0, 1.16, 3.3], look: [0, 1.44, -3.0], fov: 32 },
  // How far scrolling past the hero pushes the camera toward the portal
  scrollPush: { pos: [0, 1.7, -2.6], look: [0, 2.0, -8], fov: 42 },
};

/** Desk scene: seat height (top of the cushion, metres) measured against the SitIdle pose.
 *  Place the stool at the same x/z as the heroine's feet origin — hips, thighs and soles then line up. */
export const STOOL = { seatY: 0.39, radius: 0.22 };

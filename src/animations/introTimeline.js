import gsap from 'gsap';
import { CAMERA } from '../config';
import { sceneState } from '../scenes/sceneState';

const root = () => document.documentElement;

/**
 * The opening shot, written like a shot list:
 *   0.0s  black. gold motes appear.
 *   0.8s  lanterns ignite, portal begins to glow crimson → violet.
 *   2.0s  slow dolly forward; hall emerges from the dark.
 *   4.8s  she is revealed (rim light rises), book glows into life.
 *   6.8s  settle on the hero composition; hero text and nav fade in.
 * Anything can be skipped at any time (scroll / key / pointer) — the timeline jumps to its end.
 */
export function playIntro({ reducedMotion = false } = {}) {
  const c = sceneState.cam;
  const { start, mid, hero } = CAMERA;
  const set = (cam) => ({ x: cam.pos[0], y: cam.pos[1], z: cam.pos[2], lx: cam.look[0], ly: cam.look[1], lz: cam.look[2], fov: cam.fov });

  if (reducedMotion) {
    Object.assign(c, set(hero));
    Object.assign(sceneState, { lanterns: 1, portal: 1, heroine: 1, book: 1, particles: 1, halls: 1, introDone: true });
    root().classList.add('intro-ui', 'intro-text', 'intro-done');
    return { skip() {}, kill() {} };
  }

  Object.assign(c, set(start));
  Object.assign(sceneState, { lanterns: 0, portal: 0, heroine: 0, book: 0, particles: 0, halls: 0, introDone: false });

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    onComplete: () => { sceneState.introDone = true; root().classList.add('intro-done'); },
  });

  tl.to(sceneState, { particles: 1, duration: 2.2, ease: 'power1.out' }, 0.2)
    .to(sceneState, { lanterns: 1, duration: 1.6, ease: 'power2.out' }, 0.9)
    .to(sceneState, { portal: 1, duration: 3.4, ease: 'power2.inOut' }, 1.2)
    .to(sceneState, { halls: 1, duration: 3.2, ease: 'power2.inOut' }, 1.8)
    // camera path: far → closer → settle
    .to(c, { ...set(mid), duration: 3.6, ease: 'power2.inOut' }, 1.6)
    .to(sceneState, { heroine: 1, duration: 2.4, ease: 'power2.out' }, 4.4)
    .to(sceneState, { book: 1, duration: 2.0, ease: 'power2.out' }, 5.2)
    .to(c, { ...set(hero), duration: 3.2, ease: 'power3.inOut' }, 4.4)
    .add(() => root().classList.add('intro-ui'), 3.2)
    .add(() => root().classList.add('intro-text'), 5.6);

  // debug / QA: ?progress=0..1 seeks the shot list and holds there (e.g. ?progress=1 = final hero frame)
  const q = new URLSearchParams(window.location.search).get('progress');
  if (q !== null) { tl.progress(Math.min(1, Math.max(0, parseFloat(q) || 0))).pause(); window.__introDone = true; }
  tl.eventCallback('onComplete', () => { sceneState.introDone = true; root().classList.add('intro-done'); window.__introDone = true; });

  return {
    skip() {
      if (tl.progress() >= 1) return;
      gsap.to(tl, { timeScale: 6, duration: 0.2 });
      tl.timeScale(6);
    },
    kill() { tl.kill(); },
  };
}

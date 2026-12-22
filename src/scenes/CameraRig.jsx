import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CAMERA } from '../config';
import { sceneState } from './sceneState';
import { ACTIVE } from '../sections/chapters';

const ease = (t) => t * t * (3 - 2 * t);
const v = new THREE.Vector3(), l = new THREE.Vector3(), P = new THREE.Vector3(), PL = new THREE.Vector3();
const AB = new THREE.Vector3(), ABL = new THREE.Vector3();
// Chapter II shot: a three-quarter view of Scarlet on her dais (desktop: she stands on the right of the frame)
// Chapters III–VI: the same hall, seen from other places (nave, arcades, windows). Index = chapter id.
const WAY = {
  projects: { pos: [-1.6, 1.7, -1.0], look: [5.5, 2.6, -6.5], fov: 42 },
  skills: { pos: [3.6, 1.7, 1.0], look: [-6, 3.0, -7], fov: 46 },
  achievements: { pos: [0, 2.0, 7.5], look: [0, 3.4, -12], fov: 46 },
  contact: { pos: [3.0, 1.4, 2.0], look: [-3.5, 3.2, -8], fov: 44 },
};
const WAY_DEFAULT = WAY.skills;
const W0p = new THREE.Vector3(), W0l = new THREE.Vector3(), Ap = new THREE.Vector3(), Al = new THREE.Vector3(), Bp = new THREE.Vector3(), Bl = new THREE.Vector3();
const ABOUT = { pos: [-0.35, 1.55, 2.5], look: [0.0, 1.5, -2.6], fov: 40, posP: [-0.2, 1.7, 4.9], lookP: [0, 1.55, -2.6], fovP: 42 };

/**
 * Camera director. Position / look-at / fov come from sceneState (tweened by the intro timeline), are
 * pushed toward the portal by scroll, and get a very small damped pointer parallax. A lens shift keeps
 * the nave axis on the right of the frame on wide screens (text on the left) and lower on portrait.
 */
export default function CameraRig({ quality }) {
  const { camera, size } = useThree();
  const par = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const c = sceneState.cam;
    const s = ease(sceneState.scroll);
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    // widen the shot on narrow screens so the heroine + portal still fit
    const distK = aspect >= 1.25 ? 1 : THREE.MathUtils.clamp(1.25 / Math.max(aspect, 0.01), 1, 1.5);

    const target = quality.reducedMotion ? { x: 0, y: 0 } : sceneState.pointer;
    par.current.x += (target.x - par.current.x) * Math.min(1, dt * 2.2);
    par.current.y += (target.y - par.current.y) * Math.min(1, dt * 2.2);

    const base = v.set(c.x, c.y, c.z);
    const look = l.set(c.lx, c.ly, c.lz);
    const pushPos = P.set(...CAMERA.scrollPush.pos);
    const pushLook = PL.set(...CAMERA.scrollPush.look);
    // distance factor is applied relative to the look target before the scroll push
    base.sub(look).multiplyScalar(distK).add(look);
    base.lerp(pushPos, s);
    look.lerp(pushLook, s);
    // Chapter II: leave the portal push in an arc (so the camera never clips through her), settle on her three-quarter shot
    const ab = ease(sceneState.about);
    let fov = THREE.MathUtils.lerp(c.fov, CAMERA.scrollPush.fov, s);
    if (ab > 0) {
      AB.set(...(portrait ? ABOUT.posP : ABOUT.pos)); ABL.set(...(portrait ? ABOUT.lookP : ABOUT.look));
      base.lerp(AB, ab); look.lerp(ABL, ab);
      base.x += Math.sin(Math.PI * ab) * 2.6;
      fov = THREE.MathUtils.lerp(fov, portrait ? ABOUT.fovP : ABOUT.fov, ab);
    }
    // Chapters III–VI: glide between hall viewpoints (index 0 is the Chapter II shot computed above)
    let chapK = 0;
    if (sceneState.chap > 0.001) {
      chapK = Math.min(1, sceneState.chap);
      const last = Math.max(1, ACTIVE.length - 1);
      const c = Math.min(sceneState.chap, last), i = Math.min(Math.floor(c), last - 1), f = ease(c - i);
      W0p.copy(base); W0l.copy(look); const W0fov = fov;
      const wp = (k, outP, outL) => { const w = WAY[ACTIVE[k]] || WAY_DEFAULT; outP.set(...w.pos); outL.set(...w.look); return w.fov; };
      let fa, fb;
      if (i === 0) { Ap.copy(W0p); Al.copy(W0l); fa = W0fov; } else fa = wp(i, Ap, Al);
      fb = wp(i + 1, Bp, Bl);
      base.copy(Ap).lerp(Bp, f); look.copy(Al).lerp(Bl, f); fov = THREE.MathUtils.lerp(fa, fb, f);
      if (portrait) base.sub(look).multiplyScalar(1.25).add(look);
    }
    base.x += par.current.x * 0.22; base.y += par.current.y * 0.1;

    camera.position.copy(base);
    camera.lookAt(look);
    camera.fov = fov * (portrait ? 1.08 : 1);
    // lens shift (fraction of the frame). x<0 pushes the scene to the right, y<0 pushes it down.
    const shiftX0 = portrait ? 0 : aspect > 1.6 ? -0.17 : -0.1;
    const shiftY0 = portrait ? -0.17 : 0.05;
    const shiftX = THREE.MathUtils.lerp(THREE.MathUtils.lerp(shiftX0, portrait ? 0 : -0.2, ab), 0, chapK);
    const shiftY = THREE.MathUtils.lerp(THREE.MathUtils.lerp(shiftY0, portrait ? 0.17 : 0.02, ab), 0, chapK);
    camera.setViewOffset(size.width, size.height, shiftX * size.width, shiftY * size.height, size.width, size.height);
    camera.updateProjectionMatrix();
  });
  return null;
}

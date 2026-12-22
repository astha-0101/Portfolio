import { Component, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MODELS, LAYOUT } from '../config';
import { sceneState } from './sceneState';
import AnimationController from './AnimationController';
import Heroine from './Heroine';
import Stool from './Stool';

const MODEL_HEIGHT = 1.7; // metres, as exported from Mixamo (feet on y = 0)

/**
 * The rigged heroine (Mixamo skeleton, 4 clips). Same painted texture as before, still lit by the scene
 * with the crimson/gold rim and the reveal fade. Animation is owned by AnimationController so clips can
 * never fight each other. Chapters drive her through sceneState.heroineRest / sceneState.heroineCue.
 */
function HeroineRig({ quality }) {
  const { scene, animations } = useGLTF(MODELS.heroineAnimated, true, true);
  const uniforms = useRef({
    uReveal: { value: 0 },
    uRim: { value: new THREE.Color('#ff3b63') },
    uRimGold: { value: new THREE.Color('#ffc46b') },
    uRimStrength: { value: 0.9 },
  });
  const state = useRef({ waveAt: null, lastRest: null });

  const { root, ctl, scale } = useMemo(() => {
    const root = cloneSkinned(scene);
    root.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      const tex = o.material.map;
      if (tex) { tex.anisotropy = quality.anisotropy; tex.colorSpace = THREE.SRGBColorSpace; }
      const mat = new THREE.MeshStandardMaterial({
        map: tex, emissiveMap: tex, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0.55,
        roughness: 0.78, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25,
      });
      mat.customProgramCacheKey = () => 'heroine-skinned-rim-v1';
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uniforms.current);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uReveal; uniform vec3 uRim; uniform vec3 uRimGold; uniform float uRimStrength;')
          .replace('#include <dithering_fragment>', `
            float vd = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
            float rimF = pow(1.0 - vd, 2.6);
            float side = smoothstep(-0.6, 0.8, normal.x);
            vec3 rimCol = mix(uRimGold, uRim, side);
            gl_FragColor.rgb += rimCol * rimF * uRimStrength * 0.55;
            gl_FragColor.rgb *= uReveal;
            #include <dithering_fragment>`);
      };
      o.material = mat;
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
    });
    const ctl = new AnimationController(root, animations, { fade: 0.7 });
    if (window.location.search.includes('debug')) window.__ctl = ctl;
    return { root, ctl, scale: LAYOUT.heroine.height / MODEL_HEIGHT };
  }, [scene, animations, quality.anisotropy]);

  // QA hook: ?pose=Wave@1.4 freezes a clip at a given time (used for screenshots)
  const frozen = useMemo(() => {
    const p = new URLSearchParams(window.location.search).get('pose');
    if (!p) return false;
    const [name, t] = p.split('@');
    const a = ctl.actions[name]; if (!a) return false;
    a.reset().play(); a.paused = true; a.time = parseFloat(t) || 0; ctl.mixer.update(0);
    return name;
  }, [ctl]);

  useEffect(() => {
    if (quality.reducedMotion && !frozen) { // honour reduced motion: a calm, still idle pose instead of looping motion
      const a = ctl.actions.Idle; a.reset().play(); a.paused = true; a.time = 1.2; ctl.mixer.update(0);
    } else if (!frozen) ctl.setRest('Idle', 0);
    return () => ctl.mixer.stopAllAction();
  }, [ctl, frozen, quality.reducedMotion]);

  const grp = useRef(null);
  const stool = useRef(null);

  // Diagnostics: type  __scarlet()  in the browser console (always available) to see what Scarlet is doing.
  useEffect(() => {
    window.__scarlet = () => {
      const g = grp.current; const box = new THREE.Box3(); if (g) box.setFromObject(root);
      const r = window.__renderer;
      const info = {
        model: MODELS.heroineAnimated, clips: animations.map((a) => a.name), mounted: !!g,
        reveal: sceneState.heroine, introDone: sceneState.introDone, rest: sceneState.heroineRest, playing: ctl.currentName,
        position: g && g.position.toArray(), scale: g && g.scale.x, bounds: box.isEmpty() ? null : { min: box.min.toArray(), max: box.max.toArray() },
        skinnedMeshes: (() => { let n = 0; root.traverse((o) => { if (o.isSkinnedMesh) n += 1; }); return n; })(),
        heroineShaderCompiled: r ? r.info.programs.some((p) => p.cacheKey.includes('heroine-skinned-rim-v1')) : 'no renderer',
        shaderErrors: 'none logged above this line = fine',
      };
      console.table(info); return info;
    };
    return () => { delete window.__scarlet; };
  }, [root, ctl, animations]);
  useFrame(({ clock }, dt) => {
    uniforms.current.uReveal.value = sceneState.heroine;
    if (grp.current) grp.current.rotation.y = -0.22 * sceneState.about * sceneState.about * (3 - 2 * sceneState.about); // turns to meet the visitor in Chapter II
    const st = state.current, t = clock.elapsedTime;
    // the stool only appears once she has settled (avoids her legs clipping through it while she is still standing)
    const seated = frozen ? frozen === 'SitIdle' : sceneState.heroineRest === 'SitIdle';
    st.seatT = seated ? Math.min(1, (st.seatT || 0) + dt / 1.0) : 0;
    if (stool.current) { const k = Math.max(0, (st.seatT - 0.55) / 0.45); stool.current.scale.setScalar(Math.max(0.001, k * k * (3 - 2 * k))); stool.current.visible = k > 0; }
    if (frozen || quality.reducedMotion) return;
    // chapter-driven cues
    // Chapter II: she sits on the stool in front of the mirror (hysteresis so she doesn't flip-flop mid-scroll)
    if (sceneState.about > 0.6) sceneState.heroineRest = 'SitIdle';
    else if (sceneState.about < 0.4 && sceneState.heroineRest === 'SitIdle') sceneState.heroineRest = 'Idle';
    if (sceneState.heroineRest !== st.lastRest) { st.lastRest = sceneState.heroineRest; ctl.setRest(st.lastRest); }
    if (sceneState.heroineCue) { ctl.play(sceneState.heroineCue); sceneState.heroineCue = null; }
    // homepage greeting: once she is fully revealed, wait a beat, then wave (Idle → Wave → Idle)
    if (st.waveAt === null && sceneState.heroine > 0.98) st.waveAt = t + 1.2;
    if (st.waveAt !== null && st.waveAt > 0 && t >= st.waveAt) { if (sceneState.about < 0.3) ctl.play('Wave'); st.waveAt = -1; }
    ctl.update(Math.min(dt, 0.1));
  });

  return (
    <group ref={grp} position={[0, LAYOUT.dais.top, LAYOUT.heroine.z]} scale={scale}>
      <primitive object={root} />
      <group ref={stool} visible={false}><Stool /></group>
    </group>
  );
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.error(`[heroine] could not load ${MODELS.heroineAnimated} - using the static model. Is public/models/heroine-animated.glb present? Reason:`, e?.message || e); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function HeroineAnimated({ quality }) {
  return (
    <Boundary fallback={<Heroine quality={quality} />}>
      <HeroineRig quality={quality} />
    </Boundary>
  );
}

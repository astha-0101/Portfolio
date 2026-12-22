import { Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, useProgress } from '@react-three/drei';
import { LAYOUT } from '../config';
import { sceneState } from './sceneState';
import { makeGlow, toTexture } from './proceduralTextures';
import AcademyHall from './AcademyHall';
import HeroineAnimated from './HeroineAnimated';
import Mirror from './Mirror';
import MagicPortal, { resolvePortalUrl } from './MagicPortal';
import SpellBook from './SpellBook';
import CandleLantern from './CandleLantern';
import Dust from './Particles';
import { effects } from '../data/siteConfig';
import LightRig from './LightRig';
import CameraRig from './CameraRig';
import CandleRing from './Candles';

function ProgressReporter({ onProgress }) {
  const { progress } = useProgress();
  useEffect(() => { onProgress?.(progress); }, [progress, onProgress]);
  return null;
}

/** Mounts only once every suspended asset (heroine, lantern, book) has resolved. */
function Ready({ onReady }) {
  useEffect(() => { onReady?.(); }, [onReady]);
  return null;
}

function Stage({ quality, portalUrl, onReady }) {
  const glowTex = useMemo(() => toTexture(makeGlow(256), { wrap: false }), []);
  const { book, lantern } = LAYOUT;
  return (
    <>
      <color attach="background" args={['#0b0911']} />
      <fogExp2 attach="fog" args={['#150f22', 0.032]} />
      <CameraRig quality={quality} />
      <LightRig quality={quality} />

      {/* reflections for metal/glass: a tiny hand-built studio, rendered once */}
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffbf73" position={[-5, 3, 3]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#9a63ff" position={[0, 5, -9]} scale={[8, 5, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#ff3a62" position={[0, 1.5, -5]} scale={[3, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#6c7cff" position={[5, 4, 2]} scale={[3, 3, 1]} />
      </Environment>

      <AcademyHall quality={quality} />
      {/* wax candles pooled on the second dais step: warm gold around her feet */}
      <CandleRing center={[0, 0, LAYOUT.dais.z]} radius={1.76} count={quality.isMobile ? 9 : 17} y={LAYOUT.dais.step * 2}
        skip={(x, z) => z > LAYOUT.dais.z + 0.9} />

      <Suspense fallback={null}>
        <MagicPortal url={portalUrl} glowTex={glowTex} quality={quality} />
      </Suspense>

      <Suspense fallback={null}>
        <HeroineAnimated quality={quality} />
        <SpellBook glowTex={glowTex} quality={quality} />
        <Mirror glowTex={glowTex} />
        {/* foreground hero lantern: the warm key for the nearby stone */}
        <CandleLantern position={[lantern.x, lantern.plinth, lantern.z]} height={lantern.height} rotationY={-0.5} glowTex={glowTex}
          light={{ intensity: 14, distance: 8, color: '#ffb25c' }} />
        {/* flanking lanterns: sprite-lit (no extra real lights) so they cost almost nothing */}
        <CandleLantern position={[1.85, LAYOUT.dais.step, -1.15]} height={0.5} rotationY={-0.4} glowTex={glowTex} flicker={0.7} />
        <CandleLantern position={[2.95, 0, -3.7]} height={0.66} rotationY={-0.3} glowTex={glowTex} flicker={0.7} />
        <CandleLantern position={[-3.0, 0, -3.9]} height={0.7} rotationY={0.5} glowTex={glowTex} flicker={0.7} />
        <Ready onReady={onReady} />
      </Suspense>

      {/* stone plinth carrying the foreground lantern */}
      <mesh position={[lantern.x, lantern.plinth / 2, lantern.z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.26, lantern.plinth, 8]} />
        <meshStandardMaterial color="#5a5266" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh position={[lantern.x, lantern.plinth + 0.015, lantern.z]}>
        <cylinderGeometry args={[0.27, 0.22, 0.03, 8]} />
        <meshStandardMaterial color="#d49a45" roughness={0.35} metalness={1} />
      </mesh>

      {/* atmosphere */}
      {effects.particles && <Dust count={quality.dust} box={[13, 7, 15]} position={[0, 3.4, -3]} size={13} speed={0.1} />}
      {effects.particles && <Dust count={Math.round(quality.dust * 0.14)} box={[1.7, 1.7, 1.1]} position={[book.x, book.y, book.z]} size={9} speed={0.28} channel="book" color="#ffd58a" />}
      {effects.particles && <Dust count={quality.embers} box={[3.6, 4.6, 2.4]} position={[0, 2.5, LAYOUT.portal.z + 0.8]} size={11} speed={0.2} color="#ff5a82" opacity={0.85} channel="portal" />}
    </>
  );
}

/** In the deep chapters (III–VI) the hall is only atmosphere behind the text: render it at ~30 fps and 1× pixel ratio. */
function Pulse({ active }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(invalidate, 1000 / 30);
    return () => clearInterval(id);
  }, [active, invalidate]);
  return null;
}

export default function HeroScene({ quality, deep = false, onReady, onProgress }) {
  const [portalUrl, setPortalUrl] = useState(undefined);
  const [dpr, setDpr] = useState(quality.dpr[1]);
  useEffect(() => { let on = true; resolvePortalUrl().then((u) => on && setPortalUrl(u)); return () => { on = false; }; }, []);

  return (
    <>
    <ProgressReporter onProgress={onProgress} />
    <Canvas
      className="hero-canvas"
      frameloop={deep ? 'demand' : 'always'}
      shadows={quality.shadows}
      dpr={deep ? 1 : Math.min(dpr, quality.dpr[1])}
      camera={{ position: [0, 2.7, 13.5], fov: 34, near: 0.1, far: 90 }}
      gl={{ antialias: quality.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        const cv = gl.domElement;
        cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); console.warn('[scene] WebGL context lost - waiting to restore'); });
        cv.addEventListener('webglcontextrestored', () => { console.warn('[scene] WebGL context restored'); window.location.reload(); });
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        window.__renderer = gl;
      }}
    >
      <Pulse active={deep} />
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.25))} flipflops={3} onFallback={() => setDpr(1)}>
        {portalUrl !== undefined && <Stage quality={quality} portalUrl={portalUrl} onReady={onReady} />}
      </PerformanceMonitor>
    </Canvas>
    </>
  );
}

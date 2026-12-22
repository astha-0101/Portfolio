import { Component, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { LAYOUT, MODELS, PALETTE } from '../config';
import { sceneState } from './sceneState';
import { makeMasonry, masonryTextures } from './proceduralTextures';
import { archApex, archBand, archPath, archShape, extrude } from './geometry';

/** Is this URL a real GLB? (Vite's dev server answers missing files with index.html, so check the magic bytes.) */
async function isGlb(url) {
  try {
    const r = await fetch(url, { headers: { Range: 'bytes=0-3' } });
    if (!r.ok) return false;
    const b = new Uint8Array(await r.arrayBuffer());
    return b.length >= 4 && b[0] === 0x67 && b[1] === 0x6c && b[2] === 0x54 && b[3] === 0x46; // "glTF"
  } catch { return false; }
}

export async function resolvePortalUrl() {
  for (const url of MODELS.portalCandidates) if (await isGlb(url)) return url;
  return null;
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.warn('[portal] GLB failed to load, using fallback:', e?.message || e); this.props.onFail?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Public entry: real GLB if present and valid, otherwise a procedural portal. */
export default function MagicPortal({ url, glowTex, quality }) {
  useEffect(() => { sceneState.portalSource = url ? 'glb' : 'fallback'; }, [url]);
  const fb = <PortalFallback quality={quality} glowTex={glowTex} />;
  if (!url) return fb;
  return (
    <Boundary fallback={fb} onFail={() => { sceneState.portalSource = 'fallback'; }}>
      <PortalModel url={url} quality={quality} />
    </Boundary>
  );
}

/* ----------------------------- the real asset ------------------------------ */
function PortalModel({ url, quality }) {
  const { scene } = useGLTF(url, true, true);
  const ref = useRef();
  const mats = useRef([]);

  const { obj } = useMemo(() => {
    const obj = scene.clone(true);
    const wrap = new THREE.Group();
    wrap.add(obj);

    // 1) orientation heuristics: make Y the tallest axis, and the thinnest horizontal axis the depth (Z)
    const dims = () => new THREE.Box3().setFromObject(wrap).getSize(new THREE.Vector3());
    let d = dims();
    if (d.z > d.y && d.z > d.x) { obj.rotation.x = -Math.PI / 2; wrap.updateMatrixWorld(true); d = dims(); }
    else if (d.x > d.y && d.x > d.z * 1.4) { obj.rotation.z = Math.PI / 2; wrap.updateMatrixWorld(true); d = dims(); }
    if (d.x < d.z) { wrap.rotation.y = Math.PI / 2; wrap.updateMatrixWorld(true); d = dims(); }

    // 2) fit to the stage: height / width budget from LAYOUT, centred in x/z, resting on y = 0
    const box = new THREE.Box3().setFromObject(wrap);
    const size = box.getSize(new THREE.Vector3());
    const s = Math.min(LAYOUT.portal.height / size.y, LAYOUT.portal.maxWidth / size.x);
    const c = box.getCenter(new THREE.Vector3());
    const outer = new THREE.Group();
    outer.add(wrap);
    wrap.position.set(-c.x, -box.min.y, -c.z);
    wrap.scale.setScalar(1);
    outer.scale.setScalar(s);
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = true;
      const list = Array.isArray(o.material) ? o.material : [o.material];
      list.forEach((m) => {
        if (m.map) m.map.anisotropy = quality.anisotropy;
        m.envMapIntensity = Math.max(m.envMapIntensity ?? 1, 1);
        mats.current.push({ m, color: m.color?.clone(), emi: m.emissiveIntensity ?? 1 });
      });
    });
    return { obj: outer };
  }, [scene, quality.anisotropy]);

  useEffect(() => { sceneState.assets.portal = true; }, []);

  // portal "wakes up": albedo and emissive rise with the portal channel
  useFrame(() => {
    const k = 0.12 + 0.88 * sceneState.portal;
    for (const e of mats.current) {
      if (e.color) e.m.color.copy(e.color).multiplyScalar(k);
      if ('emissiveIntensity' in e.m) e.m.emissiveIntensity = e.emi * sceneState.portal;
    }
  });

  return <group ref={ref} position={[0, 0, LAYOUT.portal.z]}><primitive object={obj} /></group>;
}

/* ------------------------- procedural fallback portal ----------------------- */
const veilVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const veilFrag = /* glsl */ `
  uniform float uTime; uniform float uReveal; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=n(p)*a; p*=2.02; a*=0.5; } return s; }
  void main(){
    vec2 p = (vUv - vec2(0.5, 0.42)) * vec2(2.0, 2.3);
    float r = length(p);
    float ang = atan(p.y, p.x);
    float w = fbm(vec2(ang * 1.6 + uTime * 0.07, r * 2.6 - uTime * 0.11) + fbm(p * 2.4 + uTime * 0.05) * 1.5);
    vec3 deep = vec3(0.025, 0.008, 0.07), vio = vec3(0.30, 0.12, 0.78), crim = vec3(0.86, 0.08, 0.26), hot = vec3(1.0, 0.62, 0.55);
    float core = exp(-r * 1.9);
    vec3 col = mix(deep, vio, smoothstep(0.25, 0.85, w) * (0.5 + r * 0.5));
    col = mix(col, crim, clamp(core * w * 1.8, 0.0, 1.0));
    col += hot * pow(core, 3.0) * 0.45;
    col += vec3(0.5, 0.35, 0.9) * pow(smoothstep(0.55, 1.1, r), 2.0) * 0.18; // soft glow hugging the frame
    gl_FragColor = vec4(col * uReveal, 1.0);
  }
`;

function PortalFallback({ glowTex, quality }) {
  const veil = useRef();
  const halo = useRef();
  const mats = useMemo(() => ({
    stone: (() => { const t = masonryTextures(makeMasonry({ size: 256, rows: 10, cols: 2, offset: false, seed: 17, base: [92, 82, 100] }), [0.3, 0.3]);
      return new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bumpMap, bumpScale: 2, roughnessMap: t.roughnessMap, roughness: 1, color: '#cfc6dc', envMapIntensity: 0.5 }); })(),
    gold: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.3, metalness: 1, envMapIntensity: 1.5 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#6b4a2b', roughness: 0.42, metalness: 0.9, envMapIntensity: 1.3 }),
  }), []);
  const geo = useMemo(() => {
    const span = 2.0, spring = 2.3, R = span * 1.04;
    const frames = [
      archBand(span, spring, 0.34, 0.5, R),
      archBand(span + 0.0, spring, 0.12, 0.62, R),
    ];
    const trim = archBand(span - 0.02, spring, 0.05, 0.6, R);
    const veilShape = archShape(span, spring, R, 0);
    const veilGeo = new THREE.ShapeGeometry(veilShape, 1);
    const apex = archApex(span, spring, R);
    const pos = veilGeo.attributes.position, uv = veilGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + span / 2) / span, pos.getY(i) / apex);
    return { frames, trim, veilGeo, span, apex };
  }, []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uReveal: { value: 0 } }), []);

  useEffect(() => { sceneState.assets.portal = true; }, []);
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uReveal.value = sceneState.portal;
    if (halo.current) halo.current.material.opacity = 0.55 * sceneState.portal;
  });

  const half = geo.span / 2 + 0.34;
  return (
    <group position={[0, 0, LAYOUT.portal.z]} scale={LAYOUT.portal.height / (geo.apex + 0.35)}>
      <group position={[0, 0.35, 0]}>
        <mesh geometry={geo.frames[0]} material={mats.stone} position={[0, 0, -0.25]} castShadow receiveShadow />
        <mesh geometry={geo.frames[1]} material={mats.bronze} position={[0, 0, -0.31]} castShadow />
        <mesh geometry={geo.trim} material={mats.gold} position={[0, 0, -0.3]} />
        <mesh geometry={geo.veilGeo} position={[0, 0, -0.1]}>
          <shaderMaterial vertexShader={veilVert} fragmentShader={veilFrag} uniforms={uniforms} />
        </mesh>
        {/* flanking plinths */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (half + 0.18), 0, -0.05]}>
            <mesh material={mats.stone} position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[0.7, 0.5, 0.8]} /></mesh>
            <mesh material={mats.gold} position={[0, 0.47, 0]}><boxGeometry args={[0.74, 0.05, 0.84]} /></mesh>
          </group>
        ))}
      </group>
      <mesh ref={halo} position={[0, geo.apex * 0.5 + 0.35, -0.7]}>
        <planeGeometry args={[geo.apex * 1.8, geo.apex * 1.8]} />
        <meshBasicMaterial map={glowTex} color={[0.7, 0.18, 0.5]} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

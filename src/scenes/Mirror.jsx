import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LAYOUT, PALETTE } from '../config';
import { sceneState } from './sceneState';

/**
 * The enchanted mirror of Chapter II — fully procedural (no model download).
 * It rises out of the dais behind Scarlet as the visitor arrives (sceneState.about 0→1).
 * The glass is an animated shader, not a true reflection (a real mirror needs a second render pass,
 * which is too heavy for integrated GPUs).
 */
const W = 1.5, H = 2.6, FRAME = 0.18, DEPTH = 0.14;
const ease = (t) => t * t * (3 - 2 * t);

function archShape(w, h, off = 0) {
  const s = new THREE.Shape(); const r = w / 2;
  s.moveTo(-r, -off); s.lineTo(r, -off); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, -off);
  return s;
}

const glassVert = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const glassFrag = `
  uniform float uTime; uniform float uOpen; uniform vec2 uSize; varying vec2 vP;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){
    vec2 uv = vec2(vP.x / uSize.x + 0.5, vP.y / uSize.y);
    float t = uTime * 0.12;
    vec2 q = uv * vec2(2.2, 3.6);
    float w = n(q + vec2(t, -t*0.7)) * 0.6 + n(q * 2.1 - vec2(t*1.3, t)) * 0.4;
    vec3 deep = vec3(0.07, 0.04, 0.16), mid = vec3(0.30, 0.10, 0.42), rose = vec3(0.78, 0.16, 0.36);
    vec3 col = mix(deep, mid, smoothstep(0.25, 0.8, w));
    col = mix(col, rose, smoothstep(0.62, 0.95, w) * 0.55);
    // glossy diagonal sheen that drifts slowly
    float band = smoothstep(0.06, 0.0, abs(fract(uv.x*0.9 - uv.y*0.55 - uTime*0.025) - 0.5) - 0.40);
    col += vec3(0.8, 0.7, 0.9) * band * 0.12;
    // soft vignette toward the frame, glowing crimson
    float e = min(min(uv.x, 1.0-uv.x) * 1.9, 1.0);
    col += vec3(0.55, 0.08, 0.2) * (1.0 - smoothstep(0.0, 0.35, e)) * 0.6;
    // a few drifting motes
    vec2 g = floor(uv * vec2(14.0, 24.0)); float r = h(g);
    vec2 f = fract(uv * vec2(14.0, 24.0)) - 0.5;
    float tw = 0.5 + 0.5 * sin(uTime * (0.6 + r) + r * 40.0);
    col += vec3(1.0, 0.85, 0.6) * smoothstep(0.1, 0.0, length(f)) * step(0.93, r) * tw * 0.7;
    gl_FragColor = vec4(col * (0.12 + 0.38 * uOpen), 1.0);
    #include <colorspace_fragment>
  }`;

export default function Mirror({ glowTex }) {
  const grp = useRef(null), light = useRef(null), halo = useRef(null);
  const glassU = useRef({ uTime: { value: 0 }, uOpen: { value: 0 }, uSize: { value: new THREE.Vector2(W, H) } });

  const parts = useMemo(() => {
    const gold = new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.32, metalness: 1, envMapIntensity: 1.5 });
    const darkGold = new THREE.MeshStandardMaterial({ color: '#8a5a22', roughness: 0.45, metalness: 1, envMapIntensity: 1.2 });
    const crimson = new THREE.MeshStandardMaterial({ color: '#7a1228', roughness: 0.5, metalness: 0.2 });
    const gem = new THREE.MeshStandardMaterial({ color: '#ff3358', emissive: '#ff2a55', emissiveIntensity: 1.6, roughness: 0.2 });

    // outer frame: arch with an arch-shaped hole
    const outer = archShape(W + FRAME * 2, H + FRAME, FRAME);
    outer.holes.push(new THREE.Path(archShape(W, H, 0).getPoints(40)));
    const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 40 });
    // inner crimson trim ring just inside the gold
    const trimOuter = archShape(W + 0.04, H + 0.02, 0.02);
    trimOuter.holes.push(new THREE.Path(archShape(W - 0.06, H - 0.04, 0.0).getPoints(40)));
    const trimGeo = new THREE.ExtrudeGeometry(trimOuter, { depth: DEPTH * 0.7, bevelEnabled: false, curveSegments: 40 });
    const glassGeo = new THREE.ShapeGeometry(archShape(W - 0.04, H - 0.04, 0), 40);
    const glassMat = new THREE.ShaderMaterial({ uniforms: glassU.current, vertexShader: glassVert, fragmentShader: glassFrag });

    // rune studs set around the glass edge
    const N = 30, studs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), gem, N);
    const m = new THREE.Matrix4(); const r = (W - 0.04) / 2 + 0.005;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1); let x, y;
      if (t < 0.25) { x = r; y = (H - r) * (t / 0.25) * 0.92 + 0.08; }
      else if (t > 0.75) { x = -r; y = (H - r) * (1 - (t - 0.75) / 0.25) * 0.92 + 0.08; }
      else { const a = ((t - 0.25) / 0.5) * Math.PI; x = Math.cos(a) * r; y = H - r + Math.sin(a) * r; }
      m.setPosition(x, y, DEPTH * 0.75 + 0.03); studs.setMatrixAt(i, m);
    }
    return { gold, darkGold, crimson, gem, frameGeo, trimGeo, glassGeo, glassMat, studs };
  }, []);

  useEffect(() => () => { Object.values(parts).forEach((p) => p.dispose?.()); }, [parts]);

  useFrame(({ clock }) => {
    const a = sceneState.about, e = ease(Math.min(1, Math.max(0, (a - 0.05) / 0.7)));
    const g = grp.current; if (!g) return;
    g.position.y = LAYOUT.dais.top - (1 - e) * (H + 0.4);       // rises out of the dais
    glassU.current.uTime.value = clock.elapsedTime; glassU.current.uOpen.value = e;
    if (light.current) light.current.intensity = 3 * e;
    if (halo.current) halo.current.material.opacity = 0.4 * e;
  });

  const z = LAYOUT.heroine.z - 0.9;
  return (
    <group ref={grp} position={[0, LAYOUT.dais.top - H, z]}>
      {/* plinth */}
      <mesh position={[0, 0.07, DEPTH / 2]} castShadow receiveShadow material={parts.darkGold}><boxGeometry args={[W + FRAME * 2 + 0.3, 0.14, 0.5]} /></mesh>
      <mesh position={[0, 0.155, DEPTH / 2]} material={parts.gold}><boxGeometry args={[W + FRAME * 2 + 0.18, 0.03, 0.4]} /></mesh>
      <group position={[0, 0.17, 0]}>
        <mesh geometry={parts.frameGeo} material={parts.gold} castShadow />
        <mesh geometry={parts.trimGeo} material={parts.crimson} position={[0, 0, DEPTH * 0.32]} />
        <mesh geometry={parts.glassGeo} material={parts.glassMat} position={[0, 0, DEPTH * 0.7]} />
        <primitive object={parts.studs} />
        {/* crown: gem + finials */}
        <mesh position={[0, H + FRAME + 0.18, DEPTH / 2]} material={parts.gem}><octahedronGeometry args={[0.13, 0]} /></mesh>
        <mesh position={[0, H + FRAME + 0.18, DEPTH / 2]} rotation={[0, 0, Math.PI / 4]} material={parts.gold}><torusGeometry args={[0.2, 0.018, 8, 32]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (W / 2 + FRAME * 0.5), 0, DEPTH / 2]}>
            <mesh position={[0, H * 0.58, 0]} material={parts.gold}><cylinderGeometry args={[0.035, 0.05, 0.09, 12]} /></mesh>
            <mesh position={[0, 0.06, 0]} material={parts.gold}><sphereGeometry args={[0.07, 14, 10]} /></mesh>
            <mesh position={[0, H * 0.58 + 0.1, 0]} material={parts.gem}><sphereGeometry args={[0.045, 12, 8]} /></mesh>
          </group>
        ))}
      </group>
      {/* glow behind/around the frame */}
      {glowTex && (
        <sprite ref={halo} position={[0, H * 0.55, -0.35]} scale={[W * 3.2, H * 1.5, 1]}>
          <spriteMaterial map={glowTex} color="#a02a68" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      )}
      <pointLight ref={light} position={[0, H * 0.55, 1.1]} color="#c24a86" intensity={0} distance={6} decay={2} />
    </group>
  );
}

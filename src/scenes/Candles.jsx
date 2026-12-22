import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { sceneState } from './sceneState';

const vert = /* glsl */ `
  uniform float uTime, uPx, uSize, uOpacity;
  attribute vec2 aSeed;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float f = 0.82 + 0.1 * sin(uTime * 7.3 + aSeed.x * 40.0) + 0.08 * sin(uTime * 13.1 + aSeed.y * 70.0);
    vA = uOpacity * f;
    gl_PointSize = clamp(uSize * uPx * f * (6.0 / -mv.z), 1.0, 160.0);
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColor; uniform float uCore; varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = pow(1.0 - smoothstep(0.0, 0.5, r), 2.2);
    gl_FragColor = vec4(uColor + uCore * (1.0 - smoothstep(0.0, 0.14, r)), a * vA);
  }
`;

/** Ring of wax candles on a dais step: instanced stems + GPU-flickering flame/halo points. */
export default function CandleRing({ center = [0, 0, 0], radius = 1.75, count = 16, y = 0, skip = () => false, seed = 4 }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const mesh = useRef();
  const items = useMemo(() => {
    let a = seed; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const out = [];
    for (let i = 0; i < count; i++) {
      const th = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.12;
      const x = center[0] + Math.cos(th) * radius, z = center[2] + Math.sin(th) * radius;
      if (skip(x, z)) continue;
      out.push({ x, z, h: 0.06 + rnd() * 0.12, s: [rnd(), rnd()] });
    }
    return out;
  }, [center, radius, count, skip, seed]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    items.forEach((c, i) => { m.compose(new THREE.Vector3(c.x, y + c.h / 2, c.z), new THREE.Quaternion(), new THREE.Vector3(1, c.h, 1)); mesh.current.setMatrixAt(i, m); });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [items, y]);

  const { pos, seeds } = useMemo(() => ({
    pos: new Float32Array(items.flatMap((c) => [c.x, y + c.h + 0.045, c.z])),
    seeds: new Float32Array(items.flatMap((c) => c.s)),
  }), [items, y]);

  const mk = (size, color, core) => ({ uTime: { value: 0 }, uPx: { value: dpr }, uSize: { value: size }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color(color) }, uCore: { value: core } });
  const flame = useMemo(() => mk(15, '#ffb255', 0.55), [dpr]);   // eslint-disable-line react-hooks/exhaustive-deps
  const halo = useMemo(() => mk(120, '#ff9238', 0), [dpr]);      // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }) => {
    for (const [u, k] of [[flame, 1], [halo, 0.2]]) { u.uTime.value = clock.elapsedTime; u.uOpacity.value = sceneState.lanterns * k; }
  });

  const geo = (
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" array={pos} count={items.length} itemSize={3} />
      <bufferAttribute attach="attributes-aSeed" array={seeds} count={items.length} itemSize={2} />
    </bufferGeometry>
  );

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow>
        <cylinderGeometry args={[0.022, 0.026, 1, 10]} />
        <meshStandardMaterial color="#e6d6b4" roughness={0.6} emissive="#ffcf8a" emissiveIntensity={0.18} />
      </instancedMesh>
      <points frustumCulled={false}>{geo}<shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
      <points frustumCulled={false}>{geo}<shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={flame} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></points>
    </group>
  );
}

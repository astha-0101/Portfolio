import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { sceneState } from './sceneState';

const vert = /* glsl */ `
  uniform float uTime, uPx, uSize, uSpeed, uOpacity;
  uniform vec3 uBox;
  attribute vec4 aSeed;
  varying float vA;
  void main() {
    vec3 p = position;
    float t = uTime * uSpeed;
    p.y = mod(p.y + t * (0.25 + aSeed.x * 0.75) + uBox.y * 0.5, uBox.y) - uBox.y * 0.5;
    p.x += sin(t * 0.7 + aSeed.y * 6.2831) * 0.28 * aSeed.z;
    p.z += cos(t * 0.6 + aSeed.w * 6.2831) * 0.28 * aSeed.z;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.55 + 0.45 * sin(uTime * (0.9 + aSeed.z * 2.0) + aSeed.w * 20.0);
    float yf = p.y / uBox.y + 0.5;
    vA = tw * uOpacity * (0.45 + 0.55 * aSeed.x) * smoothstep(0.0, 0.14, yf) * (1.0 - smoothstep(0.86, 1.0, yf));
    gl_PointSize = clamp(uSize * uPx * (0.45 + aSeed.y) * (9.0 / -mv.z), 1.0, 48.0);
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.0, 0.5, r);
    a = a * a;
    float core = 1.0 - smoothstep(0.0, 0.16, r);
    gl_FragColor = vec4(uColor + core * 0.5, a * vA);
  }
`;

/**
 * GPU-animated drifting motes. All motion happens in the vertex shader (no per-particle JS),
 * which keeps this cheap on integrated graphics.
 */
export default function Dust({ count = 400, box = [10, 6, 10], position = [0, 0, 0], color = '#f3c777', size = 12, speed = 0.12, channel = 'particles', opacity = 1 }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const mat = useRef();
  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3), seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * box[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * box[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * box[2];
      for (let k = 0; k < 4; k++) seeds[i * 4 + k] = Math.random();
    }
    return { positions, seeds };
  }, [count, box]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uPx: { value: dpr }, uSize: { value: size }, uSpeed: { value: speed },
    uOpacity: { value: 0 }, uBox: { value: new THREE.Vector3(...box) }, uColor: { value: new THREE.Color(color) },
  }), [dpr, size, speed, box, color]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uOpacity.value = sceneState[channel] * opacity;
  });

  return (
    <points position={position} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-aSeed" array={seeds} count={count} itemSize={4} />
      </bufferGeometry>
      <shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

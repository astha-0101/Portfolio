import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { LAYOUT } from '../config';
import { sceneState } from './sceneState';

/**
 * Lighting plan (physical units, ACES tone mapping):
 *  - warm golden key from upper-left front, the only shadow-casting light (soft shadows on dais/floor)
 *  - crimson + violet portal lights behind the heroine → rim light and a coloured pool on the floor
 *  - low violet hemisphere so shadows never go dead black
 * Every light is multiplied by its reveal channel so the hall literally lights up during the intro.
 */
export default function LightRig({ quality }) {
  const hemi = useRef(), key = useRef(), crim = useRef(), viol = useRef(), fill = useRef(), target = useRef();
  useEffect(() => { if (key.current && target.current) { key.current.target = target.current; } }, []);
  const { dais } = LAYOUT;

  useFrame(() => {
    const s = sceneState;
    if (hemi.current) hemi.current.intensity = 0.42 * s.halls;
    if (key.current) key.current.intensity = 230 * s.heroine;
    if (crim.current) crim.current.intensity = 26 * s.portal;
    if (viol.current) viol.current.intensity = 16 * s.portal;
    if (fill.current) fill.current.intensity = 0.28 * s.halls;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={['#5a3f9a', '#140d18', 0]} />
      <spotLight
        ref={key}
        color="#ffcf92"
        position={[-3.2, 5.2, 2.6]}
        angle={0.55}
        penumbra={0.95}
        decay={2}
        distance={22}
        castShadow={quality.shadows}
        shadow-mapSize={[quality.shadowMap, quality.shadowMap]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
      <object3D ref={target} position={[0.15, 0.9, dais.z + 0.1]} />
      <pointLight ref={crim} color="#ff2f5a" position={[0.3, 1.9, LAYOUT.portal.z + 1.4]} distance={14} decay={2} />
      <pointLight ref={viol} color="#7d52ff" position={[-0.6, 3.6, LAYOUT.portal.z + 0.4]} distance={12} decay={2} />
      <directionalLight ref={fill} color="#8f7bd8" position={[3, 4, 6]} intensity={0} />
    </>
  );
}

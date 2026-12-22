import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MODELS, LAYOUT } from '../config';
import { sceneState } from './sceneState';

useGLTF.preload(MODELS.book, true, true);

/**
 * The enchanted spellbook. The supplied model is a closed, strapped tome made of four static meshes
 * (no skeleton, no morph targets, no clips), so it is shown closed — floating, turning gently, with a
 * warm glow. It is not animated open; that would require a rigged/open-book version of the asset.
 */
export default function SpellBook({ glowTex, quality }) {
  const { scene } = useGLTF(MODELS.book, true, true);
  const root = useRef();
  const glow = useRef();
  const lightRef = useRef();
  const { obj, scale } = useMemo(() => {
    const obj = scene.clone(true);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const scale = LAYOUT.book.height / size.y;
    obj.position.set(-c.x, -c.y, -c.z);               // pivot at the centre of the book
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      const m = o.material;
      m.envMapIntensity = 1.3;
      for (const k of ['map', 'metalnessMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = quality.anisotropy;
      // The packed maps drive metalness/roughness (factors are 1): keep them, but stop the ORM-less
      // leather from going mirror-dark in a dim room.
      m.roughness = 1; m.metalness = 1;
    });
    return { obj, scale };
  }, [scene, quality.anisotropy]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const r = root.current;
    if (!r) return;
    const k = sceneState.book;
    const bob = quality.reducedMotion ? 0 : Math.sin(t * 0.9) * 0.05;
    r.position.set(LAYOUT.book.x, LAYOUT.book.y + bob - (1 - k) * 0.35, LAYOUT.book.z);
    r.rotation.set(-0.07 + (quality.reducedMotion ? 0 : Math.sin(t * 0.7) * 0.025), 0.42 + (quality.reducedMotion ? 0 : Math.sin(t * 0.5) * 0.1), 0.05 + (quality.reducedMotion ? 0 : Math.sin(t * 0.6) * 0.02));
    r.scale.setScalar(scale * (0.9 + 0.1 * k));
    if (glow.current) glow.current.material.opacity = 0.55 * k * (0.85 + Math.sin(t * 1.7) * 0.15);
    if (lightRef.current) lightRef.current.intensity = 3.2 * k;
  });

  return (
    <>
      <group ref={root}>
        <primitive object={obj} />
      </group>
      {/* world-space glow + light follow the book's resting spot */}
      <sprite ref={glow} position={[LAYOUT.book.x, LAYOUT.book.y, LAYOUT.book.z - 0.12]} scale={1.5}>
        <spriteMaterial map={glowTex} color="#f3b45a" blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0} fog={false} />
      </sprite>
      <pointLight ref={lightRef} position={[LAYOUT.book.x + 0.1, LAYOUT.book.y + 0.05, LAYOUT.book.z + 0.5]} color="#ffbe6a" intensity={0} distance={4.5} decay={2} />
    </>
  );
}

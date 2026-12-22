import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MODELS } from '../config';
import { sceneState } from './sceneState';

/** Bake the 36 SketchUp sub-meshes into one mesh per material (≈9 draw calls instead of 36),
 *  tune the metal so it reads as antique iron and warm the candle + glass. */
function prepare(scene) {
  scene.updateMatrixWorld(true);
  const byMat = new Map();
  let candleTop = null;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!byMat.has(o.material)) byMat.set(o.material, []);
    byMat.get(o.material).push(g);
    if (o.material.name === '0050_LemonChiffon') {
      g.computeBoundingBox();
      candleTop = candleTop ? candleTop.union(g.boundingBox) : g.boundingBox.clone();
    }
  });
  const out = new THREE.Group();
  for (const [mat, geos] of byMat) {
    // the SketchUp "edge_color" materials are fully transparent outline helpers: drop them
    if (mat.transparent && mat.opacity === 0) continue;
    if (mat.name.startsWith('edge_color')) continue;
    const m = mat.clone();
    if (mat.name === 'Aluminum_0') { m.color.set('#3a2a1e'); m.metalness = 0.85; m.roughness = 0.42; m.envMapIntensity = 1.6; }
    if (mat.name === 'Granite_Dark_Gray') { m.roughness = 0.7; m.envMapIntensity = 0.6; }
    if (mat.name === '0050_LemonChiffon') { m.emissive = new THREE.Color('#ffd89a'); m.emissiveIntensity = 0.9; }
    if (mat.name.includes('Translucent_Glass')) { m.depthWrite = false; m.metalness = 0.2; m.envMapIntensity = 1.2; }
    if (mat.name === 'Translucent_Glass_Gold') { m.emissive = new THREE.Color('#ffb04a'); m.emissiveIntensity = 0.7; m.opacity = 0.5; }
    const merged = mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)), false);
    const mesh = new THREE.Mesh(merged, m);
    mesh.castShadow = !m.transparent;
    mesh.renderOrder = m.transparent ? 2 : 0;
    out.add(mesh);
  }
  const box = new THREE.Box3().setFromObject(out);
  return { group: out, box, candleTop };
}

useGLTF.preload(MODELS.lantern);

export default function CandleLantern({ position = [0, 0, 0], height = 0.8, rotationY = 0, light = null, flicker = 1, glowTex }) {
  const { scene } = useGLTF(MODELS.lantern);
  const prepared = useMemo(() => prepare(scene), [scene]);
  const lightRef = useRef();
  const flame = useRef();
  const halo = useRef();
  const phase = useMemo(() => Math.random() * 100, []);

  const { obj, scale, flameY, size } = useMemo(() => {
    const obj = prepared.group.clone(true);
    const size = prepared.box.getSize(new THREE.Vector3());
    const scale = height / size.y;
    // pivot at the centre of the base, base on y = 0
    const cx = (prepared.box.min.x + prepared.box.max.x) / 2, cz = (prepared.box.min.z + prepared.box.max.z) / 2;
    obj.position.set(-cx * scale, -prepared.box.min.y * scale, -cz * scale);
    obj.scale.setScalar(scale);
    const top = prepared.candleTop ? (prepared.candleTop.max.y - prepared.box.min.y) * scale : height * 0.36;
    return { obj, scale, flameY: top + height * 0.03, size };
  }, [prepared, height]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    const f = 0.9 + Math.sin(t * 7.1) * 0.05 + Math.sin(t * 13.7 + 1.3) * 0.04 + Math.sin(t * 3.3) * 0.03;
    const k = sceneState.lanterns * (1 + (f - 1) * flicker);
    if (lightRef.current) lightRef.current.intensity = light.intensity * k;
    if (flame.current) { flame.current.material.opacity = sceneState.lanterns; flame.current.scale.setScalar(height * 0.34 * f); }
    if (halo.current) { halo.current.material.opacity = 0.5 * sceneState.lanterns * f; }
  });

  return (
    <group position={position} rotation-y={rotationY}>
      <primitive object={obj} />
      <sprite ref={flame} position={[0, flameY, 0]} scale={height * 0.34}>
        <spriteMaterial map={glowTex} color="#ffc16b" blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0} fog={false} />
      </sprite>
      <sprite ref={halo} position={[0, flameY, 0]} scale={height * 2.4}>
        <spriteMaterial map={glowTex} color="#ff9a3c" blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0} fog={false} />
      </sprite>
      {light && (
        <pointLight ref={lightRef} position={[0, flameY + 0.02, 0]} color={light.color || '#ffb45e'} intensity={0} distance={light.distance || 9} decay={2} castShadow={false} />
      )}
    </group>
  );
}

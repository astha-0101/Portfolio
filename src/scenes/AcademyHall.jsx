import { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LAYOUT, PALETTE } from '../config';
import { sceneState } from './sceneState';
import {
  makeMasonry, masonryTextures, makeCarpet, makeBanner, makeStainedGlass, makeRuneCircle, makeGlow, makeShaft, toTexture,
} from './proceduralTextures';
import { archShape, archPath, archApex, archBand, makeColumnGeometry, extrude } from './geometry';

/* Layout constants (all metres). Nave axis is x = 0, looking down −Z. */
const PIER_X = 3.7;          // inner face of the arcade
const WALL_T = 0.9;          // arcade wall thickness
const PIER_Z = [-1.0, -5.2, -9.4];
const APSE_Z = -13.2;
const COL_H = 3.9;           // capital level
const WALL_TOP = 10;

export default function AcademyHall({ quality }) {
  const tex = useMemo(() => {
    const size = quality.textureSize;
    const stoneC = makeMasonry({ size, rows: 6, cols: 3, seed: 7, base: [70, 63, 82], grime: 0.7 });
    const pierC = makeMasonry({ size, rows: 8, cols: 2, offset: false, seed: 13, base: [84, 74, 88], tint: 0.14 });
    const floorC = makeMasonry({ size, rows: 4, cols: 4, seed: 31, base: [44, 40, 54], mortar: [10, 9, 14], mortarPx: 4, tint: 0.28, grime: 0.9 });
    const daisC = makeMasonry({ size, rows: 3, cols: 8, seed: 41, base: [92, 80, 96], mortar: [20, 16, 24], mortarPx: 3, tint: 0.16 });
    const carpet = makeCarpet();
    return {
      wall: masonryTextures(stoneC, [0.34, 0.34 * 0.5]),     // world-unit UVs (extrude) → blocks ≈ 3 m
      pier: masonryTextures(pierC, [0.3, 0.3]),
      pierLathe: masonryTextures(pierC, [3, 1.2]),
      floor: masonryTextures(floorC, [9, 11]),
      dais: masonryTextures(daisC, [7, 0.5]),
      daisTop: masonryTextures(daisC, [3, 3]),
      carpet: { map: toTexture(carpet.map, { repeat: [1, 1] }), bumpMap: toTexture(carpet.bump, { srgb: false, repeat: [1, 1] }) },
      banner: toTexture(makeBanner(), { wrap: false }),
      glassApse: toTexture(makeStainedGlass({ w: 768, h: 1280, kind: 'apse', seed: 9 }), { wrap: false }),
      glassLancet: toTexture(makeStainedGlass({ w: 256, h: 768, kind: 'lancet', seed: 5, glow: 0.6 }), { wrap: false }),
      runes: toTexture(makeRuneCircle(1024), { wrap: false }),
      glow: toTexture(makeGlow(256), { wrap: false }),
      shaft: toTexture(makeShaft(), { wrap: false }),
    };
  }, [quality.textureSize]);

  /* ----------------------------- geometry --------------------------------- */
  const geo = useMemo(() => {
    // Apse wall: big slab with a tall pointed-arch opening for the stained-glass window
    const apseSpan = 5.4, apseSpring = 6.4, sill = 1.9;
    const apseW = 20;
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-apseW / 2, 0); wallShape.lineTo(apseW / 2, 0); wallShape.lineTo(apseW / 2, WALL_TOP + 3); wallShape.lineTo(-apseW / 2, WALL_TOP + 3); wallShape.closePath();
    wallShape.holes.push(archPath(apseSpan, apseSpring - sill, apseSpan, sill));
    const apseWall = extrude(wallShape, 1.2);

    // layered mouldings around the window (each steps forward → real relief)
    const mould = [0, 1, 2].map((i) => {
      const g = archBand(apseSpan + i * 0.0, apseSpring - sill, 0.3 + i * 0.05, 0.22 + i * 0.1, apseSpan);
      return g;
    });

    // Arcade wall (one side): in the (s = -z, y) plane with four pointed-arch bays
    const piers = [-3.2, 1.0, 5.2, 9.4, 13.4];
    const arcadeShape = new THREE.Shape();
    const s0 = -4.4, s1 = 13.6;
    arcadeShape.moveTo(s0, 0); arcadeShape.lineTo(s1, 0); arcadeShape.lineTo(s1, WALL_TOP); arcadeShape.lineTo(s0, WALL_TOP); arcadeShape.closePath();
    const bays = [];
    for (let i = 0; i < piers.length - 1; i++) {
      const a = piers[i] + 0.55, b = piers[i + 1] - 0.55, span = b - a, cx = (a + b) / 2;
      const spring = COL_H;
      arcadeShape.holes.push(archPath(span, spring, span * 1.05, 0, cx));
      bays.push({ cx, span, spring });
    }
    const arcade = extrude(arcadeShape, WALL_T);
    // rotate: shape x → world −z, extrude depth → world +x
    arcade.rotateY(Math.PI / 2);

    // moulded arch rings on the nave side of each arcade opening
    const rings = bays.map(({ cx, span, spring }) => {
      const g = archBand(span, spring, 0.26, 0.18, span * 1.05);
      g.translate(cx, 0, 0);
      g.rotateY(Math.PI / 2);
      return g;
    });

    const column = makeColumnGeometry(COL_H);
    const lancetShape = archShape(1.5, 3.2, 1.5, 0);
    const lancetGeo = new THREE.ShapeGeometry(lancetShape, 1);
    // map the glass texture across the arch bounds
    const pos = lancetGeo.attributes.position, uv = lancetGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 0.75) / 1.5, pos.getY(i) / archApex(1.5, 3.2, 1.5));
    const lancetFrame = archBand(1.5, 3.2, 0.22, 0.16, 1.5);

    const apseGlass = new THREE.ShapeGeometry(archShape(apseSpan, apseSpring - sill, apseSpan, 0), 1);
    const ap = apseGlass.attributes.position, au = apseGlass.attributes.uv, apexH = archApex(apseSpan, apseSpring - sill, apseSpan);
    for (let i = 0; i < ap.count; i++) au.setXY(i, (ap.getX(i) + apseSpan / 2) / apseSpan, ap.getY(i) / apexH);

    // carpet runner that climbs the dais steps (a single ribbon following the (z, y) profile)
    const { dais: D } = LAYOUT;
    const tier = (i) => D.z + (D.radius - i * 0.4);
    const prof = [[9.5, 0.012], [tier(0), 0.012], [tier(0), D.step + 0.012], [tier(1), D.step + 0.012], [tier(1), D.step * 2 + 0.012], [tier(2), D.step * 2 + 0.012], [tier(2), D.step * 3 + 0.012], [tier(2) - 0.45, D.step * 3 + 0.012]];
    const carpetGeo = (() => {
      const w = 2.1, pos = [], uvs = [], idx = []; let len = 0;
      prof.forEach(([z, y], i) => {
        if (i) len += Math.hypot(z - prof[i - 1][0], y - prof[i - 1][1]);
        pos.push(-w / 2, y, z, w / 2, y, z); uvs.push(0, len / 1.9, 1, len / 1.9);
        if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    })();

    return { carpetGeo, apseWall, mould, arcade, rings, column, bays, piers, lancetGeo, lancetFrame, apseGlass, apseSpan, apseSpring, sill };
  }, []);

  /* ----------------------------- materials -------------------------------- */
  const mats = useMemo(() => {
    const stone = (t, extra = {}) => new THREE.MeshStandardMaterial({
      map: t.map, bumpMap: t.bumpMap, bumpScale: 2.2, roughnessMap: t.roughnessMap, roughness: 1, metalness: 0.02, envMapIntensity: 0.45, ...extra,
    });
    return {
      wall: stone(tex.wall, { color: '#bdb6cc' }),
      pier: stone(tex.pierLathe, { color: '#d6cfdf' }),
      moulding: stone(tex.pier, { color: '#d9d0e2' }),
      floor: stone(tex.floor, { color: '#9a94ad', metalness: 0.15, envMapIntensity: 0.9, bumpScale: 3 }),
      dais: stone(tex.dais, { color: '#c9c0d6' }),
      daisTop: stone(tex.daisTop, { color: '#c9c0d6', envMapIntensity: 0.7 }),
      carpet: new THREE.MeshStandardMaterial({ map: tex.carpet.map, bumpMap: tex.carpet.bumpMap, bumpScale: 1.2, roughness: 0.95, metalness: 0, color: '#85706f', side: THREE.DoubleSide }),
      banner: new THREE.MeshStandardMaterial({ map: tex.banner, color: '#b58f8f', roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.5 }),
      glassApse: new THREE.MeshBasicMaterial({ map: tex.glassApse, color: new THREE.Color(0.46, 0.42, 0.55), transparent: true, alphaTest: 0.5, toneMapped: true, fog: false }),
      glassLancet: new THREE.MeshBasicMaterial({ map: tex.glassLancet, color: new THREE.Color(0.42, 0.36, 0.46), transparent: true, alphaTest: 0.5 }),
      iron: new THREE.MeshStandardMaterial({ color: '#2a2220', roughness: 0.45, metalness: 0.85, envMapIntensity: 1.2 }),
      goldTrim: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.32, metalness: 1, envMapIntensity: 1.4 }),
    };
  }, [tex]);

  /* ------------- columns: one instanced draw call for the whole colonnade --- */
  const colRef = useRef();
  const colMatrices = useMemo(() => {
    const ms = [];
    for (const side of [-1, 1]) for (const pz of geo.piers) {
      const m = new THREE.Matrix4().makeTranslation(side * (PIER_X - 0.45), 0, -pz);
      ms.push(m);
    }
    return ms;
  }, [geo.piers]);
  useLayoutEffect(() => {
    colMatrices.forEach((m, i) => colRef.current.setMatrixAt(i, m));
    colRef.current.instanceMatrix.needsUpdate = true;
  }, [colMatrices]);

  const shafts = useRef([]);
  const rune = useRef();
  const runeGlow = useRef();
  useFrame((_, dt) => {
    if (rune.current) {
      rune.current.rotation.z += dt * 0.035;
      rune.current.material.opacity = 0.9 * sceneState.portal;
    }
    const h = sceneState.halls;
    shafts.current.forEach((m) => { if (m) m.material.opacity = 0.16 * h * m.material.userData.k * (0.85 + 0.15 * Math.sin(performance.now() * 0.0004 + m.position.x)); });
    mats.glassApse.color.setRGB(0.36 * h, 0.33 * h, 0.44 * h);
    mats.glassLancet.color.setRGB(0.42 * h, 0.36 * h, 0.46 * h);
    if (runeGlow.current) runeGlow.current.material.opacity = 0.4 * sceneState.portal;
  });

  const { dais } = LAYOUT;
  const apseApex = archApex(geo.apseSpan, geo.apseSpring - geo.sill, geo.apseSpan) + geo.sill;

  return (
    <group>
      {/* ---------------- floor ---------------- */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -8]} receiveShadow material={mats.floor}>
        <planeGeometry args={[40, 52]} />
      </mesh>

      {/* carpet runner leading the eye to the dais */}
      <mesh geometry={geo.carpetGeo} material={mats.carpet} receiveShadow />

      {/* ---------------- dais ---------------- */}
      {[0, 1, 2].map((i) => {
        const r = dais.radius - i * 0.4, h = dais.step;
        return (
          <mesh key={i} position={[0, h * i + h / 2, dais.z]} castShadow receiveShadow material={i === 2 ? mats.daisTop : mats.dais}>
            <cylinderGeometry args={[r, r, h, 64]} />
          </mesh>
        );
      })}
      {/* gold inlay rings on the tiers */}
      {[0, 1, 2].map((i) => {
        const r = dais.radius - i * 0.4;
        return (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[0, dais.step * (i + 1) + 0.003, dais.z]} material={mats.goldTrim}>
            <ringGeometry args={[r - 0.07, r - 0.035, 96]} />
          </mesh>
        );
      })}
      {/* summoning circle on the top tier */}
      <mesh ref={rune} rotation-x={-Math.PI / 2} position={[0, dais.top + 0.008, dais.z]}>
        <planeGeometry args={[3.25, 3.25]} />
        <meshBasicMaterial map={tex.runes} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} color={[1, 0.82, 0.5]} />
      </mesh>
      <mesh ref={runeGlow} rotation-x={-Math.PI / 2} position={[0, dais.top + 0.006, dais.z]}>
        <planeGeometry args={[3.9, 3.9]} />
        <meshBasicMaterial map={tex.glow} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} color={[0.5, 0.2, 0.12]} toneMapped={false} />
      </mesh>

      {/* ---------------- apse wall + window ---------------- */}
      <group position={[0, 0, APSE_Z]}>
        <mesh geometry={geo.apseWall} material={mats.wall} castShadow receiveShadow />
        {geo.mould.map((g, i) => (
          <mesh key={i} geometry={g} material={mats.moulding} position={[0, geo.sill, 1.2 + i * 0.0]} castShadow receiveShadow />
        ))}
        {/* sill + base string-course */}
        <mesh position={[0, 1.0, 1.4]} material={mats.moulding} castShadow receiveShadow>
          <boxGeometry args={[20, 0.2, 0.5]} />
        </mesh>
        <mesh position={[0, geo.sill - 0.05, 1.5]} material={mats.moulding} receiveShadow>
          <boxGeometry args={[geo.apseSpan + 1.4, 0.18, 0.5]} />
        </mesh>
        <mesh position={[0, geo.sill, 0.55]} geometry={geo.apseGlass} material={mats.glassApse} />
      </group>

      {/* ---------------- arcade walls, rings, columns ---------------- */}
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          <mesh geometry={geo.arcade} material={mats.wall} position={[PIER_X, 0, 0]} castShadow receiveShadow />
          {geo.rings.map((g, i) => (
            <mesh key={i} geometry={g} material={mats.moulding} position={[PIER_X - 0.18, 0, 0]} castShadow />
          ))}
          {/* outer aisle wall + stained-glass lancets, seen through the arches */}
          <mesh position={[8.4, 6, -4.5]} rotation-y={-Math.PI / 2} material={mats.wall} receiveShadow>
            <planeGeometry args={[26, 12]} />
          </mesh>
          {geo.bays.map(({ cx }, i) => (
            <group key={i} position={[8.3, 1.5, -cx]} rotation-y={-Math.PI / 2} scale={[1, 1.35, 1]}>
              <mesh geometry={geo.lancetFrame} material={mats.moulding} position={[0, 0, -0.1]} />
              <mesh geometry={geo.lancetGeo} material={mats.glassLancet} position={[0, 0, 0.04]} />
            </group>
          ))}
          {/* banners on the nave faces of the piers */}
          {[1, 2].map((k) => (
            <group key={k} position={[PIER_X - 1.05, COL_H - 0.25, -geo.piers[k]]} rotation-y={Math.PI / 2}>
              <mesh position={[0, 0.06, 0]} material={mats.goldTrim}>
                <cylinderGeometry args={[0.035, 0.035, 1.1, 8]} />
              </mesh>
              <mesh position={[0, -1.6, 0.02]} material={mats.banner}>
                <planeGeometry args={[0.95, 2.85]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <instancedMesh ref={colRef} args={[geo.column, mats.pier, colMatrices.length]} castShadow receiveShadow frustumCulled={false} />

      {/* soft light shafts pouring from the apse window (additive cards, very low opacity) */}
      {[[-1.5, 0.12, 0.5], [0.2, -0.05, 0.7], [1.7, -0.2, 0.5]].map(([x, rz, k], i) => (
        <mesh key={i} ref={(m) => { shafts.current[i] = m; }} position={[x, 3.6, APSE_Z + 3.2]} rotation={[0, 0, rz]}>
          <planeGeometry args={[2.0, 7.5]} />
          <meshBasicMaterial map={tex.shaft} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} color={[0.55, 0.42, 0.85]} toneMapped={false} fog={false} userData={{ k }} />
        </mesh>
      ))}

      {/* soft glow behind the portal, lifts it off the wall */}
      <mesh position={[0, 2.6, LAYOUT.portal.z - 1.1]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial map={tex.glow} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} color={[0.5, 0.14, 0.26]} toneMapped={false} />
      </mesh>
    </group>
  );
}

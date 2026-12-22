import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { MODELS, LAYOUT } from '../config';
import { sceneState } from './sceneState';

/**
 * The heroine. The source GLB is a static, un-rigged T-pose model whose only texture lives in the
 * emissive slot (the material has a black base colour), so it ignores scene lighting by default.
 * We keep her painted texture exactly as is, but feed it to a lit material as well so lantern/portal
 * light shapes her, add a fresnel rim for separation from the background, and a reveal multiplier.
 * No skeleton is invented — movement is whole-body breathing and a very slight sway only.
 */
export default function Heroine({ quality }) {
  const { scene } = useGLTF(MODELS.heroine, true, true);
  const group = useRef();
  const uniforms = useRef({
    uReveal: { value: 0 },
    uRim: { value: new THREE.Color('#ff3b63') },
    uRimGold: { value: new THREE.Color('#ffc46b') },
    uRimStrength: { value: 0.9 },
  });

  const { root, scale } = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const scale = LAYOUT.heroine.height / size.y;
    root.traverse((o) => {
      if (!o.isMesh) return;
      const src = o.material;
      const tex = src.emissiveMap || src.map;
      if (tex) { tex.anisotropy = quality.anisotropy; tex.colorSpace = THREE.SRGBColorSpace; }
      const mat = new THREE.MeshStandardMaterial({
        map: tex, emissiveMap: tex, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0.55,
        roughness: 0.78, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25,
      });
      mat.customProgramCacheKey = () => 'heroine-rim-v1';
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uniforms.current);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uReveal; uniform vec3 uRim; uniform vec3 uRimGold; uniform float uRimStrength;')
          .replace('#include <dithering_fragment>', `
            float vd = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
            float rimF = pow(1.0 - vd, 2.6);
            // crimson rim from the portal behind her, with a warm gold kick on the lantern side
            float side = smoothstep(-0.6, 0.8, normal.x);
            vec3 rimCol = mix(uRimGold, uRim, side);
            gl_FragColor.rgb += rimCol * rimF * uRimStrength * 0.55;
            gl_FragColor.rgb *= uReveal;
            #include <dithering_fragment>`);
      };
      o.material = mat;
      o.castShadow = true;
      o.receiveShadow = false;
      o.frustumCulled = false;
    });
    return { root, scale };
  }, [scene, quality.anisotropy]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    uniforms.current.uReveal.value = sceneState.heroine;
    if (group.current && !quality.reducedMotion) {
      group.current.rotation.y = Math.sin(t * 0.35) * 0.028;
      group.current.scale.y = scale * (1 + Math.sin(t * 1.15) * 0.0035);
    }
  });

  return (
    <group position={[0, LAYOUT.dais.top, LAYOUT.heroine.z]}>
      <group ref={group} scale={scale}>
        <primitive object={root} />
      </group>
    </group>
  );
}

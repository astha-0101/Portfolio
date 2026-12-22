import { Component, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { models } from '../data/assetsConfig';
import { owl as cfg } from '../data/siteConfig';

useGLTF.preload(models.owl, true, true);

/* Timeline (seconds): fly in → hover & drop the letter → fly away. */
const T_IN = 3.4, T_HOVER = 1.7, T_OUT = 2.6, DROP_AT = T_IN + 0.55, DROP_LEN = 1.0, T_END = T_IN + T_HOVER + T_OUT;
const easeOut = (u) => 1 - Math.pow(1 - u, 3), easeIn = (u) => u * u * u, easeIO = (u) => u * u * (3 - 2 * u);
const bez = (a, c, b, u, out) => { const k = 1 - u; out.x = k * k * a.x + 2 * k * u * c.x + u * u * b.x; out.y = k * k * a.y + 2 * k * u * c.y + u * u * b.y; return out; };

function Owl({ targetRef, go, onDeliver, onDone }) {
  const { scene, animations } = useGLTF(models.owl, true, true);
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const bird = useRef(), norm = useRef(), held = useRef(), free = useRef(), trail = useRef();
  const st = useRef({ t: 0, delivered: false, done: false, trailT: 0, dropped: false, drop: { x: 0, y: 0, qx: 0, rot: 0 } });
  const dbgT = useMemo(() => { const q = new URLSearchParams(window.location.search).get('owlT'); return q === null ? null : parseFloat(q); }, []);

  const { root, mixer, action, nrm } = useMemo(() => {
    const root = cloneSkinned(scene);
    root.traverse((o) => { if (o.isSkinnedMesh) { o.frustumCulled = false; o.material.roughness = 0.85; o.material.emissive = new THREE.Color('#2a2030'); o.material.emissiveIntensity = 0.12; } });
    const mixer = new THREE.AnimationMixer(root);
    const action = mixer.clipAction(animations[0]); action.play();
    // normalise: centre + wingspan (measured on the posed, skinned mesh at t = 0)
    mixer.setTime(0); root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    root.traverse((o) => { if (o.isSkinnedMesh) { o.computeBoundingBox(); box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
    return { root, mixer, action, nrm: { c: box.getCenter(new THREE.Vector3()), s: box.getSize(new THREE.Vector3()) } };
  }, [scene, animations]);

  const letterGeo = useMemo(() => ({
    paper: new THREE.MeshStandardMaterial({ color: '#f2e6c8', roughness: 0.8, emissive: '#7a6a44', emissiveIntensity: 0.6 }),
    seal: new THREE.MeshStandardMaterial({ color: '#b01f3d', roughness: 0.4, emissive: '#5a0a1a', emissiveIntensity: 0.5 }),
  }), []);

  const dot = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
  }, []);
  const trailGeo = useMemo(() => {
    const N = 48, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(1e5), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return { g, N, life: new Float32Array(N), vel: new Float32Array(N * 2), i: 0 };
  }, []);

  useEffect(() => () => { trailGeo.g.dispose(); Object.values(letterGeo).forEach((m) => m.dispose()); }, [trailGeo, letterGeo]);

  const tmp = useMemo(() => ({ S: { x: 0, y: 0 }, C: { x: 0, y: 0 }, H: { x: 0, y: 0 }, P: { x: 0, y: 0 }, E: { x: 0, y: 0 }, L: { x: 0, y: 0 }, v3: new THREE.Vector3(), q: new THREE.Quaternion(), s3: new THREE.Vector3() }), []);

  useFrame((_, dtRaw) => {
    const s = st.current; if (s.done) return;
    const dt = Math.min(dtRaw, 0.05);
    if (dbgT !== null) s.t = dbgT; else if (go) s.t += dt; else { if (bird.current) bird.current.visible = false; return; }
    const t = s.t, vw = size.width, vh = size.height;
    // 1 world unit = 1 CSS pixel on the z = 0 plane
    camera.position.set(0, 0, (vh / 2) / Math.tan((camera.fov * Math.PI) / 360)); camera.lookAt(0, 0, 0);
    const span = Math.max(150, Math.min(vw * (cfg.wingspan || 0.2), 420));
    const k = span / nrm.s.x;                                   // model units → px
    const toW = (p, z = 0) => [p.x - vw / 2, vh / 2 - p.y, z];
    const r = targetRef.current?.getBoundingClientRect();
    const ex = r ? r.left + r.width / 2 : vw / 2, ey = r ? r.top : vh * 0.5;
    const { S, C, H, P, E, L } = tmp;
    H.x = ex + span * 0.05; H.y = Math.min(Math.max(ey - span * 0.14, 120 + span * 0.2), vh - span);
    L.x = ex; L.y = r ? r.top + r.height * 0.42 : vh * 0.6;
    S.x = vw + span * 0.8; S.y = Math.max(60, H.y - vh * 0.28);
    C.x = H.x + vw * 0.22; C.y = H.y - vh * 0.22;
    E.x = -span * 1.1; E.y = Math.max(40, H.y - vh * 0.42);
    let yaw, roll = 0, pitch = 0, z = 0, flap = 1;
    if (t < T_IN) {
      const u = easeOut(t / T_IN); bez(S, C, H, u, P);
      const w = u; yaw = THREE.MathUtils.lerp(-Math.PI / 2 + 0.75, -0.3, easeIO(Math.min(1, w * 1.15)));
      roll = (1 - u) * 0.28; pitch = (1 - u) * 0.12; z = -260 * (1 - u) * (1 - u); flap = THREE.MathUtils.lerp(1.0, 0.7, u);
    } else if (t < T_IN + T_HOVER) {
      const h = t - T_IN; P.x = H.x + Math.sin(h * 1.7) * 5; P.y = H.y + Math.sin(h * 2.3) * 7; yaw = -0.3 + Math.sin(h * 0.9) * 0.05; flap = 0.65;
    } else {
      const u = easeIn(Math.min(1, (t - T_IN - T_HOVER) / T_OUT));
      const C2 = { x: H.x - vw * 0.18, y: H.y - vh * 0.32 }; bez(H, C2, E, u, P);
      yaw = THREE.MathUtils.lerp(-0.3, -Math.PI / 2 - 0.35, easeIO(Math.min(1, u * 2.2))); roll = -u * 0.25; pitch = -u * 0.2; z = -120 * u; flap = THREE.MathUtils.lerp(0.8, 1.15, u);
    }
    const b = bird.current; b.visible = true;
    b.position.set(...toW(P, z)); b.rotation.set(pitch, yaw, roll, 'YXZ'); b.scale.setScalar(k);
    norm.current.position.set(-nrm.c.x, -nrm.c.y, -nrm.c.z);
    action.timeScale = flap; mixer.update(dt);

    // letter: carried in the talons, then dropped into the envelope
    const hd = held.current, fr = free.current;
    if (cfg.showLetter !== false) {
      if (t < DROP_AT) { hd.visible = true; fr.visible = false; }
      else {
        if (!s.dropped) { s.dropped = true; hd.updateWorldMatrix(true, false); hd.matrixWorld.decompose(tmp.v3, tmp.q, tmp.s3); s.drop.x = tmp.v3.x; s.drop.y = tmp.v3.y; s.drop.z = tmp.v3.z; fr.scale.copy(tmp.s3); fr.quaternion.copy(tmp.q); hd.visible = false; fr.visible = true; }
        const u = Math.min(1, (t - DROP_AT) / DROP_LEN), e = easeIO(u);
        const lx = L.x - vw / 2, ly = vh / 2 - L.y;
        fr.position.set(THREE.MathUtils.lerp(s.drop.x, lx, e) + Math.sin(u * 9) * 10 * (1 - u), THREE.MathUtils.lerp(s.drop.y, ly, e * e * 0.6 + e * 0.4), THREE.MathUtils.lerp(s.drop.z, 5, e));
        fr.rotation.set(-1.25 + 0.9 * e, 0.4 * Math.sin(u * 7), Math.sin(u * 6) * 0.35 * (1 - u));
        fr.scale.setScalar(THREE.MathUtils.lerp(k, k * 0.55, e));
        if (u >= 1) { fr.visible = false; if (!s.delivered) { s.delivered = true; onDeliver?.(); } }
      }
    } else if (t >= DROP_AT + DROP_LEN && !s.delivered) { s.delivered = true; onDeliver?.(); }

    // sparkle trail
    if (cfg.sparkles !== false && trail.current) {
      s.trailT += dt;
      const T = trailGeo; const pos = T.g.attributes.position.array, col = T.g.attributes.color.array;
      while (s.trailT > 0.035 && t < T_END) { s.trailT -= 0.035; const j = T.i++ % T.N; pos[j * 3] = b.position.x + (Math.random() - 0.5) * span * 0.35; pos[j * 3 + 1] = b.position.y - span * 0.05 + (Math.random() - 0.5) * span * 0.2; pos[j * 3 + 2] = b.position.z; T.life[j] = 1; T.vel[j * 2] = (Math.random() - 0.5) * 8; T.vel[j * 2 + 1] = -10 - Math.random() * 14; }
      for (let j = 0; j < T.N; j++) { T.life[j] = Math.max(0, T.life[j] - dt * 0.9); pos[j * 3] += T.vel[j * 2] * dt; pos[j * 3 + 1] += T.vel[j * 2 + 1] * dt; if (T.life[j] < 0.12) { pos[j * 3 + 1] = 1e5; T.life[j] = 0; } const l = T.life[j] * T.life[j]; col[j * 3] = 1 * l; col[j * 3 + 1] = 0.78 * l; col[j * 3 + 2] = 0.42 * l; }
      T.g.attributes.position.needsUpdate = true; T.g.attributes.color.needsUpdate = true;
    }
    if (t >= T_END && !s.done) { s.done = true; if (!s.delivered) { s.delivered = true; onDeliver?.(); } onDone?.(); }
  });

  return (
    <>
      <hemisphereLight args={['#cdbbff', '#3a1f2a', 1.5]} />
      <directionalLight position={[-300, 400, 500]} intensity={2.4} color="#ffd9a0" />
      <pointLight position={[300, -100, 300]} intensity={9e4} distance={1500} decay={2} color="#ff4d78" />
      <group ref={bird} visible={false}>
        <group ref={norm}>
          <primitive object={root} />
          {/* the letter hangs from the talons (model units, below the belly) */}
          <group ref={held} position={[nrm.c.x, nrm.c.y - nrm.s.y * 0.16, nrm.c.z + nrm.s.z * 0.02]} rotation={[-1.25, 0.35, 0.08]}>
            <mesh material={letterGeo.paper}><boxGeometry args={[0.5, 0.02, 0.36]} /></mesh>
            <mesh material={letterGeo.seal} position={[0, 0.02, 0]}><cylinderGeometry args={[0.055, 0.055, 0.02, 14]} /></mesh>
          </group>
        </group>
      </group>
      <group ref={free} visible={false}>
        <mesh material={letterGeo.paper}><boxGeometry args={[0.5, 0.02, 0.36]} /></mesh>
        <mesh material={letterGeo.seal} position={[0, 0.02, 0]}><cylinderGeometry args={[0.055, 0.055, 0.02, 14]} /></mesh>
      </group>
      <points ref={trail} geometry={trailGeo.g} frustumCulled={false}>
        <pointsMaterial map={dot} size={9} sizeAttenuation={false} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.warn('[owl] failed, falling back to the plain envelope:', e); this.props.onFail?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Full-viewport, click-through overlay canvas that exists only while the owl is on its way. */
export default function OwlFlight({ targetRef, go, onDeliver, onDone, onFail }) {
  return (
    <div className="owl-overlay" aria-hidden="true">
      <Boundary onFail={onFail}>
        <Canvas dpr={[1, 1.5]} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} camera={{ fov: 30, near: 10, far: 5000 }} style={{ pointerEvents: 'none' }} frameloop="always">
          <Owl targetRef={targetRef} go={go} onDeliver={onDeliver} onDone={onDone} />
        </Canvas>
      </Boundary>
    </div>
  );
}

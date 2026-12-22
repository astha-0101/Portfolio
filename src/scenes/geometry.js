import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Points of a pointed (gothic) arch, left foot → right foot. R ≥ span/2 (R = span ⇒ equilateral). */
export function archPoints(span, springY, R = span, steps = 18) {
  const hw = span / 2;
  const pts = [new THREE.Vector2(-hw, 0), new THREE.Vector2(-hw, springY)];
  const thA = Math.acos((hw - R) / R);              // angle at the apex measured from the left centre
  const cL = new THREE.Vector2(-hw + R, springY);
  for (let i = 1; i <= steps; i++) {
    const a = Math.PI - ((Math.PI - thA) * i) / steps;
    pts.push(new THREE.Vector2(cL.x + Math.cos(a) * R, cL.y + Math.sin(a) * R));
  }
  const cR = new THREE.Vector2(hw - R, springY);
  for (let i = 1; i <= steps; i++) {
    const a = (Math.PI - thA) - ((Math.PI - thA) * i) / steps;
    pts.push(new THREE.Vector2(cR.x + Math.cos(a) * R, cR.y + Math.sin(a) * R));
  }
  pts.push(new THREE.Vector2(hw, 0));
  return pts;
}

export const archApex = (span, springY, R = span) => springY + Math.sqrt(R * R - (R - span / 2) ** 2);

/** Closed arch-shaped region (feet at y0). */
export function archShape(span, springY, R, y0 = 0, cx = 0) {
  const s = new THREE.Shape();
  archPoints(span, springY - 0, R).forEach((p, i) => (i ? s.lineTo(p.x + cx, p.y + y0) : s.moveTo(p.x + cx, p.y + y0)));
  s.closePath();
  return s;
}

export function archPath(span, springY, R, y0 = 0, cx = 0) {
  const p = new THREE.Path();
  archPoints(span, springY, R).forEach((pt, i) => (i ? p.lineTo(pt.x + cx, pt.y + y0) : p.moveTo(pt.x + cx, pt.y + y0)));
  p.closePath();
  return p;
}

/** Arch band (outer arch minus inner arch) — used for mouldings / frames. */
export function archBand(span, springY, thickness, depth, R) {
  const outer = archShape(span + thickness * 2, springY, R ? R + thickness : undefined, 0);
  outer.holes.push(archPath(span, springY, R ?? span, 0));
  return new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false, curveSegments: 1 });
}

/**
 * A clustered gothic pier: central shaft + four colonnettes, moulded base and foliate-ish capital.
 * Returned as ONE merged geometry so a whole colonnade can be a single instanced draw call.
 */
export function makeColumnGeometry(height = 5.2) {
  const parts = [];
  const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

  const baseH = 0.55, capH = 0.7;
  // central shaft + base + capital in one lathe profile
  const prof = [
    [0.0, 0], [0.62, 0], [0.62, 0.12], [0.55, 0.16], [0.5, 0.3], [0.56, 0.36], [0.46, 0.42], [0.44, baseH],
    [0.4, baseH + 0.05], [0.4, height - capH - 0.1],
    [0.46, height - capH], [0.42, height - capH + 0.08], [0.52, height - capH + 0.22], [0.66, height - capH + 0.42],
    [0.74, height - 0.1], [0.78, height - 0.06], [0.78, height], [0.0, height],
  ];
  parts.push(lathe(prof, 28));
  // shaft rings
  for (const y of [height * 0.32, height * 0.64]) {
    const ring = new THREE.TorusGeometry(0.42, 0.05, 8, 28); ring.rotateX(Math.PI / 2); ring.translate(0, y, 0); parts.push(ring);
  }
  // four slender colonnettes
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, r = 0.46;
    const cyl = new THREE.CylinderGeometry(0.1, 0.1, height - baseH - capH * 0.7, 10, 1, true);
    cyl.translate(Math.cos(a) * r, baseH + (height - baseH - capH * 0.7) / 2, Math.sin(a) * r);
    parts.push(cyl);
  }
  // square abacus block on top
  const abacus = new THREE.BoxGeometry(1.7, 0.14, 1.7); abacus.translate(0, height + 0.07, 0); parts.push(abacus);
  // simple leaf-like capital studs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const leaf = new THREE.ConeGeometry(0.1, 0.34, 5); leaf.rotateX(Math.PI); leaf.translate(Math.cos(a) * 0.58, height - 0.32, Math.sin(a) * 0.58);
    parts.push(leaf);
  }
  const prepared = parts.map((g) => { const ng = g.index ? g : g; ng.deleteAttribute('uv2'); return ng; });
  return mergeGeometries(prepared, false);
}

/** Extrude helper that returns geometry with world-unit UVs (good for tiling masonry). */
export const extrude = (shape, depth, opts = {}) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1, ...opts });

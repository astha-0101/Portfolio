import * as THREE from 'three';

/** Procedural wooden stool with a crimson leather cushion and brass fittings (pure three.js, no React). */
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {                               // grain: long, slightly wavy strokes
    const y = Math.random() * 256, a = 0.05 + Math.random() * 0.16, dark = Math.random() > 0.45;
    g.strokeStyle = dark ? `rgba(28,14,8,${a})` : `rgba(150,100,60,${a * 0.8})`;
    g.lineWidth = 0.6 + Math.random() * 1.8; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x * 0.04 + i) * 2.5 + (Math.random() - 0.5) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

export function buildStool({ seatY = 0.45, radius = 0.22 } = {}) {
  const g = new THREE.Group(); g.name = 'Stool';
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.62, metalness: 0.02 });
  const leather = new THREE.MeshStandardMaterial({ color: '#7a1428', roughness: 0.55, metalness: 0.05 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d49a45', roughness: 0.32, metalness: 1 });
  const mk = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };

  const cushionH = 0.05, boardH = 0.04;
  // cushion (rounded top via a squashed sphere cap on a cylinder) sits on a turned wooden seat board
  mk(new THREE.CylinderGeometry(radius * 0.97, radius * 1.0, cushionH, 40), leather, 0, seatY - cushionH / 2);
  const dome = mk(new THREE.SphereGeometry(radius * 0.97, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2), leather, 0, seatY - 0.004); dome.scale.y = 0.1;
  mk(new THREE.TorusGeometry(radius * 0.99, 0.006, 8, 48), brass, 0, seatY - cushionH).rotation.x = Math.PI / 2;   // brass piping
  mk(new THREE.CylinderGeometry(radius * 1.04, radius * 0.96, boardH, 40), wood, 0, seatY - cushionH - boardH / 2);
  // four splayed legs + a ring stretcher
  const top = seatY - cushionH - boardH, legH = top;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, splay = 0.07;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, legH * 1.01, 12), wood);
    leg.position.set(Math.cos(a) * (radius * 0.62 + splay * 0.5), legH / 2, Math.sin(a) * (radius * 0.62 + splay * 0.5));
    leg.rotation.set(Math.sin(a) * splay / legH * 1.0, 0, -Math.cos(a) * splay / legH * 1.0);
    leg.castShadow = leg.receiveShadow = true; g.add(leg);
    const cap = mk(new THREE.CylinderGeometry(0.0165, 0.0165, 0.012, 12), brass, Math.cos(a) * (radius * 0.62 + splay), 0.006, Math.sin(a) * (radius * 0.62 + splay));
  }
  const ring = mk(new THREE.TorusGeometry(radius * 0.62 + 0.032, 0.011, 8, 40), wood, 0, legH * 0.38); ring.rotation.x = Math.PI / 2;
  return g;
}

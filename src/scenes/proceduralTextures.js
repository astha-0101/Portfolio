import * as THREE from 'three';

/* -------------------------------------------------------------------------- */
/*  Small deterministic noise toolkit (tileable) — everything is generated on  */
/*  the CPU once at start-up into canvases, so no texture downloads are needed. */
/* -------------------------------------------------------------------------- */

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNoise(seed) {
  const rnd = mulberry32(seed);
  const N = 64;
  const g = new Float32Array(N * N);
  for (let i = 0; i < g.length; i++) g[i] = rnd();
  const sm = (t) => t * t * (3 - 2 * t);
  // period p (cells) keeps the result tileable across the texture
  return (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = sm(x - xi), yf = sm(y - yi);
    const x0 = ((xi % p) + p) % p, x1 = (x0 + 1) % p;
    const y0 = ((yi % p) + p) % p, y1 = (y0 + 1) % p;
    const a = g[(y0 % N) * N + (x0 % N)], b = g[(y0 % N) * N + (x1 % N)];
    const c = g[(y1 % N) * N + (x0 % N)], d = g[(y1 % N) * N + (x1 % N)];
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

const fbm = (n, u, v, base, oct) => {
  let s = 0, amp = 0.5, f = base, norm = 0;
  for (let i = 0; i < oct; i++) {
    s += n(u * f, v * f, f) * amp; norm += amp; amp *= 0.5; f *= 2;
  }
  return s / norm;
};

const hash2 = (a, b, seed = 0) => {
  let h = (a * 374761393 + b * 668265263 + seed * 144665) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function toTexture(c, { srgb = true, repeat = [1, 1], aniso = 4, wrap = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (wrap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/* -------------------------------------------------------------------------- */
/*  Masonry: ashlar blocks with mortar, chips, stains, veins. Returns maps.     */
/* -------------------------------------------------------------------------- */
export function makeMasonry({
  size = 512, rows = 5, cols = 3, offset = true, seed = 7,
  base = [64, 58, 74], tint = 0.22, mortar = [18, 15, 24], mortarPx = 3,
  warm = 0.0, grime = 0.5,
} = {}) {
  const n = makeNoise(seed);
  const cMap = canvas(size, size), cBump = canvas(size, size), cRough = canvas(size, size);
  const ix = cMap.getContext('2d').createImageData(size, size);
  const ib = cBump.getContext('2d').createImageData(size, size);
  const ir = cRough.getContext('2d').createImageData(size, size);
  const bw = size / cols, bh = size / rows;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const r = Math.floor(y / bh);
    const ly = (y % bh);
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const shift = offset && r % 2 ? bw * 0.5 : 0;
      const xs = (x + shift) % size;
      const c = Math.floor(xs / bw);
      const lx = xs % bw;
      const d = Math.min(lx, bw - lx, ly, bh - ly);
      const edge = smooth(mortarPx * 0.5, mortarPx + 6, d);       // 0 mortar → 1 block face
      const inMortar = d < mortarPx ? 1 : 0;
      const blockTint = (hash2(c, r, seed) - 0.5) * 2 * tint;
      const grain = fbm(n, u, v, 6, 4);
      const fine = fbm(n, u, v, 48, 2);
      const stain = fbm(n, u + 0.31, v + 0.17, 3, 3);
      const pits = fine > 0.66 ? (fine - 0.66) * 3 : 0;
      // slow vertical streaking, like water running down old stone
      const streak = fbm(n, u * 0.4, v * 0.04, 16, 2);
      let k = 0.78 + blockTint + (grain - 0.5) * 0.55 - pits * 0.5 - (1 - stain) * grime * 0.25 - (streak - 0.5) * grime * 0.3;
      k *= 0.55 + 0.45 * edge;             // ambient-occlusion darkening near joints
      let R = base[0] * k, G = base[1] * k, B = base[2] * k;
      R += warm * 22 * (grain - 0.4); G += warm * 12 * (grain - 0.4);
      if (inMortar) { R = mortar[0] * (0.7 + grain * 0.6); G = mortar[1] * (0.7 + grain * 0.6); B = mortar[2] * (0.7 + grain * 0.6); }
      const i = (y * size + x) * 4;
      ix.data[i] = R; ix.data[i + 1] = G; ix.data[i + 2] = B; ix.data[i + 3] = 255;
      const h = (edge * 0.7 + (grain - 0.5) * 0.35 + blockTint * 0.4 - pits * 0.5) * 255 + 40;
      ib.data[i] = ib.data[i + 1] = ib.data[i + 2] = clamp01(h / 255) * 255; ib.data[i + 3] = 255;
      const rough = clamp01(0.72 + (1 - edge) * 0.25 + (fine - 0.5) * 0.25) * 255;
      ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = rough; ir.data[i + 3] = 255;
    }
  }
  cMap.getContext('2d').putImageData(ix, 0, 0);
  cBump.getContext('2d').putImageData(ib, 0, 0);
  cRough.getContext('2d').putImageData(ir, 0, 0);
  return { map: cMap, bump: cBump, rough: cRough };
}

/** Build a set of three.js textures from masonry canvases with a given repeat. */
export function masonryTextures(canvases, repeat) {
  return {
    map: toTexture(canvases.map, { repeat }),
    bumpMap: toTexture(canvases.bump, { srgb: false, repeat }),
    roughnessMap: toTexture(canvases.rough, { srgb: false, repeat }),
  };
}

/* -------------------------------------------------------------------------- */
/*  Carpet runner — crimson wool with gold borders and diamond medallions.      */
/* -------------------------------------------------------------------------- */
export function makeCarpet() {
  const W = 512, H = 1024;
  const c = canvas(W, H), g = c.getContext('2d');
  const n = makeNoise(21);
  // base wool
  g.fillStyle = '#6e1226'; g.fillRect(0, 0, W, H);
  // field pattern: repeating diamonds
  g.save();
  for (let row = 0; row < 4; row++) {
    const cy = row * 256 + 128;
    g.fillStyle = '#85182f';
    g.beginPath(); g.moveTo(W / 2, cy - 96); g.lineTo(W / 2 + 96, cy); g.lineTo(W / 2, cy + 96); g.lineTo(W / 2 - 96, cy); g.closePath(); g.fill();
    g.strokeStyle = '#c28a3b'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(212,154,69,0.65)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(W / 2, cy - 66); g.lineTo(W / 2 + 66, cy); g.lineTo(W / 2, cy + 66); g.lineTo(W / 2 - 66, cy); g.closePath(); g.stroke();
    // small star in the centre
    g.fillStyle = '#d49a45';
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 9 : 22; g.lineTo(W / 2 + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.fill();
    // little lozenges between medallions
    g.fillStyle = '#4e0c1b';
    g.beginPath(); g.moveTo(W / 2, cy + 168); g.lineTo(W / 2 + 18, cy + 188); g.lineTo(W / 2, cy + 208); g.lineTo(W / 2 - 18, cy + 188); g.closePath(); g.fill();
  }
  g.restore();
  // borders
  const border = (x0, w, col) => { g.fillStyle = col; g.fillRect(x0, 0, w, H); };
  border(0, 56, '#3d0a17'); border(W - 56, 56, '#3d0a17');
  border(56, 10, '#c28a3b'); border(W - 66, 10, '#c28a3b');
  border(72, 4, '#d49a45'); border(W - 76, 4, '#d49a45');
  // border scroll motif
  g.strokeStyle = 'rgba(212,154,69,0.8)'; g.lineWidth = 3;
  for (let y = 0; y < H; y += 32) {
    for (const x of [28, W - 28]) { g.beginPath(); g.arc(x, y + 16, 11, 0, Math.PI * 2); g.stroke(); }
  }
  // wool fibre + wear
  const img = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const fibre = (n(x * 0.9, y * 0.12, 64) - 0.5) * 38 + (n(x * 0.2, y * 0.2, 64) - 0.5) * 26;
    const wear = (n(x / 90, y / 90, 8) - 0.5) * 30;
    img.data[i] += fibre + wear; img.data[i + 1] += (fibre + wear) * 0.7; img.data[i + 2] += (fibre + wear) * 0.7;
  }
  g.putImageData(img, 0, 0);
  const bump = canvas(W, H), bg = bump.getContext('2d');
  const bi = bg.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const v = 128 + (n(x * 1.4, y * 1.4, 64) - 0.5) * 120 + ((x + y) % 4 < 2 ? 10 : -10);
    bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = v; bi.data[i + 3] = 255;
  }
  bg.putImageData(bi, 0, 0);
  return { map: c, bump };
}

/* -------------------------------------------------------------------------- */
/*  Banner — velvet with gold trim and an academy sigil.                        */
/* -------------------------------------------------------------------------- */
export function makeBanner() {
  const W = 256, H = 768;
  const c = canvas(W, H), g = c.getContext('2d');
  const n = makeNoise(5);
  g.clearRect(0, 0, W, H);
  const fringe = 70;
  g.beginPath();
  g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H - fringe); g.lineTo(W / 2, H); g.lineTo(0, H - fringe); g.closePath();
  g.clip();
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#5c0f21'); grd.addColorStop(0.5, '#7d1830'); grd.addColorStop(1, '#4a0b1a');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  // velvet
  const img = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; const v = (n(x * 0.5, y * 0.08, 64) - 0.5) * 28;
    img.data[i] += v; img.data[i + 1] += v * 0.4; img.data[i + 2] += v * 0.5;
  }
  g.putImageData(img, 0, 0);
  g.strokeStyle = '#c28a3b'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28 - fringe + 20);
  g.strokeStyle = 'rgba(212,154,69,.55)'; g.lineWidth = 2; g.strokeRect(26, 26, W - 52, H - 52 - fringe + 20);
  // sigil: crescent + spark + ring
  const cx = W / 2, cy = 270;
  g.strokeStyle = '#d49a45'; g.fillStyle = '#d49a45'; g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, 74, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 62, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(cx, cy, 42, Math.PI * 0.2, Math.PI * 1.8); g.arc(cx + 14, cy, 36, Math.PI * 1.75, Math.PI * 0.25, true); g.fill();
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 4 : 13; g.lineTo(cx + 4 + Math.cos(a) * r, cy - 6 + Math.sin(a) * r); }
  g.closePath(); g.fill();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80); g.lineTo(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94); g.stroke(); }
  // lower ornament
  g.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const y = 470 + k * 52;
    g.beginPath(); g.moveTo(cx, y - 18); g.lineTo(cx + 26, y); g.lineTo(cx, y + 18); g.lineTo(cx - 26, y); g.closePath(); g.stroke();
  }
  return c;
}

/* -------------------------------------------------------------------------- */
/*  Stained glass — lead-lined panes in crimson / violet / amber / midnight.    */
/* -------------------------------------------------------------------------- */
export function makeStainedGlass({ w = 512, h = 1024, kind = 'lancet', seed = 3, glow = 1 } = {}) {
  const c = canvas(w, h), g = c.getContext('2d');
  const rnd = mulberry32(seed);
  const colours = [
    [112, 18, 38], [142, 28, 52], [64, 34, 128], [40, 26, 92], [190, 126, 44], [214, 156, 70], [18, 30, 78], [78, 22, 70],
  ];
  // arch clip
  const springY = kind === 'apse' ? h * 0.36 : h * 0.3;
  g.save();
  g.beginPath();
  g.moveTo(0, h); g.lineTo(0, springY);
  g.quadraticCurveTo(0, springY * 0.45, w / 2, 0);
  g.quadraticCurveTo(w, springY * 0.45, w, springY);
  g.lineTo(w, h); g.closePath(); g.clip();

  // pane lattice: diamond grid
  const cell = kind === 'apse' ? 46 : 36;
  const cols = Math.ceil(w / cell) + 2, rows = Math.ceil(h / cell) + 2;
  for (let r = -1; r < rows; r++) for (let q = -1; q < cols; q++) {
    const cx = q * cell + (r % 2 ? cell / 2 : 0), cy = r * cell * 0.9;
    const t = cy / h;
    // colour band by height so the window reads as a composition, not noise
    let pick;
    const rr = rnd();
    if (t < 0.28) pick = rr < 0.55 ? 2 : rr < 0.8 ? 3 : 4;
    else if (t < 0.6) pick = rr < 0.5 ? 0 : rr < 0.75 ? 1 : rr < 0.9 ? 4 : 2;
    else pick = rr < 0.4 ? 3 : rr < 0.7 ? 6 : rr < 0.85 ? 0 : 7;
    const [R, G, B] = colours[pick];
    const lg = g.createRadialGradient(cx, cy, 2, cx, cy, cell * 0.7);
    lg.addColorStop(0, `rgb(${Math.min(255, R * 1.25)},${Math.min(255, G * 1.25)},${Math.min(255, B * 1.25)})`);
    lg.addColorStop(1, `rgb(${R * 0.55},${G * 0.55},${B * 0.55})`);
    g.fillStyle = lg;
    g.beginPath(); g.moveTo(cx, cy - cell * 0.5); g.lineTo(cx + cell * 0.5, cy); g.lineTo(cx, cy + cell * 0.45); g.lineTo(cx - cell * 0.5, cy); g.closePath(); g.fill();
    g.strokeStyle = '#08060c'; g.lineWidth = 6; g.stroke();
  }

  if (kind === 'apse') {
    // rose window: concentric ring with petals
    const rx = w / 2, ry = h * 0.24, R0 = w * 0.3;
    g.fillStyle = '#0b0910'; g.beginPath(); g.arc(rx, ry, R0 + 8, 0, Math.PI * 2); g.fill();
    const petals = 12;
    for (let i = 0; i < petals; i++) {
      const a0 = (i / petals) * Math.PI * 2, a1 = ((i + 1) / petals) * Math.PI * 2;
      const [R, G, B] = colours[(i % 2) ? 0 : 5];
      const gr = g.createRadialGradient(rx, ry, 4, rx, ry, R0);
      gr.addColorStop(0, `rgb(${Math.min(255, R * 1.7)},${Math.min(255, G * 1.7)},${Math.min(255, B * 1.7)})`);
      gr.addColorStop(1, `rgb(${R * 0.8},${G * 0.8},${B * 0.8})`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(rx, ry); g.arc(rx, ry, R0, a0, a1); g.closePath(); g.fill();
      g.strokeStyle = '#0b0910'; g.lineWidth = 5; g.stroke();
    }
    g.fillStyle = '#ffe3a3'; g.beginPath(); g.arc(rx, ry, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#0b0910'; g.lineWidth = 5; g.beginPath(); g.arc(rx, ry, R0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(rx, ry, R0 * 0.45, 0, Math.PI * 2); g.stroke();
  }

  // mullions (vertical lead bars)
  g.fillStyle = '#07060b';
  const bars = kind === 'apse' ? 3 : 1;
  for (let i = 1; i <= bars; i++) g.fillRect((w / (bars + 1)) * i - 5, kind === 'apse' ? h * 0.44 : 0, 10, h);
  g.fillRect(0, h * (kind === 'apse' ? 0.7 : 0.62) - 5, w, 10);
  g.restore();
  // lead outline around the arch
  g.strokeStyle = '#0b0910'; g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, h); g.lineTo(0, springY);
  g.quadraticCurveTo(0, springY * 0.45, w / 2, 0);
  g.quadraticCurveTo(w, springY * 0.45, w, springY);
  g.lineTo(w, h); g.stroke();

  // inner glow so it reads as luminous glass, then fade the bottom into the stone
  const gl = g.createRadialGradient(w / 2, h * 0.34, 10, w / 2, h * 0.34, h * 0.7);
  gl.addColorStop(0, `rgba(255,236,190,${0.35 * glow})`); gl.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = gl; g.fillRect(0, 0, w, h);
  return c;
}

/* -------------------------------------------------------------------------- */
/*  Summoning circle — concentric rings, ticks, runes, inscribed polygon.       */
/* -------------------------------------------------------------------------- */
export function makeRuneCircle(size = 1024) {
  const c = canvas(size, size), g = c.getContext('2d');
  const rnd = mulberry32(11);
  const cx = size / 2, cy = size / 2;
  g.clearRect(0, 0, size, size);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const ring = (r, w, a = 1) => { g.strokeStyle = `rgba(243,199,119,${a})`; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); };
  ring(size * 0.485, 5); ring(size * 0.47, 2, 0.8);
  ring(size * 0.385, 3, 0.9); ring(size * 0.37, 1.5, 0.7);
  ring(size * 0.2, 2.5, 0.8);
  // tick marks
  g.strokeStyle = 'rgba(243,199,119,.85)';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, r0 = size * 0.47, r1 = size * (i % 5 ? 0.46 : 0.452);
    g.lineWidth = i % 5 ? 1.2 : 2.4;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke();
  }
  // runes between the two outer rings (stroke-based glyphs — no font dependency)
  const runeCount = 36;
  for (let i = 0; i < runeCount; i++) {
    const a = (i / runeCount) * Math.PI * 2;
    const rm = size * 0.427;
    g.save(); g.translate(cx + Math.cos(a) * rm, cy + Math.sin(a) * rm); g.rotate(a + Math.PI / 2);
    g.strokeStyle = 'rgba(243,199,119,.9)'; g.lineWidth = 2.6;
    const s = size * 0.017;
    g.beginPath();
    const strokes = 2 + Math.floor(rnd() * 3);
    g.moveTo(0, -s * 1.4); g.lineTo(0, s * 1.4);
    for (let k = 0; k < strokes; k++) {
      const y0 = (rnd() - 0.5) * s * 2.2, dir = rnd() > 0.5 ? 1 : -1;
      g.moveTo(0, y0); g.lineTo(dir * s * (0.6 + rnd() * 0.7), y0 + (rnd() - 0.4) * s);
    }
    g.stroke(); g.restore();
  }
  // inscribed heptagram
  const pts = 7, R = size * 0.37;
  g.strokeStyle = 'rgba(243,199,119,.75)'; g.lineWidth = 2.2;
  g.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = ((i * 3) / pts) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.stroke();
  // inner star
  g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? size * 0.07 : size * 0.18; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.stroke();
  return c;
}

/* -------------------------------------------------------------------------- */
/*  Soft sprites                                                                */
/* -------------------------------------------------------------------------- */
export function makeGlow(size = 256, stops = [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]) {
  const c = canvas(size, size), g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return c;
}

export function makeShaft(w = 128, h = 512) {
  const c = canvas(w, h), g = c.getContext('2d');
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x / (w - 1)) * 2 - 1, v = y / (h - 1);
    const a = Math.pow(1 - Math.abs(u), 2.2) * Math.pow(1 - v, 1.3);
    const i = (y * w + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function makeFloorStain(size = 512) {
  return makeGlow(size, [[0, 'rgba(0,0,0,.85)'], [0.5, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
}

export { toTexture };

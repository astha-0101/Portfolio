/**
 * Offline GLB optimiser (no Blender needed).
 *
 *   npm run optimize                -> optimise every model that exists
 *   npm run optimize -- portal      -> only the portal
 *
 * What it does (all lossless to the *design*, lossy only in byte-size):
 *   - dedup / prune unused data, weld identical vertices
 *   - optional mesh simplification (only when the triangle budget is exceeded)
 *   - textures: resized to a sane maximum and re-encoded as WebP
 *   - geometry: quantised + meshopt-compressed (decoded in the browser by drei's useGLTF)
 *
 * It never touches the originals. Sources live in models-src/ (the portal is read
 * from public/models/magic-portal.glb if it is not in models-src/).
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup, prune, weld, simplify, textureCompress, meshopt, getBounds,
} from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const MODELS = {
  heroine: {
    src: ['models-src/scarlet-heroine.glb'],
    out: 'public/models/heroine.glb',
    maxTex: 2048, quality: 92, triBudget: 80_000,
  },
  lantern: {
    src: ['models-src/candle-lantern.glb'],
    out: 'public/models/candle-lantern.glb',
    maxTex: 1024, quality: 90, triBudget: 20_000, compress: false, // kept as plain floats so it can be merged at runtime
  },
  book: {
    src: ['models-src/spell-book.glb'],
    out: 'public/models/spell-book.glb',
    maxTex: 2048, quality: 90, triBudget: 60_000,
  },
  portal: {
    src: ['models-src/magic-portal.glb', 'public/models/magic-portal.glb'],
    out: 'public/models/magic-portal.opt.glb',
    maxTex: 2048, quality: 88, triBudget: 150_000,
  },
};

const countTris = (doc) => {
  let t = 0;
  for (const m of doc.getRoot().listMeshes())
    for (const p of m.listPrimitives()) {
      const i = p.getIndices();
      t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3;
    }
  return Math.round(t);
};

await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
});

const only = process.argv.slice(2);
for (const [key, cfg] of Object.entries(MODELS)) {
  if (only.length && !only.includes(key)) continue;
  const srcRel = cfg.src.find((s) => fs.existsSync(path.join(ROOT, s)));
  if (!srcRel) {
    console.log(`[${key}] source not found (${cfg.src.join(' | ')}) - skipped`);
    continue;
  }
  const src = path.join(ROOT, srcRel);
  const out = path.join(ROOT, cfg.out);
  const doc = await io.read(src);
  const before = countTris(doc);

  const steps = [dedup(), prune(), weld()];
  if (before > cfg.triBudget) {
    const ratio = cfg.triBudget / before;
    steps.push(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.002, lockBorder: true }));
  }
  steps.push(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [cfg.maxTex, cfg.maxTex], quality: cfg.quality }),
    prune(),
    ...(cfg.compress === false ? [] : [meshopt({ encoder: MeshoptEncoder, level: 'medium' })]),
  );
  await doc.transform(...steps);

  const after = countTris(doc);
  await io.write(out, doc);
  const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(2);
  const b = getBounds(doc.getRoot().listScenes()[0]);
  console.log(
    `[${key}] ${mb(src)} MB -> ${mb(out)} MB | tris ${before} -> ${after} | bounds size`,
    b.max.map((v, i) => +(v - b.min[i]).toFixed(3)).join(' x '),
  );
}

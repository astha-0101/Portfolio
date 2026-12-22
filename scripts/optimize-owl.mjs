/**
 * Owl optimiser:  npm run optimize:owl
 * Reads  owl-src/owl-original.glb  (never modified)  ->  public/models/owl.glb
 *  - converts the legacy KHR_materials_pbrSpecularGlossiness material to standard PBR (diffuse texture as base colour)
 *  - drops the unused specular/glossiness texture, resizes the diffuse to 1024 px WebP
 *  - meshopt-compresses geometry. Animation clip is kept untouched.
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(import.meta.dirname, '..');
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(path.join(ROOT, 'owl-src/owl-original.glb'));
const root = doc.getRoot();
const [diffuse, specGloss] = root.listTextures();
const mat = root.listMaterials()[0];
mat.setBaseColorTexture(diffuse).setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(0.85).setDoubleSided(true);
if (specGloss) specGloss.dispose();
// strip the legacy spec/gloss extension completely (three.js no longer supports it)
for (const m of root.listMaterials()) for (const e of m.listExtensions?.() ?? []) e.dispose();
for (const e of root.listExtensionsUsed()) if (e.extensionName === 'KHR_materials_pbrSpecularGlossiness') e.dispose();
await doc.transform(
  dedup(), prune(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 86 }),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
const out = path.join(ROOT, 'public/models/owl.glb');
await io.write(out, doc);
console.log('owl.glb', (fs.statSync(out).size / 1024).toFixed(0) + ' KB (original ' + (fs.statSync(path.join(ROOT, 'owl-src/owl-original.glb')).size / 1048576).toFixed(1) + ' MB)');

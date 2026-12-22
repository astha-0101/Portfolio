import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { getBounds } from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(process.argv[2]); const r = d.getRoot();
console.log('extensionsUsed', r.listExtensionsUsed().map(e=>e.extensionName));
console.log('scenes', r.listScenes().length, 'nodes', r.listNodes().length, 'meshes', r.listMeshes().length, 'skins', r.listSkins().length, 'anims', r.listAnimations().length);
for (const a of r.listAnimations()) { let t=0; a.listSamplers().forEach(s=>{const m=s.getInput().getMax([]); t=Math.max(t,m[0])}); console.log(' clip', a.getName(), 'channels', a.listChannels().length, 'dur', t.toFixed(2)); }
let tris=0, verts=0; r.listMeshes().forEach(m=>m.listPrimitives().forEach(p=>{verts+=p.getAttribute('POSITION').getCount(); const i=p.getIndices(); tris+= (i?i.getCount():p.getAttribute('POSITION').getCount())/3; }));
console.log('verts',verts,'tris',Math.round(tris));
r.listMaterials().forEach(m=>console.log(' mat', m.getName(), 'base', !!m.getBaseColorTexture(), 'normal', !!m.getNormalTexture(), 'orm', !!m.getMetallicRoughnessTexture(), 'emis', !!m.getEmissiveTexture(), 'alpha', m.getAlphaMode(), m.getBaseColorFactor().map(x=>+x.toFixed(2))));
r.listTextures().forEach(t=>console.log(' tex', t.getName(), t.getMimeType(), t.getSize(), Math.round(t.getImage().length/1024)+'KB'));
const sc=r.listScenes()[0]; const b=getBounds(sc); console.log('bounds', b.min.map(x=>+x.toFixed(3)), b.max.map(x=>+x.toFixed(3)));
r.listNodes().slice(0,60).forEach(n=>console.log(' node', n.getName(), n.getMesh()?'mesh':'', n.getSkin()?'skin':'', n.getChildren().length));
const sk=r.listSkins()[0]; if(sk) console.log('joints', sk.listJoints().length, sk.listJoints().map(j=>j.getName()).join(','));

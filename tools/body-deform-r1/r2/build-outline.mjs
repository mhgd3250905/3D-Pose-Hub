// Keep the ink widths artist-approved in toon-r5 when skin weights move to helper bones.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare} from '../rig.mjs';

globalThis.location = {search: ''};
globalThis.window = {};
// Match the approved page's import map without modifying its frozen shader.
registerHooks({resolve(specifier, context, next) {
  return next(specifier === 'three/addons/GLTFLoader.js' ? 'three/addons/loaders/GLTFLoader.js' : specifier, context);
}});
const {applyToon} = await import('../reference/toon-r5.js');
const here = new URL('./', import.meta.url);
async function meshes(file) {
  const bytes = fs.readFileSync(file);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const rig = prepare(gltf.scene);
  const scene = new THREE.Scene();
  scene.add(gltf.scene);
  applyToon({scene, ...rig, skinned: rig.meshes});
  return rig.meshes;
}
const [modelPath, outputPath] = process.argv.slice(2);
if (!!modelPath !== !!outputPath) throw Error('Supply both candidate GLB and output file or use the bundled asset paths.');
const reference = await meshes(new URL('../model/coach-v3r3.glb', here));
const candidate = await meshes(modelPath ? pathToFileURL(resolve(modelPath)) : new URL('assets/coach-v4-candidate-r2.glb', here));
assert.equal(reference.length, candidate.length);
const changes = [];
let offset = 0;
for (const [i, mesh] of reference.entries()) {
  const a = mesh.geometry.attributes.olW;
  const b = candidate[i].geometry.attributes.olW;
  assert.equal(a.count, b.count);
  for (let j = 0; j < a.count; j++) {
    if (a.getX(j) !== b.getX(j)) changes.push([offset + j, a.getX(j)]);
  }
  offset += a.count;
}
const output = Buffer.alloc(4 + changes.length * 8);
output.writeUInt32LE(offset);
for (const [i, [vertex, width]] of changes.entries()) {
  output.writeUInt32LE(vertex, 4 + 8 * i);
  output.writeFloatLE(width, 8 + 8 * i);
}
fs.writeFileSync(outputPath || new URL('assets/toon-r5-outline.bin', here), output);
console.log(`Preserved ${changes.length} approved outline weights across ${offset} vertices.`);

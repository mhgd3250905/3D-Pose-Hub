// Exercise full geometry, old callback bindings and the ordered-subset grip contract.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {captureV5Topology, installV5Appearance} from '../runtime/v5-appearance.mjs';

const repo = new URL('../../../../', import.meta.url);
const model = await readFile(new URL('tools/v5/runtime/model/coach-v3r3-wristfix.glb', repo));
const surface = await readFile(new URL('../../all-r6-r1/media/_shared/r2-v40/r6/assets/af-r6-surface.zst', import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const legacy = [
  {commit: '81e8ce3294187902845136b7794ef5c863c3b821', sha: '21ce35419c424318aa39a7174a10205590fa7203cc8d3ea7fdd41c7472529300'},
  {commit: 'd5df52f34cf57a68d21c08ec132792ce5c3c1f7f', sha: '0217d8d9feccf99e055253fd1222e23a2a20ea9bac5b055a76a496f177631fff'},
];
globalThis.location = {search: ''};

async function host(entry) {
  const source = execFileSync('git', ['show', `${entry.commit}:tools/v5/runtime/toon-r6.js`], {cwd: fileURLToPath(repo)});
  assert.equal(hash(source), entry.sha);
  const script = source.toString().replace("'three'", JSON.stringify(import.meta.resolve('three')))
    .replace("'three/addons/GLTFLoader.js'", JSON.stringify(import.meta.resolve('three/addons/loaders/GLTFLoader.js')));
  const {applyToon} = await import('data:text/javascript;base64,' + Buffer.from(script).toString('base64'));
  const glb = model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength);
  const {scene: root} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, '');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  scene.add(root);
  const meshes = [], bones = {};
  root.traverse(node => {
    if (node.isSkinnedMesh) meshes.push(node);
    if (node.isBone) bones[node.name] = node;
  });
  const witness = await captureV5Topology({meshes, glb});
  return {meshes, witness, scene, camera, applyToon: () => applyToon({root, scene, camera, skinned: meshes, bones})};
}

const deformationKeys = ['position', 'normal', 'skinIndex', 'skinWeight'];
function geometrySnapshot(mesh) {
  const g = mesh.geometry;
  return [g.index, ...deformationKeys.map(key => g.getAttribute(key))].map(attribute => [attribute, attribute.array.slice()]);
}

for (const [i, entry] of legacy.entries()) {
  const {meshes, witness, scene, camera, applyToon} = await host(entry);
  if (i === 1) {
    const geometry = meshes[0].geometry;
    geometry.setIndex([...geometry.index.array.slice(3)]);
  }
  assert.equal(applyToon().hair, 'none');
  const capture = meshes.map(geometrySnapshot);
  const outline = meshes[2].children.find(node => node.userData.__outline);
  const hook = outline.onBeforeRender;
  const material = outline.material;
  const normal = meshes[0].geometry.getAttribute('toonN');
  const originalToon = normal.array.slice();
  const result = await installV5Appearance({witness, surfaceBytes: surface});
  assert.equal(result.stats.surfaces, 8);
  assert.equal(result.stats.v5GripTrianglesRemoved, i);
  assert.notDeepEqual(normal.array, originalToon);
  await assert.rejects(installV5Appearance({witness, surfaceBytes: surface}), /unused V5/);
  for (const [n, mesh] of meshes.entries()) {
    const post = geometrySnapshot(mesh);
    for (const [j, [attribute, values]] of capture[n].entries()) {
      assert.equal(post[j][0], attribute);
      assert.deepEqual(post[j][1], values);
    }
  }
  assert.equal(outline.material.uniforms, material.uniforms);
  if (i === 1) {
    assert.ok(outline.material.vertexShader.includes('uInkLegExtension'));
    outline.material.uniformsNeedUpdate = false;
    outline.onBeforeRender(null, scene, camera, outline.geometry, outline.material, null);
    assert.equal(outline.material.uniformsNeedUpdate, true);
  }
  result.dispose();
  assert.equal(outline.onBeforeRender, hook);
  assert.equal(outline.material, material);
  assert.deepEqual(normal.array, originalToon);
  console.log(JSON.stringify({toon: entry.sha, restored: true, ...result.stats}));
}

const negative = await host(legacy[0]);
const reordered = negative.meshes[0].geometry.index.array;
[reordered[0], reordered[1]] = [reordered[1], reordered[0]];
negative.applyToon();
await assert.rejects(installV5Appearance({witness: negative.witness, surfaceBytes: surface}), /reordered/);
assert.ok(negative.meshes.every(mesh => !mesh.geometry.hasAttribute('r6Feature')));

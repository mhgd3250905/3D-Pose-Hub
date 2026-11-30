// Install the delivered R6 look on the two exact V5 toon versions used by the pilots.
// This verifies the material and hook lifecycle without starting a renderer.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import * as THREE from 'three';

if (process.argv.length !== 3) throw Error('Usage: node verify-v5-appearance.mjs <extracted all-r6-r1 root>');
const packRoot = pathToFileURL(resolve(process.argv[2]) + sep);
const repo = fileURLToPath(new URL('../../../../', import.meta.url));
const appPath = 'tools/v5/runtime/toon-r6.js';
const cases = [
  {commit: '81e8ce3294187902845136b7794ef5c863c3b821', kneeInk: false,
    sha256: '21ce35419c424318aa39a7174a10205590fa7203cc8d3ea7fdd41c7472529300'},
  {commit: 'd5df52f34cf57a68d21c08ec132792ce5c3c1f7f', kneeInk: true,
    sha256: '0217d8d9feccf99e055253fd1222e23a2a20ea9bac5b055a76a496f177631fff'},
];

// The unpacked package can live outside the worktree. Resolve its peer and the
// old host's shorthand GLTF loader to the exact Three.js instance used here.
const entry = import.meta.resolve('three');
const loader = import.meta.resolve('three/addons/loaders/GLTFLoader.js');
const meshopt = import.meta.resolve('three/addons/libs/meshopt_decoder.module.js');
const restoreResolution = registerHooks({resolve(spec, context, next) {
  if (spec === 'three') return next(entry, context);
  if (spec === 'three/addons/GLTFLoader.js' || spec === 'three/addons/loaders/GLTFLoader.js') return next(loader, context);
  if (spec === 'three/addons/libs/meshopt_decoder.module.js') return next(meshopt, context);
  return next(spec, context);
}});
globalThis.location = {search: ''};
const api = await import(new URL('media/_shared/r2-v40/r6/runtime/all-r6.mjs', packRoot));

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function legacyToon(test) {
  const bytes = execFileSync('git', ['show', `${test.commit}:${appPath}`], {cwd: repo});
  assert.equal(sha(bytes), test.sha256);
  const source = bytes.toString('utf8')
    .replace("'three'", JSON.stringify(entry))
    .replace("'three/addons/GLTFLoader.js'", JSON.stringify(loader));
  return import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
}

for (const test of cases) {
  const {applyToon} = await legacyToon(test);
  const root = await api.loadR6Model({packRoot, readBytes: readFile});
  const rig = api.prepareR6Rig(root);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  scene.add(root);
  const toon = applyToon({scene, root, bones: rig.bones, skinned: rig.meshes, camera});
  assert.equal(toon.hair, 'none');
  const baseBindings = rig.meshes.map(mesh => [mesh, mesh.geometry, mesh.material]);
  const pantsOutline = rig.pants.children.find(mesh => mesh.userData.__outline);
  assert.ok(pantsOutline, 'V5 did not install its pants outline');
  const oldMaterial = pantsOutline.material;
  const oldHook = pantsOutline.onBeforeRender;
  assert.equal(Boolean(oldMaterial.defines.TORSO_KNEE_INK), test.kneeInk);
  const installed = await api.installR6Appearance({rig, renderer: null, packRoot, readBytes: readFile});
  assert.equal(installed.version, 'candidate-r6');
  assert.equal(installed.stats.modifiedSurfaces, 8);
  assert.equal(installed.stats.modifiedHairMaterials, 0);
  assert.notEqual(pantsOutline.material, oldMaterial);
  assert.equal(pantsOutline.geometry, rig.pants.geometry);
  assert.equal(pantsOutline.material.uniforms, oldMaterial.uniforms);
  const shader = pantsOutline.material.vertexShader;
  assert.ok((test.kneeInk ? /width\s*\*/ : /olW\s*\*/).test(shader));
  assert.ok(shader.includes('attribute vec4 r6Feature;'));
  if (test.kneeInk) {
    assert.ok(shader.includes('width *= 1.0 - knee * extension * contact * inward;'));
    assert.match(shader, /ol2Clip\(mv, viewNormal, width\s*\*/);
    assert.equal(pantsOutline.material.defines.TORSO_KNEE_INK, 1);
    pantsOutline.material.uniformsNeedUpdate = false;
    pantsOutline.onBeforeRender(null, scene, camera, pantsOutline.geometry, pantsOutline.material, null);
    assert.equal(pantsOutline.material.uniformsNeedUpdate, true, 'V5 knee updates must reach the installed material');
  }
  installed.dispose();
  for (const [mesh, geometry, material] of baseBindings) {
    assert.equal(mesh.geometry, geometry);
    assert.equal(mesh.material, material);
  }
  assert.equal(pantsOutline.material, oldMaterial);
  assert.equal(pantsOutline.onBeforeRender, oldHook);
  console.log(JSON.stringify({toon: test.sha256, modifiedSurfaces: 8, hair: toon.hair,
    kneeInk: test.kneeInk, restored: true}));
}
restoreResolution.deregister();

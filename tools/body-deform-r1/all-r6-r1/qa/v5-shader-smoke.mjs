import * as THREE from 'three';

const root = new URL('/pack/', location.origin);
const shared = new URL('media/_shared/r2-v40/r6/', root);
const api = await import(new URL('runtime/all-r6.mjs', shared));
const {readTrack} = await import(new URL('runtime/track.mjs', shared));
const {resources} = await import(new URL('runtime/resources.mjs', shared));
const {loadR7Resources, createR7} = await import(new URL('runtime/r7.mjs', shared));
const {createV31} = await import(new URL('runtime/v31/runtime.mjs', shared));
const shaderErrors = [];
const renderer = new THREE.WebGLRenderer({alpha: false, antialias: true, preserveDrawingBuffer: true});
renderer.debug.onShaderError = (gl, program, vertex, fragment) => shaderErrors.push({
  program: gl.getProgramInfoLog(program), vertex: gl.getShaderInfoLog(vertex), fragment: gl.getShaderInfoLog(fragment),
});
renderer.setPixelRatio(1);
renderer.setSize(640, 640);
renderer.setClearColor('#efedea', 1);
document.body.style.margin = '0';
document.body.append(renderer.domElement);
const gl = renderer.getContext();

async function actor(action, original) {
  const scene = new THREE.Scene();
  const live = await api.loadR6Model({packRoot: root});
  const rig = api.prepareR6Rig(live);
  scene.add(live);
  const camera = new THREE.PerspectiveCamera(31, 1, 0.01, 10);
  const {applyToon} = await import(`/legacy/${original}.mjs`);
  const toon = applyToon({scene, root: live, bones: rig.bones, skinned: rig.meshes, renderer, camera});
  scene.background = null;
  if (toon.hair !== 'none') throw Error('Expected pinned V5 bald setting');
  const appearance = await api.installR6Appearance({rig, renderer, packRoot: root});
  const loader = resources({packRoot: root});
  const prefix = `media/${action}/r2-v40/r6/track`;
  const decoded = await readTrack(rig, loader, `${prefix}.source.json`, `${prefix}.helper.json`);
  return {scene, rig, camera, appearance, decoded, toon};
}

function localCamera(rig, camera) {
  const p = rig.bones.pelvis.getWorldPosition(new THREE.Vector3());
  const q = rig.bones.pelvis.getWorldQuaternion(new THREE.Quaternion());
  const target = p.clone().add(new THREE.Vector3(0, -.20, .0).applyQuaternion(q));
  camera.position.copy(target.clone().add(new THREE.Vector3(.34, .09, 1.28).applyQuaternion(q)));
  camera.up.copy(new THREE.Vector3(0, 1, 0).applyQuaternion(q));
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
}

export async function run(action, frame, original) {
  console.info('loading actors ' + action);
  const off = await actor(action, original);
  console.info('loaded OFF ' + action);
  const on = await actor(action, original);
  console.info('loaded ON ' + action);
  const r7 = await createR7(on.rig, await loadR7Resources(resources({packRoot: shared})));
  const v31 = createV31(on.rig, renderer, {precision: 'mixed', outline: 'exact'});
  // Warm both modes in sequential order. AF layers ON are only a comparison.
  for (let i = Math.max(0, frame - 8); i <= frame; i++) {
    off.decoded.apply(i);
    on.decoded.apply(i);
    r7.update();
    v31.update();
  }
  console.info('rendering ' + action);
  localCamera(off.rig, off.camera);
  localCamera(on.rig, on.camera);
  const sameCamera = JSON.stringify(off.camera.matrixWorld.elements) === JSON.stringify(on.camera.matrixWorld.elements);
  const sameBones = Object.keys(off.rig.bones).every(n => off.rig.bones[n].matrixWorld.elements.every((v,i) =>
    v === on.rig.bones[n].matrixWorld.elements[i]));
  const results = {};
  for (const [key, run] of [['off', off], ['on', on]]) {
    const pantsOutline = run.rig.pants.children.find(mesh => mesh.userData.__outline);
    renderer.render(run.scene, run.camera);
    gl.finish();
    const err = gl.getError();
    results[key] = {glError: err, drawCalls: renderer.info.render.calls,
      kneeInk: Boolean(pantsOutline.material.defines.TORSO_KNEE_INK),
      appearance: run.appearance.stats.modifiedSurfaces, png: renderer.domElement.toDataURL('image/png').split(',')[1]};
  }
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  const out = {action, frame, original, gpu, sameCamera, sameBones, three: THREE.REVISION, results,
    shaderErrors: shaderErrors.slice(), r7: r7.stats, v31: v31.stats};
  v31.dispose();
  for (const item of [off,on]) item.appearance.dispose();
  return out;
}

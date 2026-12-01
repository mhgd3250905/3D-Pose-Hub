// Run from any directory: node tools/extra-neck-roller-r1/contacts.mjs
// Skin the four revised V5 actions without opening a browser or creating media.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const runtime = path.join(root, 'tools/v5/runtime');
const bytes = fs.readFileSync(path.join(runtime, 'model/coach-v3r3-wristfix.glb'));
const glb = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

// Substitute only the appearance pass. The production pose transfer, spine fit,
// wrist correction, model geometry and Three.js skinning still execute.
const appearance = "import { applyToon } from './toon-r6.js';";
const source = fs.readFileSync(path.join(runtime, 'v5-hub.js'), 'utf8');
assert.equal(source.split(appearance).length, 2, 'V5 appearance import changed');
const geometryModule = source.replace(appearance, "const applyToon = () => ({hair:'none'});")
  .replace(/from '([^']+)'/g, (_, id) => 'from ' + JSON.stringify(id.startsWith('.')
    ? pathToFileURL(path.join(runtime, id)).href : import.meta.resolve(id)));
const { installV5 } = await import('data:text/javascript;base64,' + Buffer.from(geometryModule).toString('base64'));

const checks = {
  't-roll-lateral-thigh': { floor: {forearmL: [-2, 5], handL: [-2, 2], footR: [-1, 1]}, roller: {thighL: [-4, 4]} },
  't-roll-upper-back': { floor: {footL: [-1, 1], footR: [-1, 1]}, roller: {torso: [-4, 5]} },
  't-roll-chest-opener': { floor: {footL: [-1, 1], footR: [-1, 1]}, roller: {torso: [-2, 3], head: [-2, 3]} },
  't-prone-y-raise': { floor: {torso: [-2, 2], handL: [-2, 120], handR: [-2, 120]}, roller: {} },
};

function region(bone) {
  if (!bone) return 'other';
  const side = bone.startsWith('left') ? 'L' : 'R';
  if (/Hand|WristBend/.test(bone)) return 'hand' + side;
  if (/Forearm/.test(bone)) return 'forearm' + side;
  if (/Foot/.test(bone)) return 'foot' + side;
  if (/Thigh/.test(bone)) return 'thigh' + side;
  if (/head|neck/.test(bone)) return 'head';
  if (/UpperArm|Shin|Patella/.test(bone)) return 'other';
  return 'torso';
}

function vertices(rootMesh, groups) {
  const list = [];
  rootMesh.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !mesh.visible || mesh.userData.__outline || mesh.userData.__eye) return;
    const {position, skinIndex, skinWeight} = mesh.geometry.attributes;
    const byGroup = Object.fromEntries(groups.map(group => [group, []]));
    for (let i = 0; i < position.count; i++) {
      let strongest = 0;
      for (let k = 1; k < 4; k++) {
        if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, strongest)) strongest = k;
      }
      const bone = mesh.skeleton.bones[skinIndex.getComponent(i, strongest)];
      byGroup[region(bone?.name)]?.push(i);
    }
    list.push({mesh, byGroup});
  });
  return list;
}

function rollerAxis(prop) {
  const yaw = (prop.yaw ?? 0) * Math.PI / 180;
  const a = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const centre = new THREE.Vector3(...prop.at);
  const half = prop.length / 2 - prop.r;
  return new THREE.Line3(centre.clone().addScaledVector(a, -half), centre.clone().addScaledVector(a, half));
}

for (const [id, limits] of Object.entries(checks)) {
  const file = path.join(root, 'catalog/production/extra-neck-roller-r1/recipes', id + '.json');
  const {spec, recipe} = await prepareRecipe(file);
  assert.equal(recipe.spec, 'drill-anim/specs/' + id + '-r2.js');
  assert.equal(spec.fps, 30);
  assert.equal(spec.v5r2, undefined, 'This CPU check handles unmodified head and fingers only');
  assert.ok(Object.keys(spec.v5 ?? {}).every(key => key === 'scapulaShift'), 'Unsupported V5 option');
  const rig = await createRigSampler();
  const scene = new THREE.Scene();
  scene.add(rig.scene);
  globalThis.window = {__toonT: THREE, __drill: rig.engine};
  globalThis.flareInspector = {viewer: {scene, coach: rig.scene, motion: rig.motion,
    renderer: {shadowMap: {}}, camera: new THREE.PerspectiveCamera()}};
  await installV5({glb, scapulaShift: spec.v5?.scapulaShift === true});
  const v5 = window.__v5;
  const matY = spec.props.find(prop => prop.type === 'mat').at[1];
  const prop = spec.props.find(prop => prop.type === 'foamRoller');
  const axis = prop && rollerAxis(prop);
  const groups = [...new Set([...Object.keys(limits.floor), ...Object.keys(limits.roller)])];
  const skin = vertices(v5.root, groups);
  const tmp = new THREE.Vector3(), near = new THREE.Vector3();
  const range = {};
  const last = Math.round(spec.timeline.duration * spec.fps);
  let start, firstContacts;
  let firstToLastAngleDeg = 0, firstToLastContactMm = 0;
  for (let frame = 0; frame <= last; frame++) {
    rig.sample(spec, frame / spec.fps);
    const pose = v5.pose();
    assert.ok(pose.posErr < 0.002, id + ' V5 joint mismatch');
    if (frame === 0) start = pose;
    if (frame === last) {
      assert.deepEqual(pose.p, start.p, id + ' pelvis seam');
      for (const bone of Object.keys(pose.q)) {
        const first = new THREE.Quaternion(...start.q[bone]).normalize();
        const end = new THREE.Quaternion(...pose.q[bone]).normalize();
        const degrees = THREE.MathUtils.radToDeg(first.angleTo(end));
        firstToLastAngleDeg = Math.max(firstToLastAngleDeg, degrees);
        // V5's initial spine fit converges over the first static frames of the Y.
        // Its visible contacts must also repeat within 1 mm (checked below).
        const maxDegrees = id === 't-prone-y-raise' && ['spineLower', 'spineUpper', 'torso'].includes(bone) ? 1 : 0.06;
        assert.ok(degrees <= maxDegrees, id + ' loop seam ' + bone + ' ' + degrees);
      }
    }
    const distances = {};
    for (const {mesh, byGroup} of skin) {
      mesh.skeleton.update();
      for (const group of groups) for (const i of byGroup[group]) {
        mesh.getVertexPosition(i, tmp).applyMatrix4(mesh.matrixWorld);
        if (group in limits.floor) {
          const key = 'floor.' + group;
          distances[key] = Math.min(distances[key] ?? Infinity, (tmp.y - matY) * 1000);
        }
        if (group in limits.roller) {
          const key = 'roller.' + group;
          const mm = (axis.closestPointToPoint(tmp, true, near).distanceTo(tmp) - prop.r) * 1000;
          distances[key] = Math.min(distances[key] ?? Infinity, mm);
        }
      }
    }
    if (frame === 0) firstContacts = distances;
    if (frame === last) for (const key of Object.keys(distances)) {
      const difference = Math.abs(distances[key] - firstContacts[key]);
      firstToLastContactMm = Math.max(firstToLastContactMm, difference);
      assert.ok(difference < 1, id + ' first to last contact ' + key + ' ' + difference + ' mm');
    }
    for (const [surface, bounds] of Object.entries(limits)) for (const [group, [lo, hi]] of Object.entries(bounds)) {
      const key = surface + '.' + group, d = distances[key];
      assert.ok(Number.isFinite(d) && d >= lo && d <= hi, id + ' frame ' + frame + ' ' + key + ' ' + d + ' mm');
      const r = range[key] ??= [Infinity, -Infinity];
      r[0] = Math.min(r[0], d); r[1] = Math.max(r[1], d);
    }
    if (id === 't-prone-y-raise') {
      const phase = (frame % 120) / 30;
      for (const side of ['L', 'R']) {
        const hand = distances['floor.hand' + side];
        if (phase <= 0.3 || phase >= 3.7) assert.ok(hand < 2, 'Y hand above mat at rest');
        if (phase >= 1.1 && phase <= 3) assert.ok(hand >= 50 && hand <= 120, 'Y hand lift');
      }
    }
  }
  for (const r of Object.values(range)) for (const i of [0, 1]) r[i] = +r[i].toFixed(2);
  console.log(JSON.stringify({id, framesIncludingSeam: last + 1, rangeMm: range,
    firstToLastAngleDeg: +firstToLastAngleDeg.toFixed(3), firstToLastContactMm: +firstToLastContactMm.toFixed(3)}));
}

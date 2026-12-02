import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as THREE from 'three';
import { Line3, Vector3 } from 'three';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';
import { warpBase } from '../../drill-anim/models/training-human-v3-armfix-r2/proportion-base.mjs';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';

const recipeUrl = new URL('../../catalog/production/home-essentials-r3/recipes/h-step-back-squat-thrust.json', import.meta.url);
const { spec, handSetup } = await prepareRecipe(fileURLToPath(recipeUrl));
assert.deepEqual(handSetup.modes, { left: 'support', right: 'support' });
assert.equal(handSetup.adapter, 'symmetric-native');
const rig = await createRigSampler();
const read = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
// Install the same graft, finger quaternions and calibrated floor-wrist API
// as the recipe. The production hook also verifies the exact mesh fingerprint.
const model = file => JSON.parse(read('drill-anim/models/' + file));
const window = { __toonT: THREE, __drill: rig.engine };
const selectProfile = rig.engine.selectModelProfile;
const context = vm.createContext({ window, structuredClone, atob,
  flareInspector: { viewer: { motion: rig.motion, coach: rig.scene, scene: rig.scene } } });
vm.runInContext(read('drill-anim/models/training-human-v3/human-v3.js'), context);
const handController = window.__v2p;
handController.load(model('hands-native-c1r2-symmetric-r1/hands-rig.json'));
handController.loadTorso(warpBase(model('training-human-v2plus-torso-base.json')));
handController.loadLimbs(warpBase(model('training-human-v2plus-limbs-base.json')));
handController.loadHands(warpBase(model('hands-native-c1r2-symmetric-r1/hands-base.json')));
handController.setHands(true);
const body = handController.hands.mesh;
const support = model('fixed-hand-presets-r1/presets.json').support;
vm.runInContext(read('tools/body-v3/armfix-r2/support-runtime.js'), context);
window.__installFixedSupport(support, { sourceId: support.sourceId });
for (const s of ['left', 'right']) handController.setHandPose(s, 'support');
rig.engine.selectModelProfile = selectProfile;
rig.scene.updateMatrixWorld(true);
const sole = rig.scene.getObjectByName('Coach_Soles');
const sides = ['left', 'right'];
const vector = xyz => new Vector3(...xyz);
const mm = length => Math.round(1000 * length);
const points = { leftPalm: [], rightPalm: [], leftHand: [], rightHand: [], leftSole: [], rightSole: [] };
const worldVertex = (mesh, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld);
for (let i = 0; i < body.geometry.attributes.position.count; i += 3) {
  const p = worldVertex(body, i);
  if (i % 12 === 0) points[(p.x > 0 ? 'left' : 'right') + 'Hand'].push(i);
  for (const s of sides) {
    if (p.distanceTo(vector(rig.engine.R[s + 'Palm'])) < 0.055) points[s + 'Palm'].push(i);
  }
}
for (let i = 0; i < sole.geometry.attributes.position.count; i += 6) {
  const p = worldVertex(sole, i);
  points[(p.x > 0 ? 'left' : 'right') + 'Sole'].push(i);
}
function surfaces() {
  return Object.fromEntries(Object.entries(points).map(([part, ids]) => {
    const mesh = part.endsWith('Sole') ? sole : body;
    return [part, ids.map(i => worldVertex(mesh, i))];
  }));
}
function angle(j, a, b, c, sagittal = false) {
  const u = vector(j[a]).sub(vector(j[b])), v = vector(j[c]).sub(vector(j[b]));
  if (sagittal) { u.x = 0; v.x = 0; }
  return u.angleTo(v) * 180 / Math.PI;
}
function armKneeGap(j, s, a, b) {
  const k = vector(j[s + 'Knee']), segment = new Line3(vector(j[s + a]), vector(j[s + b]));
  return segment.closestPointToPoint(k, true, new Vector3()).distanceTo(k);
}
// A slow-step balance proxy: segment mass fractions and midpoint locations
// approximate the projected centre of mass. Contacts use actual sole and hand skin.
const segments = [['head', 'neck', 0.08], ['shoulderCenter', 'pelvis', 0.50]];
for (const s of sides) {
  for (const [a, b, mass] of [['Hip', 'Knee', 0.10], ['Knee', 'Ankle', 0.05], ['Ankle', 'Toe', 0.015],
    ['Shoulder', 'Elbow', 0.028], ['Elbow', 'Wrist', 0.016], ['Wrist', 'Palm', 0.006]]) {
    segments.push([s + a, s + b, mass]);
  }
}
const crossXZ = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
function hullChain(points) {
  const chain = [];
  for (const p of points) {
    while (chain.length >= 2 && crossXZ(chain.at(-2), chain.at(-1), p) <= 0) chain.pop();
    chain.push(p);
  }
  chain.pop();
  return chain;
}
function supportMargin(j, mesh) {
  const center = new Vector3();
  let massSum = 0;
  for (const [a, b, mass] of segments) {
    center.addScaledVector(vector(j[a]).lerp(vector(j[b]), 0.5), mass);
    massSum += mass;
  }
  center.divideScalar(massSum);
  const contacts = [...mesh.leftHand, ...mesh.rightHand, ...mesh.leftSole, ...mesh.rightSole]
    .filter(p => p.y < 0.004).sort((a, b) => a.x - b.x || a.z - b.z);
  const hull = [...hullChain(contacts), ...hullChain(contacts.reverse())];
  assert.ok(hull.length >= 3, 'at least three floor-contact points are required');
  return Math.min(...hull.map((a, i) => {
    const b = hull[(i + 1) % hull.length];
    return crossXZ(a, b, center) / Math.hypot(b.x - a.x, b.z - a.z);
  }));
}
const zones = { heel: [0.012, 0.045, 0.032], palm: [0.045, 0.083, 0.033], fingerPads: [0.12, 0.20, 0.045] };
function selectContactZones(j, s) {
  const wrist = vector(j[s + 'Wrist']), axis = vector(j[s + 'Palm']).sub(wrist);
  axis.y = 0;
  axis.normalize();
  const result = { heel: [], palm: [], fingerPads: [] };
  for (let i = 0; i < body.geometry.attributes.position.count; i++) {
    const offset = worldVertex(body, i).sub(wrist);
    const along = offset.dot(axis), across = Math.abs(offset.x * axis.z - offset.z * axis.x);
    for (const [name, [lo, hi, width]] of Object.entries(zones)) {
      if (lo < along && along < hi && across < width) result[name].push(i);
    }
  }
  return result;
}
const frames = [], n = spec.fps * spec.timeline.duration;
let armKnee = Infinity, kneeFloor = Infinity, palmDrift = 0, minPalmCount = Infinity;
let footMinY = Infinity, palmMinY = Infinity, noFoot = 0, minMargin = Infinity, marginFrame = 0;
const contactZones = {}, patchResults = {};
for (let f = 0; f <= n; f++) {
  const j = rig.sample(spec, f / spec.fps);
  assert.deepEqual(rig.motion.getMetrics().warnings, [], 'pose warnings at ' + f);
  const mesh = surfaces();
  const margin = supportMargin(j, mesh);
  if (margin < minMargin) { minMargin = margin; marginFrame = f; }
  assert.ok(margin > 0.010, 'projected centre too close to support edge at frame ' + f);
  const floor = Object.fromEntries(Object.entries(mesh).map(([k, vertices]) => [k, Math.min(...vertices.map(v => v.y))]));
  const row = { j, floor };
  frames.push(row);
  for (const s of sides) {
    armKnee = Math.min(armKnee, armKneeGap(j, s, 'Shoulder', 'Elbow'), armKneeGap(j, s, 'Elbow', 'Wrist'));
    kneeFloor = Math.min(kneeFloor, j[s + 'Knee'][1]);
    footMinY = Math.min(footMinY, floor[s + 'Sole']);
    palmMinY = Math.min(palmMinY, floor[s + 'Hand']);
  }
  if (Math.min(floor.leftSole, floor.rightSole) > 0.004) noFoot++;
  if (f >= 48 && f <= 192) {
    for (const s of sides) {
      const p = s + 'Palm';
      if (f === 48) {
        contactZones[s] = selectContactZones(j, s);
        patchResults[s] = {};
      }
      for (const [name, ids] of Object.entries(contactZones[s])) {
        const ys = ids.map(i => worldVertex(body, i).y);
        const low = Math.min(...ys), touching = ys.filter(y => y < 0.005).length;
        assert.ok(low >= -0.002 && low < 0.003 && touching >= 20, s + ' ' + name + ' at frame ' + f);
        if (f === 120) patchResults[s][name] = { minimumMm: +(low * 1000).toFixed(2), within5mm: touching };
      }
      assert.ok(floor[p] < 0.004, 'palm lost contact at ' + f);
      minPalmCount = Math.min(minPalmCount, mesh[p].filter(v => v.y < 0.006).length);
      palmDrift = Math.max(palmDrift, vector(j[p]).distanceTo(vector(frames[48].j[p])));
    }
  }
}
assert.ok(noFoot === 0 && footMinY > -0.002 && palmMinY > -0.002);
assert.ok(armKnee > 0.10 && kneeFloor > 0.10, 'swinging knee approaches arm or floor');
assert.ok(minPalmCount >= 12 && palmDrift < 0.001, 'palm patch too small or sliding');
for (const key of Object.keys(frames[0].j)) {
  assert.ok(vector(frames[0].j[key]).distanceTo(vector(frames[n].j[key])) < 0.00001, key + ' seam');
}
const stepFrames = [[64, 'right'], [93, 'left'], [147, 'right'], [177, 'left']];
for (const [f, swinging] of stepFrames) {
  const other = swinging === 'left' ? 'right' : 'left';
  assert.ok(frames[f].floor[swinging + 'Sole'] > 0.09 && frames[f].floor[other + 'Sole'] < 0.004,
    'expected one swinging foot at ' + f);
}
for (const f of [0, 48, 191, 240]) {
  assert.ok(sides.every(s => frames[f].floor[s + 'Sole'] < 0.003));
}
const plank = frames[120].j;
const knees = sides.map(s => angle(plank, s + 'Hip', s + 'Knee', s + 'Ankle'));
const elbows = sides.map(s => angle(plank, s + 'Shoulder', s + 'Elbow', s + 'Wrist'));
const trunk = sides.map(s => angle(plank, s + 'Shoulder', s + 'Hip', s + 'Ankle', true));
assert.ok([...knees, ...elbows, ...trunk].every(a => a > 168), JSON.stringify({ knees, elbows, trunk }));
assert.ok(frames[0].j.pelvis[1] - plank.pelvis[1] > 0.50);
assert.ok(sides.every(s => frames[0].floor[s + 'Palm'] > 0.70 && frames[240].floor[s + 'Palm'] > 0.70));
console.log(JSON.stringify({ frames: frames.length, warnings: 0, airborneBodyFrames: noFoot,
  estimatedMinSupportMarginMm: mm(minMargin), minMarginFrame: marginFrame,
  palmContactFrames: [48, 192], supportingPalmSamples: minPalmCount, palmDriftMm: mm(palmDrift),
  supportMeshFingerprint: support.mesh.fingerprint, patches: patchResults,
  swingFeet: stepFrames.map(([f, s]) => ({ f, s, soleMm: mm(frames[f].floor[s + 'Sole']) })),
  plank: { elbows: elbows.map(Math.round), knees: knees.map(Math.round), shoulderHipAnkle: trunk.map(Math.round) },
  minKneeHeightMm: mm(kneeFloor), minArmKneeCentrelineMm: mm(armKnee) }, null, 2));

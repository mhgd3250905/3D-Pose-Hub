import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import balance from '../../drill-anim/specs/h-single-leg-balance-hold.js';
import press from '../../drill-anim/specs/h-supine-cross-knee-press.js';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';

const rig = await createRigSampler();
const body = rig.scene.getObjectByName('Coach_Body');
const soles = rig.scene.getObjectByName('Coach_Soles');
const v = a => new Vector3(...a);
const mm = n => Math.round(1000 * n);
const pos = (mesh, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld);
const bindKnee = v(rig.engine.R.rightKnee), bindPalm = v(rig.engine.R.leftPalm);
const kneeIds = new Set(), handIds = [], palmIds = new Set(), soleIds = { left: [], right: [] };
const { position, skinIndex, skinWeight } = body.geometry.attributes;
for (let i = 0; i < position.count; i++) {
  const p = pos(body, i);
  if (p.distanceTo(bindKnee) < 0.15) kneeIds.add(i);
  let main = 0;
  for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, main)) main = k;
  const name = body.skeleton.bones[skinIndex.getComponent(i, main)].name;
  if (i % 8 === 0 && name === 'leftHand' && p.distanceTo(bindPalm) < 0.145) handIds.push(i);
  if (p.distanceTo(bindPalm) < 0.055) palmIds.add(i);
}
const kneeTriangles = [];
const ix = body.geometry.index;
for (let i = 0; i < ix.count; i += 3) {
  const abc = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
  if (abc.every(id => kneeIds.has(id))) kneeTriangles.push(abc);
}
for (let i = 0; i < soles.geometry.attributes.position.count; i += 4) {
  const p = pos(soles, i);
  if (p.y < 0.01) soleIds[p.x > 0 ? 'left' : 'right'].push(i);
}
assert.ok(kneeTriangles.length > 300 && handIds.length > 100 && soleIds.right.length > 50);

function soleSurfaces() {
  return Object.fromEntries(Object.entries(soleIds).map(([side, ids]) =>
    [side, Math.min(...ids.map(id => pos(soles, id).y))]));
}
function angle(j, a, c, b) {
  return v(j[a]).sub(v(j[c])).angleTo(v(j[b]).sub(v(j[c]))) * 180 / Math.PI;
}
// A segment-weighted centre projection is a static balance proxy. Compare it
// against the planted sole footprint in 360 horizontal directions.
function stanceMargin(j) {
  const seg = [['head', 'neck', 0.08], ['shoulderCenter', 'pelvis', 0.50]];
  for (const s of ['left', 'right']) {
    for (const [a, b, w] of [['Shoulder', 'Elbow', .028], ['Elbow', 'Wrist', .016],
      ['Wrist', 'Palm', .006], ['Hip', 'Knee', .10], ['Knee', 'Ankle', .05], ['Ankle', 'Toe', .015]]) {
      seg.push([s + a, s + b, w]);
    }
  }
  const centre = new Vector3();
  for (const [a, b, w] of seg) centre.addScaledVector(v(j[a]).lerp(v(j[b]), 0.5), w);
  centre.divideScalar(seg.reduce((sum, [, , w]) => sum + w, 0));
  const sole = soleIds.right.map(i => pos(soles, i)).filter(p => p.y < 0.003);
  let margin = Infinity;
  for (let deg = 0; deg < 360; deg++) {
    const a = deg * Math.PI / 180;
    const x = Math.cos(a), z = Math.sin(a);
    margin = Math.min(margin, Math.max(...sole.map(p => (p.x - centre.x) * x + (p.z - centre.z) * z)));
  }
  return margin;
}
// Skin-to-skin distance measured along rays from the knee centre to sampled
// hand vertices. Negative clearance means the hand has passed the knee skin.
function handContact(joints) {
  const knee = v(joints.rightKnee);
  const cut = new Map([...kneeIds].map(i => [i, pos(body, i)]));
  const tris = kneeTriangles.map(abc => abc.map(i => cut.get(i)));
  const ray = new Ray(), hit = new Vector3();
  let minimum = Infinity, near = 0, palmMinimum = Infinity, nearPalm = 0;
  for (const index of handIds) {
    const finger = pos(body, index);
    const radius = finger.distanceTo(knee);
    if (radius > 0.18) continue;
    ray.set(knee, finger.sub(knee).normalize());
    let surface = Infinity;
    for (const [a, b, c] of tris) {
      if (ray.intersectTriangle(a, b, c, false, hit)) surface = Math.min(surface, hit.distanceTo(knee));
    }
    if (!Number.isFinite(surface)) continue;
    const gap = radius - surface;
    minimum = Math.min(minimum, gap);
    if (Math.abs(gap) < 0.008) near++;
    if (palmIds.has(index)) {
      palmMinimum = Math.min(palmMinimum, gap);
      if (Math.abs(gap) < 0.008) nearPalm++;
    }
  }
  return { minimum, near, palmMinimum, nearPalm };
}
function sampleCycle(spec) {
  const n = spec.timeline.duration * spec.fps;
  let first = null, beforeSeam = null, afterSeam = null, last;
  for (let i = 0; i <= n; i++) {
    last = rig.sample(spec, i / spec.fps);
    assert.deepEqual(rig.motion.getMetrics().warnings, [], spec.id + ' frame ' + i);
    if (i === 0) first = last;
    if (i === 1) afterSeam = last;
    if (i === n - 1) beforeSeam = last;
  }
  for (const key of Object.keys(first)) {
    assert.ok(v(first[key]).distanceTo(v(last[key])) < 0.0001);
    assert.ok(v(beforeSeam[key]).distanceTo(v(afterSeam[key])) < 0.001);
  }
  return n + 1;
}

const standingFrames = sampleCycle(balance);
const standingStart = rig.sample(balance, 0);
const shifted = rig.sample(balance, 1);
const shiftedSoles = soleSurfaces();
const held = rig.sample(balance, 4);
const heldSoles = soleSurfaces();
const legAngle = angle(held, 'rightHip', 'rightKnee', 'rightAnkle');
const supportMargin = stanceMargin(held);
assert.ok(Math.abs(shifted.pelvis[0] - shifted.rightAnkle[0]) < 0.01);
assert.ok(shiftedSoles.left < 0.003 && heldSoles.left > 0.12 && heldSoles.right < 0.003);
assert.ok(v(held.rightAnkle).distanceTo(v(standingStart.rightAnkle)) < 0.0001);
assert.ok(Math.abs(held.leftHip[1] - held.rightHip[1]) < 0.001 && legAngle > 155 && legAngle < 175);
assert.ok(supportMargin > 0.01, 'projected balance proxy falls outside the stance foot');
const heldEnd = rig.sample(balance, 6.55);
assert.ok(v(heldEnd.leftToe).distanceTo(v(held.leftToe)) < 0.0001);

const pressFrames = sampleCycle(press);
const start = rig.sample(press, 0);
const pressed = rig.sample(press, 4);
const pressSoles = soleSurfaces();
const contact = handContact(pressed);
const kneeAngle = angle(pressed, 'rightHip', 'rightKnee', 'rightAnkle');
const armAngle = angle(pressed, 'leftShoulder', 'leftElbow', 'leftWrist');
for (const k of ['pelvis', 'head', 'leftShoulder', 'rightShoulder', 'leftToe']) {
  assert.ok(v(pressed[k]).distanceTo(v(start[k])) < 0.001);
}
assert.ok(kneeAngle > 80 && kneeAngle < 100 && pressed.leftPalm[2] > 0.025);
assert.ok(armAngle > 160 && contact.palmMinimum >= -0.002 && contact.palmMinimum < 0.004 && contact.nearPalm > 8);
assert.ok(Math.abs(pressSoles.left - 0.006) < 0.002 && pressSoles.right > 0.30);
let maxHoldGap = 0;
for (let f = 50; f <= 183; f++) {
  const j = rig.sample(press, f / 30);
  for (const key of ['leftPalm', 'leftWrist', 'rightKnee', 'rightAnkle']) {
    assert.ok(v(j[key]).distanceTo(v(pressed[key])) < 0.0001, 'contact drift during the press');
  }
  if ([50, 90, 150, 183].includes(f)) {
    const skin = handContact(j);
    assert.ok(skin.palmMinimum >= -0.002 && skin.palmMinimum < 0.004 && skin.nearPalm > 8);
    maxHoldGap = Math.max(maxHoldGap, skin.palmMinimum);
  }
}
for (const f of [0, 236]) {
  const j = rig.sample(press, f / 30);
  assert.ok(v(j.leftPalm).distanceTo(v(j.rightKnee)) > 0.40 && handContact(j).near === 0,
    'release should separate the hand and knee');
}
// Within the constant hold the surface relationship is unchanged. Check
// every moving frame near either edge for incidental hand penetration.
let transitionMinimum = Infinity;
for (const [first, last] of [[0, 51], [183, 239]]) {
  for (let f = first; f <= last; f++) {
    const j = rig.sample(press, f / 30);
    transitionMinimum = Math.min(transitionMinimum, handContact(j).minimum);
  }
}
assert.ok(transitionMinimum > -0.002, 'hand crosses the knee surface during entry or exit');
console.log(JSON.stringify({
  balance: { frames: standingFrames, pelvisShiftMm: mm(standingStart.pelvis[0] - held.pelvis[0]),
    stanceKneeDeg: Math.round(legAngle), staticMarginMm: mm(supportMargin),
    heldSolesMm: [mm(heldSoles.right), mm(heldSoles.left)] },
  crossKnee: { frames: pressFrames, kneeAngleDeg: Math.round(kneeAngle), armAngleDeg: Math.round(armAngle),
    jointGapMm: mm(v(pressed.rightKnee).distanceTo(v(pressed.leftPalm))),
    skinGapMm: mm(contact.minimum), contactSamples: contact.near, palmGapMm: mm(contact.palmMinimum),
    palmContactSamples: contact.nearPalm, maxHoldGapMm: mm(maxHoldGap), movingGapMm: mm(transitionMinimum) },
}, null, 2));

import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import bicycle from '../../drill-anim/specs/o-bicycle-crunch.js';
import bridge from '../../drill-anim/specs/o-floor-glute-bridge.js';
import { createRigSampler } from './sample-rig.mjs';

const rig = await createRigSampler();
const v = (j, name) => new Vector3(...j[name]);
const distance = (j, a, b) => v(j, a).distanceTo(v(j, b));
const mm = metres => Math.round(1000 * metres);
// Sample the posterior shorts and both soles on the warped coach mesh. A
// pinned ankle joint alone does not show that a foot is resting on the mat.
const shorts = rig.scene.getObjectByName('Coach_Training_Shorts');
const soles = rig.scene.getObjectByName('Coach_Soles');
const point = new Vector3();
function select(mesh, inside) {
  const vertices = [];
  for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
    mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
    if (inside(point)) vertices.push(i);
  }
  assert.ok(vertices.length > 20);
  return vertices;
}
const sacrum = select(shorts, p => Math.abs(p.x) < 0.1 && p.z < 0 && p.y > 0.89 && p.y < 1.01);
const leftSole = select(soles, p => p.y < 0.01 && p.x > 0);
const rightSole = select(soles, p => p.y < 0.01 && p.x < 0);
function floorHeight(mesh, vertices) {
  return Math.min(...vertices.map(i => mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).y));
}
function angle(j, a, centre, b, sagittal = false) {
  const p = v(j, a).sub(v(j, centre));
  const q = v(j, b).sub(v(j, centre));
  if (sagittal) { p.z = 0; q.z = 0; }
  return p.angleTo(q) * 180 / Math.PI;
}
function cycle(spec) {
  const last = spec.fps * spec.timeline.duration;
  const frames = [];
  for (let i = 0; i <= last; i++) {
    frames.push(rig.sample(spec, i / spec.fps));
    assert.deepEqual(rig.motion.getMetrics().warnings, [], spec.id + ' solver warnings at ' + i);
  }
  let seamAcceleration = 0;
  for (const k of Object.keys(frames[0])) {
    assert.ok(v(frames[0], k).distanceTo(v(frames[last], k)) < 1e-5, spec.id + ' seam ' + k);
    const incoming = v(frames[0], k).sub(v(frames[last - 1], k));
    const outgoing = v(frames[1], k).sub(v(frames[0], k));
    seamAcceleration = Math.max(seamAcceleration, incoming.sub(outgoing).length());
  }
  assert.ok(seamAcceleration < 0.010, spec.id + ' abrupt seam velocity');
  return frames;
}

const pedalling = cycle(bicycle);
const peaks = [];
const view = new Vector3(...bicycle.camera.dir).normalize();
for (const [f, tucked, reaching, kneeSign] of [[30, 'left', 'right', -1], [90, 'right', 'left', 1]]) {
  const j = pedalling[f];
  const pairGap = distance(j, reaching + 'Elbow', tucked + 'Knee');
  const straightKnee = angle(j, reaching + 'Hip', reaching + 'Knee', reaching + 'Ankle');
  const bentKnee = angle(j, tucked + 'Hip', tucked + 'Knee', tucked + 'Ankle');
  const legSeparation = v(j, 'rightKnee').sub(v(j, 'leftKnee')).projectOnPlane(view).length();
  const shoulderLift = j[reaching + 'Shoulder'][1] - j[tucked + 'Shoulder'][1];
  assert.ok(j[reaching + 'Elbow'][2] * kneeSign > 0.02, 'elbow must cross the midline');
  assert.ok(pairGap > 0.08 && pairGap < 0.14, 'opposite elbow approaches the bent knee');
  assert.ok(straightKnee > 155 && bentKnee < 75 && shoulderLift > 0.13);
  assert.ok(legSeparation > 0.50, 'alternating knees should separate in the selected view');
  peaks.push({ frame: f, reaching, tucked, elbowKneeMm: mm(pairGap), shoulderLiftMm: mm(shoulderLift),
    kneeAnglesDeg: [Math.round(bentKnee), Math.round(straightKnee)], projectedKneeGapMm: mm(legSeparation) });
}
for (const j of pedalling) {
  assert.ok(j.shoulderCenter[1] - j.pelvis[1] > 0.12, 'curl must persist through both switches');
  assert.ok(j.leftAnkle[1] > 0.14 && j.rightAnkle[1] > 0.14, 'feet must stay airborne');
  assert.ok(v(j, 'pelvis').distanceTo(v(pedalling[0], 'pelvis')) < 1e-5);
}
assert.ok(Math.abs(pedalling[0].leftAnkle[1] - pedalling[60].leftAnkle[1]) > 0.15,
  'the forward and returning pedal strokes must follow different paths');

const lifting = cycle(bridge);
const bottom = lifting[0], top = lifting[60];
const lift = top.pelvis[1] - bottom.pelvis[1];
const topAngles = ['left', 'right'].map(s => angle(top, s + 'Shoulder', s + 'Hip', s + 'Knee', true));
let drift = 0;
for (const j of lifting) {
  for (const k of ['leftAnkle', 'rightAnkle', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm']) {
    drift = Math.max(drift, v(j, k).distanceTo(v(bottom, k)));
  }
  assert.ok(Math.abs(j.leftHip[1] - j.rightHip[1]) < 0.001 && Math.abs(j.pelvis[2]) < 0.001);
}
assert.ok(drift < 0.001 && lift > 0.14 && topAngles.every(a => a > 170 && a <= 180));
const contacts = {};
for (const spec of [bicycle, bridge]) {
  const rows = [];
  for (const time of [0, 1, 2, 3, 4]) {
    rig.sample(spec, time);
    const rear = floorHeight(shorts, sacrum);
    const solesY = [floorHeight(soles, leftSole), floorHeight(soles, rightSole)];
    if (spec === bicycle) {
      assert.ok(Math.abs(rear - 0.006) < 0.005 && solesY.every(y => y > 0.13));
    } else {
      assert.ok(solesY.every(y => Math.abs(y - 0.006) < 0.002));
      if (time === 0 || time === 4) assert.ok(Math.abs(rear - 0.006) < 0.004);
    }
    rows.push({ time, rearMm: mm(rear), solesMm: solesY.map(mm) });
  }
  contacts[spec.id] = rows;
}
console.log(JSON.stringify({ bicycle: { frames: pedalling.length, peaks },
  bridge: { frames: lifting.length, pelvisLiftMm: mm(lift), maxPinDriftMm: mm(drift),
    topShoulderHipKneeDeg: topAngles.map(Math.round) }, contacts }, null, 2));

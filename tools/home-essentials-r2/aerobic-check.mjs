import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Quaternion, Vector3 } from 'three';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';

async function loadExercise(id, repsPerLoop) {
  const recipe = new URL('../../catalog/production/home-essentials-r2/recipes/' + id + '.json', import.meta.url);
  const {spec} = await prepareRecipe(fileURLToPath(recipe));
  const textFile = new URL('../../catalog/production/v3-text/' + id + '.json', import.meta.url);
  const {training} = JSON.parse(readFileSync(textFile, 'utf8'));
  const step = training.phases.reduce((sum, phase) => sum + phase.seconds, 0);
  const rep = step * (training.repUnit === 'left+right' ? 2 : 1);
  assert.ok(Math.abs(rep - spec.timeline.duration / repsPerLoop) < 0.002, id + ' counting cadence');
  return spec;
}
const jack = await loadExercise('h-jumping-jack', 5);
const march = await loadExercise('h-march-in-place', 6);

const rig = await createRigSampler();
const v = p => new Vector3(...p);
const sides = ['left', 'right'];
function soleHeight(joints, side) {
  const q = rig.scene.getObjectByName(side + 'Foot').getWorldQuaternion(new Quaternion());
  const minY = Math.min(...rig.engine.footPts[side].map(p => p.clone().applyQuaternion(q).y));
  return joints[side + 'Ankle'][1] + minY;
}
const first = rig.sample(jack, 0);
let jumps = 0, peak = 0, inAir = false;
for (let frame = 0; frame <= jack.timeline.duration * jack.fps; frame++) {
  const joints = rig.sample(jack, frame / jack.fps);
  assert.deepEqual(rig.motion.getMetrics().warnings, []);
  const soles = sides.map(side => soleHeight(joints, side));
  assert.ok(Math.abs(soles[0] - soles[1]) < 0.0003, 'Feet must take off and return together');
  const beat = frame % 24, cycle = frame % 48;
  const flight = beat > 8 && beat < 16;
  assert.ok(flight ? soles[0] > 0.02 : Math.abs(soles[0]) < 0.0005, 'Ground contact at ' + frame);
  if (flight && !inAir) jumps++;
  inAir = flight;
  peak = Math.max(peak, soles[0]);
  const width = joints.leftAnkle[0] - joints.rightAnkle[0];
  if (!flight) {
    const wide = cycle >= 16 && cycle <= 32;
    assert.ok(Math.abs(width - (wide ? 0.64 : 0.168)) < 0.001, 'Foot sliding during stance');
  }
  if (cycle === 20 || cycle === 44) {
    for (const side of sides) {
      const palmY = joints[side + 'Palm'][1];
      if (cycle === 20) assert.ok(palmY > joints.head[1] + 0.22, 'Both arms overhead');
      else assert.ok(palmY < joints[side + 'Hip'][1], 'Both arms beside hips');
      const knee = v(joints[side + 'Knee']);
      const flexion = v(joints[side + 'Hip']).sub(knee).angleTo(v(joints[side + 'Ankle']).sub(knee));
      assert.ok(flexion * 180 / Math.PI < 145, 'Knee flexion on each landing');
    }
  }
  if (frame === 240) for (const key of Object.keys(first)) assert.ok(v(joints[key]).distanceTo(v(first[key])) < 0.0002);
}
assert.equal(jumps, 10);
assert.ok(peak > 0.08 && peak < 0.10);
console.log('Jumping jack: 5 reps, 10 synchronized flights, peak sole height ' + Math.round(1000 * peak) + ' mm.');

const marchStart = rig.sample(march, 0);
const stepCounts = { left: 0, right: 0 };
const lifted = { left: false, right: false };
for (let frame = 0; frame <= march.timeline.duration * march.fps; frame++) {
  const joints = rig.sample(march, frame / march.fps);
  assert.deepEqual(rig.motion.getMetrics().warnings, []);
  const heights = sides.map(side => soleHeight(joints, side));
  assert.ok(Math.abs(Math.min(...heights)) < 0.0005, 'March must always have a planted foot');
  for (const [index, side] of sides.entries()) {
    const opposite = sides[1 - index];
    const airborne = heights[index] > 0.005;
    if (airborne && !lifted[side]) stepCounts[side]++;
    lifted[side] = airborne;
    if (heights[index] < 0.0005) {
      assert.ok(Math.abs(joints[side + 'Ankle'][2]) < 0.001, 'Stance foot slid');
    }
    if (heights[index] > 0.13) {
      assert.ok(joints[side + 'Knee'][1] > joints[opposite + 'Knee'][1] + 0.10);
      assert.ok(joints[opposite + 'Wrist'][2] > joints[side + 'Wrist'][2] + 0.24, 'Opposite arm must lead');
      assert.ok(Math.abs(joints.pelvis[0] - joints[opposite + 'Ankle'][0]) < 0.04, 'Weight over stance leg');
    }
  }
  if (frame === 240) for (const k of Object.keys(joints)) assert.ok(v(joints[k]).distanceTo(v(marchStart[k])) < 0.0002);
}
assert.deepEqual(stepCounts, { left: 6, right: 6 });
console.log('March in place: 12 alternating steps with opposing arm swing; one foot grounded throughout.');

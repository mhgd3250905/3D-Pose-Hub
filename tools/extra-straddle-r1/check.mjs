import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Vector3 } from 'three';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';

const batch = new URL('../../catalog/production/extra-straddle-r1/', import.meta.url);
const rig = await createRigSampler();
const vector = xyz => new Vector3(...xyz);
const degrees = radians => radians * 180 / Math.PI;
const ids = ['n-passive-middle-split', 'n-seated-straddle-active-fold'];
for (const id of ids) {
  const {spec, handSetup} = await prepareRecipe(fileURLToPath(new URL('recipes/' + id + '.json', batch)));
  const saved = JSON.parse(readFileSync(new URL('qa/' + id + '.json', batch), 'utf8')).technicalValidation;
  const passive = id === 'n-passive-middle-split';
  const fixedPart = passive ? 'Palm' : 'Ankle';
  assert.equal(spec.fps, saved.fps);
  assert.equal(spec.timeline.duration * spec.fps, saved.frames);
  assert.deepEqual(handSetup.modes, {left: 'native', right: 'native'});
  const start = rig.sample(spec, 0);
  let drift = 0, seam = 0, minimumKnee = 180;
  const keyFrames = {};
  for (let frame = 0; frame <= saved.frames; frame++) {
    const joints = rig.sample(spec, frame / spec.fps);
    assert.deepEqual(rig.motion.getMetrics().warnings, [], id + ' frame ' + frame);
    for (const side of ['left', 'right']) {
      const fixed = side + fixedPart;
      drift = Math.max(drift, vector(joints[fixed]).distanceTo(vector(start[fixed])));
      const knee = vector(joints[side+'Knee']);
      const thigh = vector(joints[side+'Hip']).sub(knee), shin = vector(joints[side+'Ankle']).sub(knee);
      minimumKnee = Math.min(minimumKnee, degrees(thigh.angleTo(shin)));
      const palmHeight = joints[side+'Palm'][1];
      assert.ok(passive ? Math.abs(palmHeight) < 0.01 : palmHeight > 0.32, id + ' palm at ' + frame);
    }
    const left = vector(joints.leftAnkle).sub(vector(joints.leftHip));
    const right = vector(joints.rightAnkle).sub(vector(joints.rightHip));
    const opening = degrees(left.angleTo(right));
    const trunk = vector(joints.shoulderCenter).sub(vector(joints.pelvis));
    const trunkPitch = degrees(Math.atan2(trunk.z, trunk.y));
    if (!passive) assert.ok(Math.abs(opening - saved.startStraddleDegrees) < 1);
    if (frame === 0 || frame === 66) keyFrames[frame] = {opening, trunkPitch, pelvisY: joints.pelvis[1]};
    if (frame === saved.frames) {
      for (const key of Object.keys(start)) seam = Math.max(seam, vector(joints[key]).distanceTo(vector(start[key])));
    }
  }
  assert.ok(minimumKnee > 172 && drift < 0.0005 && seam < 0.0002, id + ' alignment, support or seam');
  // Archived V5 and the armfix sampler use slightly different landmarks.
  for (const [frame, phase] of [[0, 'start'], [66, 'hold']]) {
    assert.ok(Math.abs(keyFrames[frame].opening - saved[phase+'StraddleDegrees']) < 1, id + ' straddle ' + phase);
    assert.ok(Math.abs(keyFrames[frame].trunkPitch - saved[phase+'TrunkPitchDegrees']) < 2, id + ' trunk ' + phase);
  }
  assert.ok(Math.abs((keyFrames[0].pelvisY - keyFrames[66].pelvisY) * 1000 - saved.pelvisDropMm) < 0.5);
  console.log(id, JSON.stringify({samples:saved.frames+1, fixedPart, driftMm:drift*1000, seamMm:seam*1000,
    minimumKnee, keyFrames}));
}

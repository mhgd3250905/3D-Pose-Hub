// Run from the repository root with node tools/full-body-gaps-r1/lower-check.mjs.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Quaternion, Vector3 } from 'three';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from './sample-rig.mjs';

const rig = await createRigSampler();
const sides = ['left', 'right'];
const vec = xyz => new Vector3().fromArray(xyz);
const recipeFile = id => fileURLToPath(new URL(
  '../../catalog/production/full-body-gaps-r1/recipes/' + id + '.json', import.meta.url));
const asDegrees = radians => radians * 180 / Math.PI;
function angle(j, a, b, c) {
  return asDegrees(vec(j[a]).sub(vec(j[b])).angleTo(vec(j[c]).sub(vec(j[b]))));
}
function soleHeight(j, side) {
  const q = rig.scene.getObjectByName(side + 'Foot').getWorldQuaternion(new Quaternion());
  let bottom = Infinity;
  for (const p of rig.engine.footPts[side]) bottom = Math.min(bottom, p.clone().applyQuaternion(q).y);
  return j[side + 'Ankle'][1] + bottom;
}
const round = value => +value.toFixed(4);

async function checkJump() {
  const {spec} = await prepareRecipe(recipeFile('o-squat-jump-stick'));
  const rows = [];
  for (let f = 0; f < spec.fps * spec.timeline.duration; f++) {
    const j = rig.sample(spec, f / spec.fps);
    const soles = sides.map(s => soleHeight(j, s));
    const knees = sides.map(s => angle(j, s + 'Hip', s + 'Knee', s + 'Ankle'));
    assert(Math.abs(soles[0] - soles[1]) < 0.0002 && Math.abs(knees[0] - knees[1]) < 0.2);
    const k = f % 120;
    if (k > 46 && k < 60) assert(Math.min(...soles) > 0.05);
    else assert(Math.max(...soles.map(Math.abs)) < 0.0003);
    rows.push({f,sole:soles[0],knee:knees[0],j});
  }
  for (const offset of [0,120]) {
    assert(rows[offset + 36].knee < 100 && rows[offset + 46].knee > 160);
    assert(rows[offset + 53].sole > 0.26 && rows[offset + 53].sole < 0.28);
    assert(rows[offset + 60].knee > 145 && rows[offset + 69].knee < 110);
    for (let f = offset + 70; f <= offset + 85; f++) {
      for (const joint of ['pelvis','leftKnee','rightKnee','leftAnkle','rightAnkle','leftWrist','rightWrist']) {
        assert(vec(rows[f].j[joint]).distanceTo(vec(rows[offset + 70].j[joint])) < 0.0002);
      }
    }
    assert(rows[offset + 108].knee > 165);
  }
  return {frames:rows.length, airborneFrames:rows.filter(r => r.sole > 0.005).map(r => r.f),
    firstRep:[0,36,46,53,60,69,86,108].map(f => ({f,soleM:round(rows[f].sole),kneeDeg:round(rows[f].knee)}))};
}

console.log(JSON.stringify({squatJump:await checkJump()},null,2));

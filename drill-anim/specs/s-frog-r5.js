import old from './s-frog-r3-gc1.js';
import { frog } from './h-frog-rock-r2.js';
import { keys } from '../lib/home-anim.mjs';

// Keep the original stretch facing +Z. The shared supports are world-space
// targets. Apply the final quarter turn to both the targets and the rotations.
const settle = keys([[0,0],[.6,0],[2.3,1],[6.2,1],[7.6,0]],8);
const stretch = frog(8,settle,.022,'open');
const {base,deltas} = stretch.pose;
const turn = ([x,y,z]) => [z,y,-x];
const yaw = [[0,1,0],90];
base.hips.rot.push(yaw);
for (const hand of Object.values(base.hands)) {
  for (const key of ['wrist','pole','normal','finger']) hand[key] = turn(hand[key]);
}
for (const foot of Object.values(base.feet)) {
  foot.ankle = turn(foot.ankle);
  foot.pole = turn(foot.pole);
  foot.rot.push(yaw);
}
// Sparse descriptor deltas contain absolute coordinates on the keyed axes.
for (const part of [...Object.values(deltas),base]) {
  if (part.pelvis) part.pelvis = turn(base.pelvis.map((v,i) =>
    typeof part.pelvis[i] === 'number' ? part.pelvis[i] : v));
}
const mat = stretch.props[0];
mat.at = turn(mat.at);
mat.size = [mat.size[1],mat.size[0],mat.size[2]];

export default {
  ...old,id:'s-frog-r5',revisionOf:old.id,...stretch,
  camera:{...old.camera,fitTimeline:true,drift:0},
  keyFrames:[.3,2.3,3.8,6.2,7.6],
};

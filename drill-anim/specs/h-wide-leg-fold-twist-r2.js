import original from './h-wide-leg-fold-twist.js';
import { bisect, reach } from './_fb4a-body.mjs';
import { pelvisTwoLegs, bodyX, add, sub, nrm, UA, FA } from './_fr14q.mjs';

const spec = structuredClone(original);
spec.id = 'h-wide-leg-fold-twist-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;

const pose = spec.pose.base;
const { feet, hands, hips } = pose;
// Keep the hip mostly square to the floor and put the turn at the chest.
const hinge = 78;
const axis = [0, Math.cos(hinge * Math.PI / 180), Math.sin(hinge * Math.PI / 180)];
hips.rot = [[[1, 0, 0], hinge], [axis, 8]];
pose.chest.waist = [[axis, 82]];
// Preserve the stance and clear the V6 floor at both soles.
for (const foot of Object.values(feet)) foot.ankle[1] += .00025;

// Fit the support arm to a horizontal palm with the block between the feet.
const supportWrist = [.020, .129, .206];
const rightReach = reach(UA, FA, 176) + .0004;
const bodyAt = z => {
  const pelvis = pelvisTwoLegs(hips, feet.right.ankle, feet.left.ankle, 177, 177, z);
  return { pelvis, body: bodyX(pelvis, hips, pose.chest.waist) };
};
const z = bisect(z => {
  const offset = sub(supportWrist, bodyAt(z).body.shoulder('right'));
  return Math.hypot(...offset) - rightReach;
}, -.43, 0);
const { pelvis, body } = bodyAt(z);
pose.pelvis = pelvis;
const upper = body.shoulder('left');
const lower = body.shoulder('right');
const finger = sub(supportWrist, lower);
finger[1] = 0;
Object.assign(hands.right, {
  wrist: supportWrist,
  finger: nrm(finger),
  pole: add(lower, [.30, .2, .35]),
  elbowTwist: -23.04,
});
Object.assign(hands.left, {
  wrist: add(upper, [0, .484, 0]),
  pole: add(upper, [.10, .2, -.5]),
  elbowTwist: 2.1,
});
// The skinned right palm sits 0.253 mm above the original brick's top.
spec.props[0].at = [.025, .10, .111];
export default spec;


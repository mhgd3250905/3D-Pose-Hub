// Tree pose. The app mirrors this eight-second hold for the second leg.
import source from './h-tree-pose.js';
import { build } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, add, sub, mul, sg, nrm, reach, bodyX } from './_fb4a-body.mjs';

const { duration } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const hips = { up: Y, front: Z, rot: [] };
// Keep the hips level and shift the torso over the supporting shoe.
const ankle = [.06, .08417, 0], support = bodyX([0, 0, 0], hips).hip('left');
const offset = support[0] + .021;
const height = Math.sqrt(reach(TH, SH, 176) ** 2 - offset ** 2);
const pelvis = sub(add(ankle, [offset, height, 0]), support);
const feet = {
  left: {
    mode: 'free', frame: 'world', ankle, rot: [[Y, 4]],
    pole: add(ankle, [.09, .4, 1]),
  },
  // Present the sole to the inside calf. The final two small rotations
  // follow the calf contour and keep the shoe aligned with the shin.
  right: {
    mode: 'free', frame: 'world', ankle: [-.04234, .395, -.005],
    rot: [[Z, 90], [X, 91], [Z, -4], [Y, 5]], pole: [-1, .6, .11],
  },
};
const hands = {};
for (const side of ['left', 'right']) {
  const g = sg(side), shoulder = bodyX(pelvis, hips).shoulder(side);
  const finger = nrm([g * .1, 1, .1]);
  hands[side] = {
    mode: 'free', frame: 'world', finger, normal: [-g, 0, 0],
    wrist: add(shoulder, mul(finger, reach(UA, FA, 174))),
    pole: add(shoulder, [g * .28, -.1, 1]), elbowTwist: -24 * g,
  };
}
const motion = build(duration, {
  pelvis, hips, chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  ...source, id: 'h-tree-pose-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};

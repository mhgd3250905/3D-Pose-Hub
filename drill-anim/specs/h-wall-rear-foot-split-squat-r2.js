// One 3 s descent, 1 s pause and 2 s rise on the original side.
// With the toes down the rear sole faces the wall. The old 180-degree
// yaw put the laces there by reversing the foot across the ankle.
import source from './h-wall-rear-foot-split-squat.js';
import { build } from './_home-armfix-r1.mjs';
import { REST, UA, FA, add, sub, sg, rotV, bodyX } from './_fb4a-body.mjs';

const { duration, tracks: { descent } } = source.timeline;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const hips = { up: Y, front: Z, rot: [[X, 8]] }, waist = [[X, -3]];
const x = .025, half = REST.hip('left')[0];
const u = t => descent[Math.round(t * 30) % descent.length][1];
const low = .516, high = .859, back = .615;
const root = bodyX([0, 0, 0], hips).hip('left');
const pelvis = t => sub([x + half, high - (high - low) * u(t), back], root);
// The front sole stays on the floor. The rear shoe uses the same ankle
// offset from the wall, sliding 181 mm without rolling off the toe pad.
const feet = {
  left: {
    mode: 'free', frame: 'world', ankle: [x + half, .08417, .86],
    rot: [], pole: [x + half, .52, 1.35],
  },
  right: {
    mode: 'free', frame: 'world',
    ankle: t => [x - half, .516 - .181 * u(t), .08417],
    rot: [[X, 90]], pole: [x - half, -.4, .62],
  },
};

// Solve close palms from shoulder, arm and forearm lengths. Maintain
// their separation and orientation relative to the chest through the hold.
const hands = {};
for (const side of ['left', 'right']) {
  const g = sg(side), S = bodyX([0, 0, 0], hips, waist).shoulder(side);
  const E = [g * .17, S[1] - Math.sqrt(UA ** 2 - (.17 - g * S[0]) ** 2 - .13 ** 2), S[2] + .13];
  const W = [g * .02935, E[1] + .14, E[2] + Math.sqrt(FA ** 2 - (.17 - .02935) ** 2 - .14 ** 2)];
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0, normal: [-g, 0, 0], elbowTwist: 5 * g, finger: rotV(Y, X, 39),
    wrist: t => add(pelvis(t), W), pole: t => add(pelvis(t), E),
  };
}
const motion = build(duration, {
  pelvis, hips, chest: { waist }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { descent });
export default {
  ...source, id: 'h-wall-rear-foot-split-squat-r2', revisionOf: source.id,
  name: '后脚掌抵墙分腿蹲', nameEn: 'Rear Sole Wall Split Squat',
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  reviewed: false, releaseEligible: false,
};

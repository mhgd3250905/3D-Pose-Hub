// Kneeling palm lift. Keep the original knee and arm constraints and the
// two 5-second cycles. Match the V5 finger pads to the mat independently.
import original from './t-kneeling-wrist-pushup.js';
import { SH } from './_fb4a-body.mjs';
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame, V as vec } from '../lib/flare2-r3.mjs';

const duration = 10;
const lift = keys([[0, 0], [.4, 0], [1.4, 1], [1.9, 1], [4.9, 0]], 5);
const axis = [0, 0, 1];
const across = [1, 0, 0];
function hand(sign) {
  // Relative to the prior flat hand frame, including the rig's 4.7 degree offset.
  const finger = vec.rot(vec.rot([-1, 0, 0], [0, 1, 0], -sign * 10), axis, -4.7);
  const normal = vec.rot([0, -1, 0], axis, -4.7);
  const middle = [-.08002309, -.00005289, -sign * .00133873];
  const turn = (v, p) => {
    const rolled = vec.rot(v, across, sign * (6.3 + 6.7 * p));
    const raised = vec.rot(rolled, axis, 5.93 + 52.2 * p);
    return vec.rot(raised, [0, 1, 0], -4.5 * sign * p);
  };
  return {
    mode: 'free', frame: 'world', relax: 0, poleUp: [sign * .4, .95, .13],
    wrist: t => {
      const p = lift(t);
      // The MCP stays over the same spot as the support rolls from the
      // heel onto the fingers. Allow for V5's thicker heel when flat.
      const pivot = [.035, .01145 + .0078 * (1 - p) ** 2.5, sign * .20];
      return vec.sub(pivot, turn(middle, p));
    },
    finger: t => turn(finger, lift(t)),
    normal: t => turn(normal, lift(t)),
    elbowTwist: sign * 22,
  };
}
const cycle = build(duration, { hands: { left: hand(1), right: hand(-1) } }, { lift });

// V5 calibration at equal fractions of palm lift. Columns are index,
// middle, ring and little MCP flexion followed by thumb CMC flexion.
// Keep both interphalangeal joints straight throughout the support.
const angles = {
  left: [
    [8.4, 9.11, 12.31, 24.95, 3.82],
    [3.19, 3.56, 6.45, 18.72, 2.97],
    [-1.84, -1.83, 0.82, 12.79, 2.26],
    [-6.69, -7.06, -4.62, 7.15, 1.73],
    [-11.36, -12.13, -9.89, 1.84, 1.36],
    [-15.91, -17.09, -14.98, -3.23, 1.12],
    [-20.34, -21.92, -19.95, -8.08, 0.95],
    [-24.86, -26.62, -24.78, -12.71, 0.77],
    [-29.43, -31.42, -29.42, -17.14, 0.66],
    [-33.91, -36.06, -33.97, -21.37, 0.62],
    [-38.37, -40.59, -38.37, -25.5, 0.66],
    [-42.86, -45, -42.7, -29.55, 0.7],
    [-47.48, -49.36, -46.97, -33.47, 0.5],
  ],
  right: [
    [9.48, 9.95, 13.06, 25.79, 4.59],
    [4.23, 4.39, 7.22, 19.61, 3.81],
    [-0.81, -0.98, 1.57, 13.71, 3.11],
    [-5.65, -6.22, -3.86, 8.06, 2.56],
    [-10.33, -11.31, -9.14, 2.73, 2.17],
    [-14.88, -16.25, -14.23, -2.36, 1.91],
    [-19.31, -21.07, -19.18, -7.17, 1.77],
    [-23.71, -25.78, -24, -11.81, 1.52],
    [-28.08, -30.5, -28.69, -16.26, 1.38],
    [-32.43, -35.16, -33.25, -20.57, 1.31],
    [-36.82, -39.68, -37.69, -24.72, 1.33],
    [-41.4, -44.1, -42.03, -28.76, 1.43],
    [-46.1, -48.47, -46.31, -32.7, 1.38],
  ],
};
function pose(side, t) {
  const table = angles[side];
  const x = lift(t) * (table.length - 1);
  const i = Math.min(Math.floor(x), table.length - 2);
  const [a, b, c, d, e] = table[i].map((v, k) => +(v + (x - i) * (table[i + 1][k] - v)).toFixed(3));
  const p = lift(t);
  // Compensate for lateral drift of the pads during extension.
  return [a, 0, 0, 3 + 17 * p, b, 0, 0, 11 * p, c, 0, 0, 2, d, 0, 0, 4, e, -10 + 5 * p, 0];
}
const spec = structuredClone(original);
spec.id = 't-kneeling-wrist-pushup-r2';
spec.revisionOf = original.id;
// Rest both rigid shoes on their rounded toe caps. Pin the knee
// centres and solve ankle distance from the full shin length.
const kneeX = .826, kneeY = .05025;
for (const target of spec.pose.base.constraints) {
  if (target.type === 'joint' && target.joint.endsWith('Knee')) {
    target.value = target.axis[0] ? kneeX : kneeY;
  }
}
const ankleY = .2332;
const ankleX = kneeX + Math.sqrt(SH ** 2 - (ankleY - kneeY) ** 2);
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  spec.pose.base.feet[side] = {
    mode: 'free', frame: 'world', ankle: [ankleX, ankleY, sign * .085],
    rot: [[[1, 0, 0], 85], [[0, 1, 0], -90]],
    pole: [kneeX, kneeY, sign * .085],
  };
}
spec.pose.base.hands = cycle.base.hands;
spec.pose.deltas = cycle.deltas;
spec.timeline.tracks = cycle.tracks;
for (const side of ['left', 'right']) {
  spec.v5r2.hands[side] = perFrame(duration, t => pose(side, t));
}
spec.reviewed = false;
spec.userAccepted = false;
spec.releaseEligible = false;
export default spec;

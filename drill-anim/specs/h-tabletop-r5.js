// Reverse tabletop, two repetitions on the original 8-second beat.
// Preserve both hand and foot marks. Keep the shoulders above the wrists
// instead of pushing the wrists past 90 degrees at the bottom.
import previous from './h-tabletop-r4.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, sub, SH, UA, FA, reach } from './_fb3h-body.mjs';

const duration = 8;
const lift = keys([[0, 0], [.2, 0], [1.4, 1], [2.6, 1], [3.8, 0],
  [4.2, 0], [5.4, 1], [6.6, 1], [7.8, 0]], duration);
const hips = angle => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], angle]] });
const origin = [0, 0, 0], rest = bodyX(origin, hips(0));
const [dx, dy] = sub(rest.hip('right'), rest.shoulder('right'));
const shoulderWidth = rest.shoulder('right')[2];
const arm = reach(UA, FA, 174.4);
const high = .08422 + Math.sqrt(SH ** 2 - .011 ** 2);
function pose(t) {
  const p = lift(t), width = shoulderWidth - .006 * p;
  const y = .02935 + Math.sqrt(arm ** 2 - (.2 - width) ** 2);
  const height = .18 + p * (high - .18);
  // Account for scapular depression and retraction in the torso rotation.
  const a = dx - .004 * p, b = dy + .010 * p;
  const tilt = Math.asin((height - y) / Math.hypot(a, b)) - Math.atan2(b, a);
  const angle = tilt * 180 / Math.PI;
  const shoulder = [-p * (.004 * Math.cos(tilt) + .010 * Math.sin(tilt)),
    y - p * (.004 * Math.sin(tilt) - .010 * Math.cos(tilt)), shoulderWidth];
  return { angle, pelvis: sub(shoulder, bodyX(origin, hips(angle)).shoulder('right')) };
}
const hand = sign => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [0, sign > 0 ? .02897 : .02973, sign * .2],
  finger: [1, 0, 0], normal: [0, -1, 0],
  pole: [-.26, .26, sign * .28], elbowTwist: -sign * 55,
});
const foot = sign => ({
  mode: 'floor', at: [.86, sign * .11], heading: 90, pitch: 0,
  floor: .0002, pole: [.65, .8, sign * .10],
});
const scapula = sign => t => [sign * .006 * lift(t), -.004 * lift(t), -.010 * lift(t)];
const motion = build(duration, {
  pelvis: t => pose(t).pelvis, hips: hips(t => pose(t).angle),
  shoulders: { left: scapula(-1), right: scapula(1) },
  hands: { left: hand(-1), right: hand(1) }, feet: { left: foot(-1), right: foot(1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });
export default {
  ...previous, id: 'h-tabletop-r5', revisionOf: previous.id, breath: 0,
  alignBendPlanes: true, solveShoulders: true, v5: { scapulaShift: true },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0, .8, 2, 3.2, 4, 4.8, 6, 7.2, 7.95],
  reviewed: false, userAccepted: false, releaseEligible: false,
};

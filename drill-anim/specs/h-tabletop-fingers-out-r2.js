// Keep the seated start and the existing palm and shoe marks.
// Two repetitions: one second up, one at the top and 1.5 down.
import previous from './h-tabletop-fingers-out.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, sub, SH, UA, FA, reach } from './_fb3h-body.mjs';

const duration = 8;
const lift = keys([[0, 0], [1, 0], [2, 1], [3, 1], [4.5, 0], [5.5, 1], [6.5, 1]], duration);
const z = [0, 0, 1];
const hips = angle => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[z, angle]] });
const origin = [0, 0, 0], rest = bodyX(origin, hips(0));
const [dx, dy] = sub(rest.hip('right'), rest.shoulder('right'));
const arm = reach(UA, FA, 175), shoulderWidth = rest.shoulder('right')[2];
const high = .08422 + Math.sqrt(SH ** 2 - .011 ** 2);
function pose(t) {
  const p = lift(t), x = .09 * (1 - p);
  const width = shoulderWidth - .006 * p;
  const y = .02935 + Math.sqrt(arm ** 2 - x ** 2 - (.2 - width) ** 2);
  const height = .15 + p * (high - .15);
  // Retract and depress the shoulder blades as the chest opens.
  const a = dx - .004 * p, b = dy + .010 * p;
  const tilt = Math.asin((height - y) / Math.hypot(a, b)) - Math.atan2(b, a);
  const angle = tilt * 180 / Math.PI;
  const shoulder = [x - p * (.004 * Math.cos(tilt) + .010 * Math.sin(tilt)),
    y - p * (.004 * Math.sin(tilt) - .010 * Math.cos(tilt)), shoulderWidth];
  const pelvis = sub(shoulder, bodyX(origin, hips(angle)).shoulder('right'));
  return { angle, pelvis };
}
const hand = sign => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [0, sign > 0 ? .02897 : .02973, sign * .2],
  finger: [0, 0, sign], normal: [0, -1, 0], pole: [-.26, .26, sign * .28], elbowTwist: sign * 34,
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
  ...previous, id: 'h-tabletop-fingers-out-r2', revisionOf: previous.id, breath: 0,
  name: '桌面式后撑抬髋（手腕友好版）', nameEn: 'Reverse Tabletop Bridge (Wrist-Friendly)',
  alignBendPlanes: true, solveShoulders: true, v5: { scapulaShift: true },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  keyFrames: [0, 1, 2, 3, 4.5, 5.5, 6.5, 7.95], reviewed: false, releaseEligible: false,
};

// Reverse plank. Keep both hands and heels fixed throughout the lift.
// Solve the sagittal triangle from the hip, wrist and shoulder so the
// arms and legs stay long without pushing the wrists beyond vertical.
import previous from './erectors-A-r3.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, TH, SH, UA, FA, reach, sub, midJoint } from './_fb3h-body.mjs';

const duration = 8;
const lift = keys(previous.timeline.tracks.lift, duration);
const hips = angle => ({ up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], angle]] });
const origin = [0, 0, 0], rest = bodyX(origin, hips(0));
const [dx, dy] = sub(rest.hip('right'), rest.shoulder('right'));
const trunk = Math.hypot(dx, dy);
const arm = Math.sqrt(reach(UA, FA, 175.5) ** 2 - (.2 - rest.shoulder('right')[2]) ** 2);
const leg = Math.sqrt(reach(TH, SH, 176) ** 2 - (.1 - rest.hip('right')[2]) ** 2);
const wrist = [0, .02968, 0], ankleY = .0802;
const topX = -.022;
const topY = wrist[1] + Math.sqrt(arm ** 2 - topX ** 2);
const slope = Math.asin((topY - ankleY) / (trunk + leg));
const ankleX = topX + (trunk + leg) * Math.cos(slope);

function pose(p) {
  const y = ankleY + leg * Math.sin(slope) - .14 * (1 - p);
  const x = ankleX - Math.sqrt(leg ** 2 - (y - ankleY) ** 2);
  const shoulder = midJoint(wrist, [x, y, 0], arm, trunk, [0, 1, 0]);
  const a = Math.atan2(y - shoulder[1], x - shoulder[0]) - Math.atan2(dy, dx);
  const angle = a * 180 / Math.PI;
  const [hx, hy] = bodyX(origin, hips(angle)).hip('right');
  return { pelvis: [x - hx, y - hy, 0], angle };
}
const hand = sign => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [0, wrist[1], sign * .2],
  finger: [1, 0, 0], normal: [0, -1, 0], pole: [-.26, .26, sign * .28],
  upperArmTwist: -sign * 25, elbowTwist: -sign * 55,
});
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: [ankleX, ankleY, sign * .1],
  rot: [[[0, 1, 0], 90], [[0, 0, 1], 62]], pole: [.82, .8, sign * .1],
});

export function reversePlank(base, id, hold) {
  const progress = hold ? () => 1 : lift;
  const motion = build(duration, {
    pelvis: t => pose(progress(t)).pelvis, hips: hips(t => pose(progress(t)).angle),
    hands: { left: hand(-1), right: hand(1) }, feet: { left: foot(-1), right: foot(1) },
    constraints: [], solve: { vars: [], reg: {} },
  }, { lift: progress });
  return {
    ...base, id, revisionOf: base.id, breath: 0, alignBendPlanes: true,
    timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
    reviewed: false, userAccepted: false, releaseEligible: false,
  };
}

export default reversePlank(previous, 'erectors-A-r4', false);

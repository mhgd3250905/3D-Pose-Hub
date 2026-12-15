// Partial pull-up. The V5 fixed-bar recipe places both fists on the
// original shaft, at x = +/-0.19. Keep the same single eight-second loop.
import prior from './h-fixed-bar-vertical-pull-lfx3.js';
import { build, keys } from '../lib/home-anim.mjs';
import { REST, UA, FA, reach, sub } from './_fb3h-body.mjs';

const duration = 8;
const pull = keys([[0, 0], [1, 0], [2.5, 1], [3.5, 1], [6, 0]], duration);
const base = structuredClone(prior.pose.base);
const z = -.035;
const [sx, sy, sz] = sub(REST.shoulder('left'), REST.pelvis);
// Wrist centers produced by fixed-bar-grip-r1 for the existing V5 fists.
const horizontal = Math.hypot(.2143 - sx, -.03009 - (z + sz));
const settle = t => .012 * pull(t);
function pelvis(t) {
  // Solve shoulder height from elbow angle, avoiding the old height clamp.
  const arm = reach(UA, FA, 175 - 84 * pull(t));
  const y = 2.08252 - Math.sqrt(arm ** 2 - horizontal ** 2) - sy + settle(t);
  return [0, y, z];
}
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  // Match the forearm to the unchanged fist after aligning the hinge.
  base.hands[side].elbowTwist = -sign * 17;
  // Hold both legs slightly forward with soft knees throughout.
  Object.assign(base.feet[side], {
    ankle: [sign * .09, .154, .23], poleLow: [sign * .087, .5, .8],
    rot: [[[1, 0, 0], 10]],
  });
}
base.pelvis = pelvis;
base.shoulders = { shift: t => [0, -settle(t), 0] };
const cycle = build(duration, base, { pull });
export default {
  ...prior, id: 'h-fixed-bar-vertical-pull-lfx4', revisionOf: prior.id,
  name: '单杠半程引体向上', nameEn: 'Fixed-Bar Partial Pull-Up',
  v5: { ...prior.v5, scapulaShift: true }, solveShoulders: true, alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: cycle.tracks },
  pose: { base: cycle.base, deltas: cycle.deltas },
  stillAt: 2.5, keyFrames: [0, 1, 2.5, 3.5, 6, 7.9],
  reviewed: false, releaseEligible: false,
};

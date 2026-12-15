// Knee to wall with the front heel down. Solve the front chain from the
// ankle up so the knee follows the foot as the body moves forward.
import original from './h-knee-wall-dorsiflexion-native.js';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, midJoint, bodyX, rotV, nrm, cross, dot, add, sub, mul } from './_fb4a-body.mjs';

const duration = 8, rad = Math.PI / 180;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const reach = keys([[0, 0], [.5, 0], [2.5, 1], [5, 1], [7.3, 0], [8, 0]], duration);
const tilt = 1;
const hips = { up, front, rot: [[x, tilt]] };
const origin = bodyX([0, 0, 0], hips).hip('left');
const left = [.11, .084021, 0], right = [-.11, .084021, -.265];
const span = Math.sqrt(TH ** 2 - (left[0] - origin[0]) ** 2);

// Point the local knee hinge along the normal to its bending plane.
function leg(H, K, A, sign) {
  const upper = nrm(sub(K, H)), lower = nrm(sub(A, K));
  const axis = nrm(cross(upper, lower));
  function turn(bone, bind) {
    const from = rotV(nrm(bind), x, tilt);
    const v = cross(from, bone), w = cross(v, x);
    const ref = add(add(x, w), mul(cross(v, w), 1 / (1 + dot(from, bone))));
    return Math.atan2(dot(cross(ref, axis), bone), dot(ref, axis)) / rad;
  }
  return { A, K, thigh: turn(upper, [sign * .001029, -.999995, .002965]),
    shin: turn(lower, [sign * .002093, -.998097, -.061633]) };
}

function sample(t) {
  const u = reach(t), angle = (18 + 21 * u) * rad, thigh = (22 - 4 * u) * rad;
  const K = add(left, [0, SH * Math.cos(angle), SH * Math.sin(angle)]);
  const H = [origin[0], K[1] + span * Math.cos(thigh), K[2] - span * Math.sin(thigh)];
  const pelvis = sub(H, origin);
  const back = bodyX(pelvis, hips).hip('right');
  const guide = [0, right[2] - back[2], back[1] - right[1]];
  const knee = midJoint(back, right, TH, SH, add(back, guide));
  return { pelvis, left: leg(H, K, left, 1), right: leg(back, knee, right, -1) };
}

const cycle = Array.from({ length: 30 * duration }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].A, rot: [],
  pole: t => at(t)[s].K,
  thighTwist: t => at(t)[s].thigh, kneeTwist: t => at(t)[s].shin,
});
const hand = sign => ({
  mode: 'free', frame: 'chest', wrist: [sign * .30, .905, .015],
  finger: [sign * .15, -1, .10], normal: [-sign, -.15, 0],
  poleUp: [sign * .42, 1.12, -.35], relax: .2,
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips,
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach });
export default {
  ...original, id: 'h-knee-wall-dorsiflexion-native-r2', revisionOf: original.id,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  // V6 knee surface at full reach is z=.31871, with 91 mm from toe to wall.
  props: [{ ...original.props[0], at: [0, 0, .31895] }],
};

// Right step, lower over a fixed stride, stand and recover. Mirror on
// the left without carrying a lateral offset across the loop boundary.
import original from './h-forward-lunge-et1-kn1.js';
import { build, keys } from '../lib/home-anim.mjs';
import { TH, SH, sg, midJoint, bodyX, rotV, nrm, cross, dot, add, sub, mul } from './_fb4a-body.mjs';

const duration = 10, rad = Math.PI / 180;
const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1];
const hips = pitch => ({ up, front, rot: [[x, pitch]] });
const step = keys([[0, 0], [.5, 0], [1.5, 1], [3.6, 1], [4.6, 0]], 5);
const down = keys([[0, 0], [1.5, 0], [2.4, 1], [2.9, 1], [3.6, 0]], 5);
const shift = keys([[0, 0], [.5, 1], [1.5, 0], [3.6, 0], [4.6, 1], [5, 0]], 5);
// Ankle trajectory about the V6 rear toe hinge, with a small correction
// for the change in pad thickness as the heel rises.
const toe = p => [.02014 + .00048 * Math.sin(Math.PI * p / 62) +
  .1457756 * Math.sin(p * rad) + .0640208 * Math.cos(p * rad),
  .1457756 * (1 - Math.cos(p * rad)) + .0640208 * Math.sin(p * rad)];

// Rotate both segments about the measured knee bending axis.
function leg(H, A, guide, lean, sign) {
  const K = midJoint(H, A, TH, SH, add(H, guide));
  const upper = nrm(sub(K, H)), lower = nrm(sub(A, K));
  const axis = nrm(cross(upper, lower));
  function turn(bone, bind) {
    const from = rotV(nrm(bind), x, lean);
    const v = cross(from, bone), w = cross(v, x);
    const ref = add(add(x, w), mul(cross(v, w), 1 / (1 + dot(from, bone))));
    return Math.atan2(dot(cross(ref, axis), bone), dot(ref, axis)) / rad;
  }
  return { A, K, thigh: turn(upper, [sign * .001029, -.999995, .002965]),
    shin: turn(lower, [sign * .002093, -.998097, -.061633]) };
}

function sample(t) {
  const u = step(t), d = down(t), w = shift(t), sign = t < 5 ? -1 : 1;
  const lift = .068 * Math.sin(Math.PI * u);
  const tilt = 2 + 4 * d;
  const y = .908 - .165 * u - .233 * d - .009 * w;
  // Finish moving forward before descending. Keep the front foot fixed
  // until the body has returned to split stance.
  const z = .008 + .562 * u;
  const middle = [-sign * .060 * w, y, z];
  const h = hips(tilt);
  const origin = bodyX([0, 0, 0], h).hip('left');
  const pelvis = sub(middle, [0, origin[1], origin[2]]);
  const body = bodyX(pelvis, h);
  function lower(s) {
    const side = sg(s), lead = sign === side;
    const tuck = lead ? 0 : 33 * u + 40 * d;
    const pitch = lead ? -6 * Math.sin(Math.PI * u) : tuck;
    const [ay, az] = toe(tuck);
    const A = [side * .11, ay + (lead ? lift : 0), az + (lead ? .965 * u : 0)];
    const H = body.hip(s);
    const guide = nrm([0, A[2] - H[2], H[1] - A[1]]);
    const legPose = leg(H, A, guide, tilt, side);
    return { ...legPose, pitch, tuck, lift: lead ? lift : 0 };
  }
  return { pelvis, tilt, left: lower('left'), right: lower('right') };
}

const cycle = Array.from({ length: 30 * duration }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].A,
  pole: t => at(t)[s].K, rot: [[x, t => at(t)[s].pitch]],
  thighTwist: t => at(t)[s].thigh, kneeTwist: t => at(t)[s].shin,
});
const hand = sign => ({
  mode: 'free', frame: 'chest', wrist: [sign * .30, .905, .015],
  finger: [sign * .15, -1, .10], normal: [-sign, -.15, 0],
  poleUp: [sign * .42, 1.12, -.35],
});
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).tilt),
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, {
  down, u: step, liftL: t => at(t).left.lift, liftR: t => at(t).right.lift,
  toeL: t => -at(t).left.tuck, toeR: t => -at(t).right.tuck,
});
export default {
  ...original, id: 'h-forward-lunge-r2', revisionOf: original.id,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'toeL', right: 'toeR' } },
};

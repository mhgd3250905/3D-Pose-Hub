// Plant the insteps throughout. Lower from tall kneeling, let the palms
// take weight, settle onto the heels and then retrace the movement.
import prior from './h-kneeling-instep-stretch-vision-r1.js';
import { build, keys } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, sub, nrm, midJoint, rotV, add, mul, dot, cross } from './_fb3h-body.mjs';

const spec = structuredClone(prior);
spec.id = 'h-kneeling-instep-stretch-vision-r2';
spec.revisionOf = prior.id;
spec.solveShoulders = true;
const D = 8;
const reach = keys([[0, 0], [.25, 0], [2, 1], [6, 1], [7.75, 0]], D);
const sit = keys([[0, 0], [2, 0], [4, 1], [5, 1], [6, 0], [7.75, 0]], D);
const rad = Math.PI / 180;
const x = [1, 0, 0];
const up = [0, 1, 0];
// V6 joint skin height at the planted knee as the thigh sweeps back.
const knee = [[0, .05588], [10, .05563], [20, .05536], [30, .05470],
  [35, .05428], [40, .05292], [45, .05143], [50, .05006], [55, .04761],
  [58, .04619], [60, .04529], [63, .04401]];
function kneeHeight(phi) {
  const i = knee.findIndex(([a]) => a >= phi);
  if (i === 0) return knee[0][1];
  const [a, h] = knee[i - 1], [b, k] = knee[i];
  return h + (k - h) * (phi - a) / (b - a);
}
const state = t => {
  const r = reach(t), p = sit(t);
  const phi = 57 * r + 5.6 * p, hip = -phi / 2;
  const chest = -58 * r + 6 * p;
  const y = kneeHeight(phi);
  const z = -.365 + Math.sqrt(SH ** 2 - (y - .03815) ** 2 - .005 ** 2);
  const thigh = Math.sqrt(TH ** 2 - (.085 - .081543) ** 2);
  const H = [.081543, y + thigh * Math.cos(phi * rad), z - thigh * Math.sin(phi * rad)];
  const P = sub(H, rotV(sub(REST.hip('left'), REST.pelvis), x, hip));
  const S = add(P, rotV(sub(REST.shoulder('left'), REST.pelvis), x, chest));
  const shift = -.044 * r;
  S[1] += shift;
  return { r, p, hip, chest, shift, P, S, y, z };
};
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: [sign * .09, .03815, -.365],
  pole: t => { const { y, z } = state(t); return [sign * .085, y, z]; },
  rot: [[x, 158.28]],
});
function roll(axis, direction, normal) {
  const ref = nrm(sub(up, mul(axis, axis[1])));
  const v = cross(axis, direction);
  const once = cross(v, ref);
  const projected = add(add(ref, once), mul(cross(v, once), 1 / (1 + dot(axis, direction))));
  return Math.atan2(dot(cross(projected, normal), direction), dot(projected, normal)) / rad;
}
function arm(t, sign) {
  const { r, S, chest } = state(t);
  S[0] *= sign;
  const height = sign === 1 ? .02972 : .02896;
  const plant = state(2).S;
  // Follow the descending shoulder until the hand is planted. Leave the
  // palm fixed when lowering the hips the remaining distance.
  const W = [sign * (.219 + .019 * r), r === 1 ? height : S[1] - .463 * (1 - r) - (plant[1] - height) * r,
    r === 1 ? -.587 : S[2] + .02 * (1 - r) + (-.587 - plant[2]) * r];
  const pole = [sign * (.28 + .073 * r), S[1] - .19, S[2] - .21];
  const E = midJoint(S, W, UA, FA, pole);
  const finger = nrm([sign * .14, -Math.cos(r * Math.PI / 2), Math.sin(r * Math.PI / 2)]);
  const normal = [-sign * (1 - r), -r, 0];
  const local = v => rotV(nrm(v), x, -chest);
  const upper = local(sub(E, S)), lower = local(sub(W, E));
  const plane = mul(nrm(cross(upper, lower)), -sign);
  const upperArmTwist = roll(nrm([sign * .2552723, -.018396, -.02083]), upper, plane);
  const elbowTwist = roll(nrm([sign * .2271505, -.0123046, .0160121]), lower, plane);
  return { W, pole, E, finger, normal, S, upperArmTwist, elbowTwist };
}
function hand(sign) {
  const track = name => t => arm(t, sign)[name];
  return {
    mode: 'free', frame: 'world', wrist: track('W'), pole: track('pole'),
    finger: track('finger'), normal: track('normal'), relax: 1,
    upperArmTwist: track('upperArmTwist'), elbowTwist: track('elbowTwist'),
  };
}
const motion = build(D, {
  pelvis: t => state(t).P,
  hips: { up, front: [0, 0, 1], rot: [[x, t => state(t).hip]] },
  chest: { body: [[x, t => state(t).chest - state(t).hip]] },
  shoulders: { shift: t => rotV([0, state(t).shift, 0], x, -state(t).chest) },
  feet: { left: foot(1), right: foot(-1) },
  hands: { left: hand(1), right: hand(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch: sit });
spec.timeline = { duration: D, tracks: motion.tracks };
spec.pose = { base: motion.base, deltas: motion.deltas };
export default spec;

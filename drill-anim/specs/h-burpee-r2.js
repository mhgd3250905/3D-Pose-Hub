// One five-second burpee without a push-up. Hold the hand marks across
// both hops. Roll through the V6 forefoot as the heels lift and land.
import original from './h-burpee.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, midJoint, nrm, add, sub, mul, cross, dot, len, bisect, rotV, lerp } from './_fb3h-body.mjs';

const D = 5, rad = Math.PI / 180, x = [1, 0, 0], z = [0, 0, 1], up = [0, 1, 0];
const curve = points => keys(points, D);
const crouch = curve([[0, 0], [.2, 0], [.88, 1], [2.45, 1], [3, 0], [4.5, 0]]);
const back = curve([[0, 0], [1.1, 0], [1.45, 1], [1.9, 1], [2.25, 0]]);
const raise = curve([[0, 0], [2.6, 0], [3.05, 1], [3.4, 1], [3.9, 0]]);
const handsFree = curve([[0, 1], [.7, 1], [.95, 0], [2.4, 0], [2.6, 1]]);
const lift = curve([[0, 0], [3.05, 0], [3.25, .12], [3.45, 0], [4.99, 0]]);
const push = curve([[0, 0], [2.85, 0], [3.05, 32], [3.25, 36], [3.45, 20], [3.6, 0], [4.99, 0]]);
const land = curve([[0, 0], [3.33, 0], [3.75, 1], [4.4, 0]]);
const hips = angle => ({ up, front: z, rot: [[x, angle]] });
const wrist = [.19, .02935, .632];
const arm = reach(UA, FA, 174);
function body(H, tilt) {
  const h = hips(tilt);
  const pelvis = sub(H, bodyX([0, 0, 0], h).hip('left'));
  const S = bodyX(pelvis, h).shoulder('left');
  return { H, pelvis, S, tilt };
}
// Vary trunk inclination with hip height so both wrists stay in reach.
function plant(H) {
  return body(H, bisect(deg => len(sub(body(H, deg).S, wrist)) - arm, 35, 115));
}
function legK(H, A, pole) {
  const [, dy, dz] = sub(A, H);
  const mid = mul(add(H, A), .5), guide = nrm([0, dz, -dy]);
  return midJoint(H, A, TH, SH, add(mid, add([pole, 0, 0], guide)));
}
// Keep the toe pivot stationary on the floor. The small pad correction
// accounts for the changing shape of the V6 forefoot under load.
const heel = p => .02014 + .1457756 * Math.sin(p * rad) + .0640208 * Math.cos(p * rad)
  + .00048 * Math.sin(Math.PI * p / 62);
const along = p => .1457756 * (1 - Math.cos(p * rad)) + .0640208 * Math.sin(p * rad);
const stance = p => [.201 + along(p) * Math.sin(23 * rad), heel(p), along(p) * Math.cos(23 * rad)];
const bottom = [.081543, .405, .183];
const bent = plant(bottom);
const plank = [.081543, .393, .17];
const rear = [.119, heel(56), plank[2] - Math.sqrt(reach(TH, SH, 174) ** 2 -
  (.119 - plank[0]) ** 2 - (plank[1] - heel(56)) ** 2)];
function sample(t) {
  const c = crouch(t), b = back(t), air = Math.sin(Math.PI * b);
  const flight = lift(t), p = push(t), soft = land(t);
  const pitch = 39 * c ** 2 * (1 - b) + 56 * b + 38 * air + p;
  const heading = 23 * (1 - b);
  const A = lerp(stance(39 * c ** 2 + p), rear, b);
  A[1] += .08 * air + 1.12 * flight;
  const H = lerp([.081543, .9005 - .4955 * c - .14 * soft - .0046 * p / 32 + 1.12 * flight + (heel(p) - heel(0)),
    -.016 + .199 * c ** 2 - .03 * Math.sin(Math.PI * c) + along(p) * .9 - .036 * soft], plank, b);
  H[1] += .062 * air;
  const tilt = 3 + (bent.tilt - 3) * c ** 1.2 + 16 * soft;
  const state = c === 1 ? plant(H) : body(H, tilt);
  const pole = (.27 + .8 * c ** 2) * (1 - b) + .05 * b + .36 * soft;
  const K = legK(H, A, pole);
  return { ...state, K, A, pitch, heading, c, air, flight };
}
// Keep each knee hinge perpendicular to its own bending plane.
function roll({ H, K, A: F, tilt: angle }) {
  const upper = nrm(sub(K, H)), lower = nrm(sub(F, K));
  const axis = nrm(cross(upper, lower));
  const turn = (bone, bind) => {
    const from = rotV(nrm(bind), x, angle);
    const v = cross(from, bone), w = cross(v, x);
    const ref = add(add(x, w), mul(cross(v, w), 1 / (1 + dot(from, bone))));
    return Math.atan2(dot(cross(ref, axis), bone), dot(ref, axis)) / rad;
  };
  return [turn(upper, [.001029, -.999995, .002965]), turn(lower, [.002093, -.998097, -.061633])];
}
// Follow the arm through the full swing. Rotate the fingers and forearm
// continuously as the palms leave the floor, including the first lift frame.
const side = (u, sign) => [u[0] * sign, u[1], u[2]];
function upper(t, sign, { S: shoulder, c }) {
  const S = side(shoulder, sign), mark = [sign * wrist[0], sign > 0 ? .02973 : .02897, wrist[2]];
  const reachDown = 1 - handsFree(t), high = raise(t);
  const dir = lerp(5 + 2 * c, 168, high);
  const width = lerp(.18 - .14 * c, .24, high);
  const free = nrm([sign * width, -Math.cos(dir * rad), Math.sin(dir * rad)]);
  const toFloor = sub(mark, S);
  const armDir = nrm(lerp(free, nrm(toFloor), reachDown));
  const r = lerp(lerp(.478 - .012 * c, arm, high), Math.min(len(toFloor), arm + .0004), reachDown);
  const W = reachDown === 1 ? mark : add(S, mul(armDir, r));
  const pole = add(S, [sign * .25, -.2, -.4]);
  const palm = c * (1 - high);
  const ca = lerp(dir, 90, palm) * rad;
  const finger = nrm([sign * width * (1 - palm), -Math.cos(ca), Math.sin(ca)]);
  const aim = [-sign * (1 - palm), -palm, 0];
  const normal = nrm(sub(aim, mul(finger, dot(aim, finger))));
  const twist = high * 116 + 14 * (1 - palm);
  return { W, pole, finger, normal, twist };
}
const toe = g => -g.pitch + 10 * g.air + 18 * g.flight / .12;
const cycle = Array.from({ length: D * 30 }, (_, i) => {
  const t = i / 30, state = sample(t);
  return { ...state, turns: roll(state), left: upper(t, 1, state), right: upper(t, -1, state) };
});
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: t => side(at(t).A, sign),
  pole: t => side(at(t).K, sign),
  rot: [[x, t => at(t).pitch], [up, t => sign * at(t).heading]],
  thighTwist: t => sign * at(t).turns[0], kneeTwist: t => sign * at(t).turns[1],
});
const hand = (key, sign) => ({
  mode: 'free', frame: 'world', relax: t => .75 * handsFree(t),
  wrist: t => at(t)[key].W, pole: t => at(t)[key].pole,
  finger: t => at(t)[key].finger, normal: t => at(t)[key].normal,
  upperArmTwist: t => -sign * .62 * at(t)[key].twist,
  elbowTwist: t => -sign * at(t)[key].twist,
});
const motion = build(D, {
  pelvis: t => at(t).pelvis, hips: hips(t => at(t).tilt),
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { handsFree, effort: t => Math.max(crouch(t), raise(t)), toe: t => toe(at(t)) });

export default {
  ...original, id: 'h-burpee-r2', revisionOf: original.id,
  timeline: { duration: D, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'toe', right: 'toe' } },
};

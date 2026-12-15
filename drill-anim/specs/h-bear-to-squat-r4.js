// Bear -> rock back -> squat and return. Keep the original two six-second
// cycles, including a one-second pause in each squat.
import original, { qOf } from './h-bear-to-squat.js';
import { build } from '../lib/home-anim.mjs';
import { bodyX, add, sub, mul, len, lerp, nrm, cross, dot, rotV, reach, bisect, TH, SH, UA, FA } from './_fb3h-body.mjs';

const x = [1, 0, 0], rad = Math.PI / 180;
const yaw = 14;
const pose = angle => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[x, angle]] });
const pitch = q => q <= 1 ? 62 - 22 * q : 40 * (2 - q);
// Rotate each ankle about its stationary forefoot. The sub-millimetre
// height correction follows the deformation of the V6 toe pad.
function ankle(q, sign) {
  const a = pitch(q) * rad;
  const dist = .1457756 * (1 - Math.cos(a)) + .0640208 * Math.sin(a);
  const pad = .02014 + .00048 * Math.sin(Math.PI * pitch(q) / 62);
  return [sign * (.115 + Math.sin(yaw * rad) * dist),
    pad + .0640208 * Math.cos(a) + .1457756 * Math.sin(a),
    -.105 + Math.cos(yaw * rad) * dist];
}
const bear = ankle(0, 1);
const ky = .0863, hx = .081543;
const startY = ky + Math.sqrt(TH ** 2 - (.103 - hx) ** 2);
const startZ = bear[2] + Math.sqrt(SH ** 2 - (bear[1] - ky) ** 2 - (bear[0] - .103) ** 2);
const hip = (q, sign) => q <= 1
  ? [sign * hx, lerp(startY, .453, q * q), lerp(startZ, .20, q)]
  : [sign * hx, lerp(.453, .393, q - 1), lerp(.20, -.225, q - 1)];

// Project each limb onto the sagittal plane at its target knee width.
// The knee starts under the hip and opens along the toe line as we sit.
function knee(q, sign) {
  const H = hip(q, sign), A = ankle(q, sign);
  const k = sign * (q <= 1 ? lerp(.103, .170, q) : lerp(.170, .183, q - 1));
  const thigh = TH ** 2 - (k - H[0]) ** 2, shin = SH ** 2 - (k - A[0]) ** 2;
  const [, dy, dz] = sub(A, H), d = Math.hypot(dy, dz);
  const along = (thigh - shin + d ** 2) / (2 * d);
  const h = Math.sqrt(thigh - along ** 2);
  return [k, H[1] + (dy * along + dz * h) / d, H[2] + (dz * along - dy * h) / d];
}
function body(q, angle) {
  const hips = pose(angle);
  const P = sub(hip(q, 1), bodyX([0, 0, 0], hips).hip('left'));
  return { P, S: bodyX(P, hips).shoulder('left'), angle };
}
const armLength = reach(UA, FA, 174);
const palm = .02935;
const startAngle = bisect(a => body(0, a).S[1] - palm - armLength, 60, 115);
const mark = body(0, startAngle).S[2];
const planted = q => body(q, bisect(a => {
  const [, y, z] = body(q, a).S;
  return Math.hypot(y - palm, z - mark) - armLength;
}, 60, 115));
const release = planted(1);
const wrist = sign => [sign * .188, sign === 1 ? .02973 : .02897, mark];
function sample(q) {
  const p = Math.max(0, q - 1);
  // Open the knees before the palms release, and finish with a slightly
  // more upright chest to clear the lower abdomen throughout the squat.
  const { P, S, angle } = p === 0 ? planted(q) : body(q, lerp(release.angle, 28, p) - 5 * Math.sin(Math.PI * p));
  function arm(sign) {
    const W = wrist(sign);
    const sh = [S[0] * sign, S[1], S[2]];
    const origin = [release.S[0] * sign, release.S[1], release.S[2]];
    const delta = sub(W, origin);
    const a = Math.atan2(delta[1], delta[2]) * (1 - p);
    const r = lerp(len(delta), armLength, p);
    const use = p === 0 ? W : add(sh, mul(nrm([sign * .0002, Math.sin(a), Math.cos(a)]), r));
    return { W: use, pole: add(sh, [sign * .30, -.12, -.36]) };
  }
  return { P, angle, turns: roll(q, angle), left: arm(1), right: arm(-1) };
}
// Keep each knee hinge perpendicular to its own bending plane.
function roll(q, angle) {
  const H = hip(q, 1), K = knee(q, 1), F = ankle(q, 1);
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

const cycle = Array.from({ length: 180 }, (_, i) => sample(qOf(i / 30)));
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: t => ankle(qOf(t), sign),
  pole: t => knee(qOf(t), sign),
  rot: [[x, t => pitch(qOf(t))], [[0, 1, 0], sign * yaw]],
  thighTwist: t => sign * at(t).turns[0], kneeTwist: t => sign * at(t).turns[1],
});
const hand = side => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => at(t)[side].W, pole: t => at(t)[side].pole,
  finger: [0, 0, 1], normal: [0, -1, 0],
});
const motion = build(12, {
  pelvis: t => at(t).P, hips: pose(t => at(t).angle),
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: original.timeline.tracks.drive, tuck: t => -pitch(qOf(t)) });

export default {
  ...original, id: 'h-bear-to-squat-r4', revisionOf: 'h-bear-to-squat-r3',
  timeline: { duration: 12, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'tuck', right: 'tuck' } },
};

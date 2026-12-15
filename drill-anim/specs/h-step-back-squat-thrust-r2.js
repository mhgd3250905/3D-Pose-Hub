// Step back one foot at a time, hold a high plank, step in and stand.
// The two double-support intervals separate consecutive footsteps.
import original from './h-step-back-squat-thrust.js';
import { build, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, midJoint, nrm, add, sub, mul, cross, dot, len, bisect, rotV, lerp } from './_fb3h-body.mjs';

const D = 8, rad = Math.PI / 180, x = [1, 0, 0], z = [0, 0, 1], up = [0, 1, 0];
const curve = points => keys(points, D);
const frames = points => curve(points.map(([i, v]) => [i / 30, v]));
const crouch = frames([[0, 0], [30, 0], [60, 1], [168, 1], [198, 0]]);
const handsFree = frames([[0, 1], [49, 1], [62, 0], [166, 0], [179, 1]]);
// Take up stride slightly earlier so the nearly straight knee eases into extension.
function stride(points) {
  const track = frames(points);
  return t => {
    const b = track(t);
    return b + .4 * b * (1 - b);
  };
}
const backR = stride([[0, 0], [65, 0], [85, 1], [120, 1], [140, 0]]);
const backL = stride([[0, 0], [88, 0], [108, 1], [143, 1], [163, 0]]);
const hips = angle => ({ up, front: z, rot: [[x, angle]] });
const wrist = [.19, .02935, .65];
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
const stance = p => [.153 + along(p) * Math.sin(24 * rad), heel(p), along(p) * Math.cos(24 * rad)];
const bottom = [.081543, .405, .219];
const bent = plant(bottom);
const plank = [.081543, .395, .206];
const rear = [.119, heel(56), plank[2] - Math.sqrt(reach(TH, SH, 174) ** 2 -
  (.119 - plank[0]) ** 2 - (plank[1] - heel(56)) ** 2)];

function state(t) {
  const c = crouch(t), l = backL(t), r = backR(t);
  // Raise the hips more during the step next to the plank to clear the traveling knee.
  const first = Math.sin(Math.PI * Math.min(1, l + r));
  const second = Math.sin(Math.PI * Math.max(0, l + r - 1));
  const H = [
    .081543,
    .9005 - .4955 * c - .01 * l * r - .026 * Math.abs(l - r) + .047 * first + .084 * second,
    -.016 + .235 * c ** 2 - .03 * Math.sin(Math.PI * c) - .013 * Math.max(l, r) - .002 * first - .041 * second,
  ];
  const tilt = 3 + (bent.tilt - 3) * c ** 1.2;
  return { ...(c === 1 ? plant(H) : body(H, tilt)), c };
}
function leg({ H, tilt, c }, b) {
  const air = Math.sin(Math.PI * b);
  const pitch = 51 * c ** 2 * (1 - b) + 56 * b + 38 * air;
  const heading = 24 * (1 - b);
  const A = lerp(stance(51 * c ** 2), rear, b);
  A[1] += .089 * air;
  const K = legK(H, A, (.27 + .53 * c ** 2) * (1 - b) + .05 * b + .295 * air);
  return { A, K, pitch, heading, toe: -pitch + 10 * air, turns: roll({ H, K, A, tilt }) };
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

const side = (u, sign) => [u[0] * sign, u[1], u[2]];
function upper(t, sign, { S: shoulder, c }) {
  const S = side(shoulder, sign), mark = [sign * wrist[0], sign > 0 ? .02973 : .02897, wrist[2]];
  const reachDown = 1 - handsFree(t);
  const dir = 5 + 2 * c;
  const width = .18 - .14 * c;
  const free = nrm([sign * width, -Math.cos(dir * rad), Math.sin(dir * rad)]);
  const toFloor = sub(mark, S);
  const armDir = nrm(lerp(free, nrm(toFloor), reachDown));
  const r = lerp(.478 - .012 * c, Math.min(len(toFloor), arm + .0004), reachDown);
  const W = reachDown === 1 ? mark : add(S, mul(armDir, r));
  const pole = add(S, [sign * .25, -.2, -.4]);
  const palm = c;
  const ca = lerp(dir, 90, palm) * rad;
  const finger = nrm([sign * width * (1 - palm), -Math.cos(ca), Math.sin(ca)]);
  const aim = [-sign * (1 - palm), -palm, 0];
  const normal = nrm(sub(aim, mul(finger, dot(aim, finger))));
  const twist = 14 * (1 - palm);
  return { W, pole, finger, normal, twist };
}

const cycle = Array.from({ length: D * 30 }, (_, i) => {
  const t = i / 30, g = state(t);
  return { ...g, legL: leg(g, backL(t)), legR: leg(g, backR(t)),
    left: upper(t, 1, g), right: upper(t, -1, g) };
});
const at = t => cycle[Math.round(30 * t) % cycle.length];
const foot = (key, sign) => ({
  mode: 'free', frame: 'world', ankle: t => side(at(t)[key].A, sign),
  pole: t => side(at(t)[key].K, sign),
  rot: [[x, t => at(t)[key].pitch], [up, t => sign * at(t)[key].heading]],
  thighTwist: t => sign * at(t)[key].turns[0], kneeTwist: t => sign * at(t)[key].turns[1],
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
  feet: { left: foot('legL', 1), right: foot('legR', -1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { handsFree, backL, backR, effort: crouch, toeL: t => at(t).legL.toe, toeR: t => at(t).legR.toe });
export default {
  ...original, id: 'h-step-back-squat-thrust-r2', revisionOf: original.id, breath: 0,
  timeline: { duration: D, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'toeL', right: 'toeR' } },
  camera: { ...original.camera, at: 3.8 }, stillAt: 86 / 30,
  keyFrames: [0, 1, 62 / 30, 86 / 30, 3.8, 141 / 30, 166 / 30, 6.6, 7],
  reviewed: false, releaseEligible: false,
};

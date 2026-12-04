// h-standing-figure4-squat 站姿 4 字单腿蹲 (Standing Figure-Four Squat) · fitness-b4 (2026-12-04, sandbox draft).
// Stand on the right leg; the left outer ankle rests on the right thigh just above the knee (left knee open to the side, left foot
// flexed, figure-4). Arms reach straight forward. Sit back on the right leg: hips hinge back, right knee bends over the foot until the
// right thigh is ~52 deg from vertical, trunk leans forward with a straight back. Hold, stand back up. One side.
// Frame: head +Y, front +Z, body left +X. No solver. The right foot is flat (floor mode). The right knee is computed by 2-bone IK
// from the hip and ankle, so the contact point on the right thigh (a fixed distance above the knee, on the thigh's top surface) is
// known every frame; the left ankle is placed there in world space and the left knee is solved with an outward pole, so the ankle
// rides with the thigh and never slides along it.
// Loop 8 s: hold 0.8 s, sit down 3 s, hold 2 s, stand up 2 s, 0.2 s.
import { armWrist, armDir, build, keys, REST, TH, SH, restPtW, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 8;
const sq = keys([[0, 0], [0.8, 0], [3.8, 1], [5.8, 1], [7.8, 0]], DUR);
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = a => mul(a, 1 / Math.hypot(...a));
const lerp = (a, b, u) => a + (b - a) * u;
// support (right) leg: shin and thigh angles from vertical (deg) -> hip; the pelvis follows from the hip under the hinge
const FOOT = [-0.075, 0.020], ANK_Y = 0.089;
const shinA = t => lerp(2, 30, sq(t)), thighA = t => lerp(1.5, 52, sq(t));
const hinge = t => lerp(4, 40, sq(t));            // pelvis/trunk forward lean, back straight
const roll = () => -2;                            // pelvis level over the stance leg
const hipsD = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hinge(t)], [[0, 0, 1], roll(t)]] });
const ankR = [FOOT[0], ANK_Y, FOOT[1]];
const kneeR = t => add(ankR, [-0.010, SH * Math.cos(shinA(t) * DEG), SH * Math.sin(shinA(t) * DEG)]);
const hipR = t => add(kneeR(t), [-0.010, TH * Math.cos(thighA(t) * DEG), -TH * Math.sin(thighA(t) * DEG)]);
const pelvis = t => { const h = hipsD(t), P0 = [0, 0, 0]; const off = restPtW(h, P0, REST.hip('right')); return r4(sub(hipR(t), off)); };
// contact: left outer ankle on top of the right thigh, CD above the knee centre, ankle joint OFF from the thigh axis
const CD = 0.105, OFF = t => 0.088 - lerp(0.033, 0.0095, sq(t));
function ankleL(t) {
  const K = kneeR(t), H = hipR(t), u = nrm(sub(H, K));
  const up = nrm(sub([0, 1, 0.25], mul(u, dot([0, 1, 0.25], u))));   // thigh top/front surface normal
  return add(add(add(K, mul(u, CD)), mul(up, OFF(t))), [-0.012, 0, 0]);
}
function ik(H, A, pole) {
  const d = Math.hypot(...sub(A, H)), u = nrm(sub(A, H)); const al = (TH * TH - SH * SH + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TH * TH - al * al));
  const pv = sub(pole, H), v = nrm(sub(pv, mul(u, dot(pv, u)))); return add(add(H, mul(u, al)), mul(v, h));
}
const hipL = t => restPtW(hipsD(t), pelvis(t), REST.hip('left'));
const kneeL = t => { const H = hipL(t); return ik(H, ankleL(t), add(H, [0.55, 0.05, 0.42])); };
// left foot: shin direction from the solved knee; foot flexed (toes perpendicular to the shin, pointing forward), sole facing out (-X)
function footRotL(t) {
  const s = nrm(sub(ankleL(t), kneeL(t)));                         // rest (0,-1,0)
  const toe = nrm(sub([0.05, 0.10, 1], mul(s, dot([0.05, 0.10, 1], s)))); // rest (0,0,1)
  const third = cross(s, toe);                                       // image of cross(-Y, Z) = -X
  // rotation R with R(-Y)=s, R(Z)=toe, R(-X)=third  -> columns R(X)=-third, R(Y)=-s, R(Z)=toe
  const m = [[-third[0], -s[0], toe[0]], [-third[1], -s[1], toe[1]], [-third[2], -s[2], toe[2]]];
  const tr = m[0][0] + m[1][1] + m[2][2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  let ax = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]]; const l = Math.hypot(...ax);
  ax = l < 1e-6 ? [1, 0, 0] : mul(ax, 1 / l); return [r4(ax), +(ang / DEG).toFixed(3)];
}
const arm = t => 82 + hinge(t) - 6 * sq(t);       // arms about horizontal, a little lower at the bottom
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, arm(t), 2, 0.4855, 0.02)),
  finger: t => r4(armDir(s, arm(t), 2)), normal: [s === 'left' ? -1 : 1, 0, 0], poleUp: [s === 'left' ? 0.35 : -0.35, 1.1, -0.2] });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hinge], [[0, 0, 1], roll]] },
  chest: { waist: [[[1, 0, 0], t => -3 * sq(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    right: { mode: 'floor', at: FOOT, heading: -6, pitch: 0, pole: t => r4(add(kneeR(t), [0, 0.02, 0.5])) },
    left: { mode: 'free', frame: 'world', ankle: t => r4(ankleL(t)), rot: [[t => footRotL(t)[0], t => footRotL(t)[1]]], pole: t => r4(kneeL(t)) },
  },
}, { squat: sq });
export default {
  id: 'h-standing-figure4-squat', name: '站姿 4 字单腿蹲', nameEn: 'Standing Figure-Four Squat',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.55, 0.3, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.14, k: 1, at: 4.8, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'right', pulseTrack: 'squat', pulseBase: 0.28 },
  stillAt: 4.8, keyFrames: [0, 0.8, 2.3, 3.8, 4.8, 5.8, 6.8, 7.8],
  qa: { pins: [{ c: 'footR', when: 'always' }], allowContact: ['shinL|thighR', 'footL|thighR', 'shinL|shinR'] },
};

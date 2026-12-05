// h-uprock-jerk-slow 上摇 Jerk 慢练 (Slow Uprock Jerk) · fitness-b11 (2026-12-04, sandbox draft, Hark).
// Built on h-toprock-cross-step-slow (b9; same ball-point + pitch + heading foot model, file unchanged, copied here).
// Stand feet about shoulder width, knees soft, arms open. Per side 2 s (one beat in, one beat out, no hop):
//   in : the right foot steps forward on the diagonal (lands flat ahead of the left foot, toes turned in 22 deg), then the body
//        sinks and lunges forward over it (pelvis down 10 cm, forward 15 cm, trunk leans 14 deg), the back heel peels up on its ball,
//        forearms cross in front of the chest;
//   out: push back up and back, the right foot returns home on the same path, arms open.  Then the same with the left foot.
// One foot moves at a time and only while the other foot carries the weight; at least one foot is flat on the floor at all times.
import { build, keys, REST, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 4, L = 0.14;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// out-state 0 (home) .. 1 (crossed in front) of each foot
const wR = keys([[0, 0], [0.05, 0], [0.45, 1], [1.4, 1], [1.85, 0]], DUR);
const cR = keys([[0, 0], [0.45, 0], [0.85, 1], [1.0, 1], [1.4, 0]], DUR), cL = t => cR(t - 2);
const wL = t => wR(t - 2);
const arm = t => 1 - Math.max(cR(t), cL(t));
const sgn = s => (s === 'left' ? 1 : -1);
const W = s => (s === 'left' ? wL : wR);
// ball points: home (feet ~shoulder width, toes out 8 deg) and crossed (in front of the other foot, toes turned in 15 deg)
const HOME = s => [sgn(s) * 0.15 + sgn(s) * L * Math.sin(8 * DEG), L * Math.cos(8 * DEG)];
const CROSS = s => [-sgn(s) * 0.02, 0.41];
const headingOf = (s, w) => sgn(s) * (8 - 30 * ss(w / 0.85));
// weight on the crossed foot (0..1) once it is flat; the other foot's heel peels on its ball while the weight is forward
const wt = (s, t) => (s === 'left' ? cL : cR)(t);
const other = s => (s === 'left' ? 'right' : 'left');
const pitchOfS = (s, t) => { const w = W(s)(t); return 24 * Math.sin(Math.PI * Math.min(1, w / 0.92)) ** 2 + 30 * wt(other(s), t); };
function ball(s, w) {
  const H = HOME(s), C = CROSS(s);
  return [H[0] + (C[0] - H[0]) * ss((w - 0.25) / 0.6), H[1] + (C[1] - H[1]) * ss(w / 0.6)];
}
function footAt(s, t) {
  const w = W(s)(t), B = ball(s, w), p = pitchOfS(s, t) * DEG, h = headingOf(s, w) * DEG;
  return r4([B[0] - L * Math.cos(p) * Math.sin(h), B[1] - L * Math.cos(p) * Math.cos(h)]);
}
const lift = (s, t) => { const w = W(s)(t); return +(0.06 * Math.sin(Math.PI * Math.min(1, w / 0.92)) ** 2).toFixed(4); };
const yaw = t => 12 * (wR(t) - wL(t)) + 6 * (cR(t) - cL(t));
const lean = t => 3 + 14 * Math.max(cR(t), cL(t));
const pelvis = t => { const cr = cR(t), cl = cL(t);
  return r4([0.015 * (wR(t) - wL(t)) + 0.03 * (cr - cl), 0.935 - 0.02 * Math.max(wR(t), wL(t)) - 0.08 * Math.max(cr, cl), 0.07 * Math.max(wR(t), wL(t)) + 0.08 * Math.max(cr, cl)]); };
const kneePole = s => t => { const a = footAt(s, t), h = headingOf(s, W(s)(t)) * DEG;
  return r4([a[0] + Math.sin(h) * 0.9, 0.5, a[1] + Math.cos(h) * 0.9]); };
const foot = s => ({ mode: 'floor', at: t => footAt(s, t), heading: t => +headingOf(s, W(s)(t)).toFixed(3),
  pitch: t => +pitchOfS(s, t).toFixed(3), lift: t => lift(s, t), pole: kneePole(s) });
// arms (chest frame, rest space): crossed forearms in front of the chest (right forearm lower and in front) <-> open to the sides
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const WX = { right: [0.01, 1.14, 0.27], left: [-0.01, 1.23, 0.25] };   // forearms stacked ~9 cm apart, right one lower
const WO = { right: [-0.50, 1.13, 0.20], left: [0.50, 1.13, 0.20] };
const FX = s => [-sgn(s), 0.05, 0.15], FO = s => [sgn(s) * 0.75, 0.35, 0.45];
const NX = () => [0, -0.2, -1], NO = s => [-sgn(s) * 0.25, -0.1, 1];
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(lerp(WX[s], WO[s], ss(arm(t)))),
  finger: t => r4(nrm(lerp(FX(s), FO(s), ss(arm(t))))),
  normal: t => r4(nrm(lerp(NX(s), NO(s), ss(arm(t))))),
  poleUp: t => r4(lerp([sgn(s) * 0.48, s === 'left' ? 1.2 : 1.1, 0.16], [sgn(s) * 0.45, 0.95, -0.15], ss(arm(t)))) });   // rest-space pole point: elbows out to the sides
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], lean]] },
  chest: { waist: [[[0, 1, 0], t => -0.5 * yaw(t)], [[1, 0, 0], t => -3 * Math.max(cR(t), cL(t))]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: t => Math.max(cR(t), cL(t)) });
export default {
  id: 'h-uprock-jerk-slow', name: '上摇 Jerk 慢练', nameEn: 'Slow Uprock Jerk',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.55, 0.18, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 0.6, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['glute-max', 'quadriceps', 'obliques'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 0.9, keyFrames: [0, 0.9, 1.7, 2.9],
  qa: { pins: [], allowContact: [] },
};

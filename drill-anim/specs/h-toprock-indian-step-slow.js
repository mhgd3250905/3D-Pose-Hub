// h-toprock-indian-step-slow Breaking Indian Step 慢练（不跳）(Slow Indian Step, Toprock, No Hop) · fitness-b5 (2026-12-04, sandbox draft).
// Stand feet about shoulder width, knees soft, forearms crossed in front of the chest. 4 counts, no hop, both feet stay low:
//   1 the right foot steps diagonally forward across in front of the left foot and lands on the ball (left knee stays softly bent),
//     hips turn a little toward the left, arms open out to the sides;  2 the right foot comes back to its place (flat), arms cross;
//   3 the left foot crosses in front of the right foot the same way, arms open;  4 back, arms cross.
// Frame: head +Y, front +Z, body left +X. No solver. Every foot is described by its ball point B, pitch p (toes down) and heading;
// the ankle is placed at B - L cos(p) * forward, so the ball stays put while the heel peels up or settles (no sliding at touch-down
// or take-off). The stepping foot leaves forward first and then crosses (it never brushes the standing shin); it comes back on the
// reverse path. Pelvis shifts 3 cm over the standing foot and turns 16 deg with the step; the chest turns back half of that.
// Loop 4 s: one count per second (foot moves 0.05-0.60 s of its count, settles the rest); arms follow ~0.1 s later.
import { build, keys, REST, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 4, L = 0.14;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// out-state 0 (home) .. 1 (crossed in front) of each foot
const wR = keys([[0, 0], [0.05, 0], [0.6, 1], [1.05, 1], [1.6, 0]], DUR);
const wL = t => wR(t - 2);
const arm = t => Math.max(wR(t - 0.1), wL(t - 0.1));
const sgn = s => (s === 'left' ? 1 : -1);
const W = s => (s === 'left' ? wL : wR);
// ball points: home (feet ~shoulder width, toes out 8 deg) and crossed (in front of the other foot, toes turned in 15 deg)
const HOME = s => [sgn(s) * 0.15 + sgn(s) * L * Math.sin(8 * DEG), L * Math.cos(8 * DEG)];
const CROSS = s => [-sgn(s) * 0.10, 0.31];
const headingOf = (s, w) => sgn(s) * (8 - 23 * ss(w));
const pitchOf = w => 25 * ss(w / 0.9);
function ball(s, w) {
  const H = HOME(s), C = CROSS(s);
  return [H[0] + (C[0] - H[0]) * ss((w - 0.25) / 0.75), H[1] + (C[1] - H[1]) * ss(w / 0.75)];
}
function footAt(s, t) {
  const w = W(s)(t), B = ball(s, w), p = pitchOf(w) * DEG, h = headingOf(s, w) * DEG;
  return r4([B[0] - L * Math.cos(p) * Math.sin(h), B[1] - L * Math.cos(p) * Math.cos(h)]);
}
const lift = (s, t) => { const w = W(s)(t); return +(0.055 * Math.sin(Math.PI * Math.min(1, w / 0.92)) ** 2).toFixed(4); };
const yaw = t => 16 * (wR(t) - wL(t));
const pelvis = t => r4([0.03 * (wR(t) - wL(t)), 0.94 - 0.012 * Math.max(wR(t), wL(t)), 0.04 * Math.max(wR(t), wL(t))]);
const kneePole = s => t => { const a = footAt(s, t), h = headingOf(s, W(s)(t)) * DEG;
  return r4([a[0] + Math.sin(h) * 0.9, 0.5, a[1] + Math.cos(h) * 0.9]); };
const foot = s => ({ mode: 'floor', at: t => footAt(s, t), heading: t => +headingOf(s, W(s)(t)).toFixed(3),
  pitch: t => +pitchOf(W(s)(t)).toFixed(3), lift: t => lift(s, t), pole: kneePole(s) });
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
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], 3]] },
  chest: { waist: [[[0, 1, 0], t => -0.5 * yaw(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: t => Math.max(wR(t), wL(t)) });
export default {
  id: 'h-toprock-indian-step-slow', name: 'Breaking Indian Step 慢练（不跳）', nameEn: 'Slow Indian Step (Toprock, No Hop)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.55, 0.18, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 0.6, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['glute-med', 'abs'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 0.6, keyFrames: [0, 0.6, 1.6, 2.6],
  qa: { pins: [], allowContact: [] },
};

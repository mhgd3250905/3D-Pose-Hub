// h-toprock-twist-step-slow 托普洛克扭步慢练 (Slow Toprock Twist Step) · fitness-b9 (2026-12-04, sandbox draft).
// Feet close together, knees soft, forearms crossed. Both feet turn together as rigid feet, the hips go with the feet and the
// chest stays facing front (twist through the waist). Pivot alternates between the balls and the heels:
//   1 on the balls (heels just off the floor) both heels swing to the left, toes point right, hips turn right, small sink, arms open;
//   2 back to centre on the balls;  3 on the heels (toes just off the floor) both toes swing to the left, hips turn left, sink;
//   4 back to centre on the heels.  Each turn goes out and back around the same point, so the feet never travel or slide.
// Loop 6 s, 1.5 s per count (turn 0.15-1.05 s, settle the rest). Frame: head +Y, front +Z, body left +X.
// Foot 'floor' mode: at = ankle xz. Ball point = ankle + LB * forward, heel point = ankle - LH * forward (V5 foot).
import { build, keys, r4, DEG } from './_home-armfix-r1.mjs';
const DUR = 6, LB = 0.14, LH = 0.06, TH = 30;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const sgn = s => (s === 'left' ? 1 : -1);
// turn state: -1 (toes right, on balls) .. 0 .. +1 (toes left, on heels)
const tw = keys([[0, 0], [0.15, 0], [1.05, -1], [1.65, -1], [2.55, 0], [3.0, 0], [3.15, 0], [4.05, 1], [4.65, 1], [5.55, 0], [6, 0]], DUR);
const onBalls = t => { t = ((t % DUR) + DUR) % DUR; return t < 3; };
// pivot lift: the unloaded end rises a few degrees only while the foot turns (and while held turned)
const pv = t => Math.min(1, Math.abs(tw(t)) / 0.15);
const HOMEA = s => [sgn(s) * 0.075, 0.02];
const P0 = (s, balls) => { const A = HOMEA(s); return balls ? [A[0], A[1] + LB] : [A[0], A[1] - LH]; };
function st(s, t) {
  const balls = onBalls(t), th = TH * tw(t) * DEG, P = P0(s, balls);
  const f = [Math.sin(th), Math.cos(th)];
  const at = balls ? [P[0] - LB * f[0], P[1] - LB * f[1]] : [P[0] + LH * f[0], P[1] + LH * f[1]];
  return { at, h: TH * tw(t), p: balls ? 9 * pv(t) : -9 * pv(t) };
}
const kneePole = s => t => { const q = st(s, t), h = q.h * DEG; return r4([q.at[0] + Math.sin(h) * 0.9 + sgn(s) * 0.12, 0.5, q.at[1] + Math.cos(h) * 0.9]); };
const foot = s => ({ mode: 'floor', at: t => r4(st(s, t).at), heading: t => +st(s, t).h.toFixed(3), pitch: t => +st(s, t).p.toFixed(3),
  lift: () => 0, pole: kneePole(s) });
const mag = t => Math.abs(tw(t));
const yaw = t => 0.8 * TH * tw(t);
const pelvis = t => { const a = st('left', t).at, b = st('right', t).at;
  return r4([(a[0] + b[0]) / 2, 0.925 - 0.03 * mag(t), (a[1] + b[1]) / 2 + 0.01]); };
const arm = t => mag(t);
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const WX = { right: [0.01, 1.14, 0.27], left: [-0.01, 1.23, 0.25] };
const WO = { right: [-0.50, 1.13, 0.20], left: [0.50, 1.13, 0.20] };
const FX = s => [-sgn(s), 0.05, 0.15], FO = s => [sgn(s) * 0.75, 0.35, 0.45];
const NX = () => [0, -0.2, -1], NO = s => [-sgn(s) * 0.25, -0.1, 1];
const hand = s => ({ mode: 'free', frame: 'chest',
  wrist: t => r4(lerp(WX[s], WO[s], ss(arm(t)))), finger: t => r4(nrm(lerp(FX(s), FO(s), ss(arm(t))))),
  normal: t => r4(nrm(lerp(NX(s), NO(s), ss(arm(t))))),
  poleUp: t => r4(lerp([sgn(s) * 0.48, s === 'left' ? 1.2 : 1.1, 0.16], [sgn(s) * 0.45, 0.95, -0.15], ss(arm(t)))) });
const controls = build(DUR, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yaw], [[1, 0, 0], 4]] },
  chest: { waist: [[[0, 1, 0], t => -yaw(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { step: t => mag(t) });
export default {
  id: 'h-toprock-twist-step-slow', name: '托普洛克扭步慢练', nameEn: 'Slow Toprock Twist Step',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.35, 0.35, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee'],
    pad: 0.06, k: 1, at: 1.3, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 900, cx: 512, cy: 520 },
  props: [],
  highlight: { groups: ['obliques', 'glute-med'], side: 'both', pulseTrack: 'step', pulseBase: 0.3 },
  stillAt: 1.3, keyFrames: [0.1, 1.3, 3.1, 4.3],
  qa: { pins: [], allowContact: [] },
};

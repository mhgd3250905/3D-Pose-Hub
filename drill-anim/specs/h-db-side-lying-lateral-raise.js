// h-db-side-lying-lateral-raise 侧卧哑铃侧平举 (side-lying dumbbell lateral raise) · fitness-r14 batch 5 (qua, 2026-12-06, branch qua/fitness-r14).
// Lying on the LEFT side on a mat, the bottom (left) arm stretched overhead along the mat as a pillow with the head resting on it,
// hips and knees a little bent and stacked. The top (RIGHT) hand holds a dumbbell in front of the thigh; with the arm straight
// (elbow >= 172 deg, a soft bend allowed) it is raised out to the side until it points about straight up (vertical to the floor),
// then lowered slowly back to the front of the thigh. Unilateral: the right arm is shown (the app mirrors for the other side).
// 2 reps in 7 s: 0.3 s still, 1.2 s raise, 0.4 s top, 1.3 s lower, 0.3 s still per 3.5 s rep (rep timing of h-db-z-press).
// Not the standing lateral raise (h-db-lateral), not the side-lying external rotation with the elbow bent 90 deg (h-side-er), not
// the seated one (h-chair-seated-db-lateral-raise).
// Body: closed form, no solver; side-lying set-up of h-side-lying-neck-lift (fitness-b2): head +X, up +Y, front +Z, lying on the
// left side (body left = -Y), a small trunk tilt TILT about Z so the bottom shoulder and hip rest on the mat. Legs: hips flexed HF,
// knees bent KB, the top leg stacked on the bottom one. Bottom arm: world wrist on the mat overhead, upper arm under the head; the
// head laterally flexed onto it (v5r2.head lat, V5 only).
// Top arm (chest frame: +X body left, +Y up the body, +Z front; template x+ = outward, mirrored by side): upper arm a slerps from
// A0 (down along the body, in front of the thigh) to A1 (out to the side = up in the world), forearm F = a bent ELB deg toward
// the front, palm n from the thigh (medial) at the bottom to the feet (palm down) at the top.
// Dumbbell: v5.grip right, a spec dumbbell on the grip channel (plate 40 mm, 0.30 m), as h-db-z-press (one hand).
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, dot, cross, ez, slerpV, bodyX, reach } from './_fb3h-body.mjs';

const DUR = 7, REP = 3.5, D2R = Math.PI / 180;
export const CAL = { PY: 0.178, TILT: 9.5, LAT: -35.8, HF: 25, KB: 145, ANK0: 0.083, ANKSTACK: 0.088,
  BA: [0.62, 0.05, 0.12], BWY: 0.042, BELB: 172,
  A0: [0.30, -1, 0.42], A1: [1, 0.0, 0.05], ELB: 5, CX: -0.09564, CY: -0.02992, DBZ: -0.006 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const pOf = t => { t = loc(t); return t < 1.7 ? seg(t, 0.3, 1.5) : 1 - seg(t, 1.9, 3.2); };
const HIPS = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TILT]] };
const P0 = [0, CAL.PY, 0];
const X = bodyX(P0, HIPS, []);
// ---- top (right) arm in the chest frame
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s = 'right') {
  const g = sg(s), p = pOf(t), mir = v => nrm([g * v[0], v[1], v[2]]);   // template x+ = outward (sg: left +1 / right -1, as h-db-z-press)
  const a = slerpV(mir(CAL.A0), mir(CAL.A1), p);
  const fr = nrm(sub([0, 0, 1], mul(a, a[2]))), be = CAL.ELB * D2R;
  const F = add(mul(a, Math.cos(be)), mul(fr, Math.sin(be)));
  const n0 = slerpV([-g, 0, 0.0001], [0, -1, 0.0001], p);                      // medial (toward the thigh) -> toward the feet (palm down)
  const n = nrm(sub(n0, mul(F, dot(n0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, S, E, W, pole: add(E, mul(nrm(add(mul(fr, -1), [0, 0, 0])), 0.3)), finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// ---- bottom (left) arm overhead on the mat (world)
const SL = X.shoulder('left');
const BW = (() => { const d = nrm(CAL.BA), L = reach(UA, FA, CAL.BELB); const w = add(SL, mul(d, L)); return [w[0], CAL.BWY, w[2]]; })();
const botHand = { W: BW, finger: nrm([1, 0, 0.15]), normal: [0, -1, 0], pole: add(SL, [0.1, 0.25, 0.25]) };
// ---- legs: hips flexed HF, knees bent KB, top leg stacked on the bottom one (knees face front)
const legAnk = (s, y) => { const H = X.hip(s), f = CAL.HF * D2R, k = (CAL.HF - (180 - CAL.KB)) * D2R;
  const K = add(H, mul([-Math.cos(f), 0, Math.sin(f)], TH)); const A = add(K, mul([-Math.cos(k), 0, Math.sin(k)], SH)); return [A[0], y, A[2]]; };
const ankB = legAnk('left', CAL.ANK0);
const ankle = s => s === 'left' ? ankB : [ankB[0], CAL.ANK0 + CAL.ANKSTACK, ankB[2]];
const kneePole = s => add(mul(add(X.hip(s), ankle(s)), 0.5), [0, 0, 0.6]);
const footRot = [[[1, 0, 0], 18], [[0, 0, 1], CAL.TILT - 90]];
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole) });
const P = build(DUR, {
  pelvis: r4(P0),
  hips: HIPS,
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(botHand.W), finger: r4(botHand.finger), normal: botHand.normal, pole: r4(botHand.pole) },
    right: hand('right'),
  },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: footRot, pole: r4(kneePole(s)) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { raise: pOf });
export const probe = { pOf, arm, X, SL, BW, ankle };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-side-lying-lateral-raise', name: '侧卧哑铃侧平举', nameEn: 'Side-Lying Dumbbell Lateral Raise',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  v5r2: { fps: 30, head: perFrame(DUR, () => [0, CAL.LAT, 0]), hands: { left: perFrame(DUR, () => mix({ rest: 1 })) } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids'], side: 'right', pulseTrack: 'raise', pulseBase: 0.3 },
  camera: { dir: [0, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 1.6,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle', 'leftKnee'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.15, 0, 0.17] }, dbProp('right')],
  keyFrames: [0.15, 0.9, 1.6, 2.6],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'kneeL|kneeR', 'upperArmL|torso', 'upperArmL|head'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

// h-db-reverse-lunge-press 哑铃后撤弓步接单臂推举 (dumbbell reverse lunge to single-arm press) · fitness-r14 batch 14 (qua,
// 2026-12-06, branch qua/fitness-r14).
// Standing tall, one dumbbell racked at the front of the shoulder on one side, palm in (handle front to back). 1) The foot on the SAME
// side steps a long way back and both knees bend until the back knee hovers above the floor (>= 2 cm); 2) drive through the front foot
// back up and step the feet together, knees straight; 3) press the dumbbell overhead until the elbow locks, hold 1 s; 4) lower it
// back to the shoulder. One side is finished before the other: the right hand / right foot is shown (the app mirrors for the other
// side). The other arm hangs relaxed at the side. 2 reps in 12 s, 6 s per rep (compound rep: a lunge and a press with a 1 s hold,
// so 4.5-6 s band): 0.13 s still, 3.24 s lunge (step back while lowering, pause, up, step in), 0.08 s standing, 0.8 s press, 1.0 s hold,
// 0.7 s lower, 0.05 s still.
// Combination after h-db-squat-press (qua/fitness-r14): legs / pelvis = the h-db-reverse-lunge (fitness-b10-anti) reverse lunge
// (floor feet, pelvis path, hip lean), time-scaled 4.0 -> 3.4 s and right foot only; pressing arm = the h-db-squat-press round 2
// rack -> overhead arm in the chest frame (spherical Bezier A_RACK -> A_MID -> A_TOP, elbow EK / EX curve, palm turning PR deg
// toward the front) with its hub elbowTwist compensation (formula + residual table PRES), right side only, driven by the press
// progress p; single-hand dumbbell as h-db-half-kneeling-press (v5.grip right, plate 40 mm, 0.30 m).
// Frame: +Z front, +X = body left, floor y = 0. Closed form, no solver.
import { build, keys, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';
import { armTo } from './_fr14q.mjs';

const DUR = 12, REP = 6, D2R = Math.PI / 180;
export const CAL = { FX: 0.115, ZB: 0.68, LIFT: 0.055,
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1,
  HANG: { lat: 13, fwd: 3, fa: 14 } };
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// lunge (h-db-reverse-lunge keys x 0.85): U = back-foot travel, Dp = knee bend. Round 2: round 1 (U 0.13 -> 0.92, Dp 0.39 -> 1.66)
// put the stepping foot past straight-leg reach before the knees bent (f18 / f198: right knee 179.9 deg, ankle reach-clamp warning):
// the foot now travels 0.13 -> 1.25 s and the knees start bending at 0.30 s. Round 3: round 2 hit the same clamp on the way up
// (f87 / f267, t = 2.9 s: foot still back while the knees were nearly straight): the foot now comes in 2.30 -> 3.20 s, ahead of the rise.
const U = keys([[0, 0], [0.13, 0], [1.25, 1], [2.30, 1], [3.20, 0]], REP);
const Dp = keys([[0, 0], [0.30, 0], [1.66, 1], [2.01, 1], [3.15, 0]], REP);
export const uR = t => U(loc(t)), dOf = t => Dp(loc(t));
export const pOf = t => { t = loc(t); return t < 4.8 ? seg(t, 3.45, 4.25) : 1 - seg(t, 5.25, 5.95); };
const pitchOf = (uu, dd) => 46 * sm((uu - 0.55) / 0.45) + 14 * dd;
const toeDz = p => -0.075 * Math.sin(p * D2R) + 0.16 * Math.cos(p * D2R);
const foot = s => {
  const uu = s === 'right' ? uR : () => 0, dd = s === 'right' ? dOf : () => 0;
  const pit = t => pitchOf(uu(t), dd(t));
  const z = t => { const v = uu(t); const zBack = -CAL.ZB + toeDz(46) - toeDz(pit(t)); return zBack * sm(v / 0.92); };
  return { mode: 'floor', at: t => r4([sg(s) * CAL.FX, z(t)]), heading: sg(s) * 4, pitch: pit,
    lift: t => +(CAL.LIFT * Math.sin(Math.PI * sm(uu(t) / 0.92))).toFixed(4), poleLow: [sg(s) * 0.19, 0.55, 1.0] };
};
// ---- pressing (right) arm, chest frame (h-db-squat-press round 2)
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export const elbowIn = t => CAL.E_RACK + (CAL.E_TOP - CAL.E_RACK) * Math.pow(Math.max(0, (pOf(t) - CAL.EK) / (1 - CAL.EK)), CAL.EX);
function arm(t, s) {
  const g = sg(s), p = pOf(t);
  const mir = v => nrm([g * v[0], v[1], v[2]]);
  const a = slerpV(slerpV(mir(CAL.A_RACK), mir(CAL.A_MID), p), slerpV(mir(CAL.A_MID), mir(CAL.A_TOP), p), p), e = elbowIn(t);
  const b = nrm(sub([0, 1, 0], mul(a, a[1])));
  const be = (180 - e) * D2R, F = add(mul(a, Math.cos(be)), mul(b, Math.sin(be)));
  const th = CAL.PR * p * D2R, n0 = [-g * Math.cos(th), 0, Math.sin(th)];
  const n = nrm(sub(n0, mul(F, dot(n0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm([g, 0, -0.3]), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
const PRES = [[0, 0], [0.1, 18], [0.2, 28], [0.35, 30], [0.8, 29], [0.9, 22], [1, 12]];
const pres = p => { for (let i = 1; i < PRES.length; i++) if (p <= PRES[i][0]) { const [a, u] = PRES[i - 1], [c, v] = PRES[i]; return u + (v - u) * (p - a) / (c - a); } return PRES[PRES.length - 1][1]; };
const etw = (t, s) => { const f = 180 - elbowIn(t); return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f) + sg(s) * pres(pOf(t))).toFixed(3); };
// ---- free (left) arm hanging relaxed at the side (chest frame): upper arm out HANG.lat, a little forward, forearm a little more forward
const SL = REST.shoulder('left');
const hl = CAL.HANG, ua = nrm([Math.sin(hl.lat * D2R), -Math.cos(hl.lat * D2R) * Math.cos(hl.fwd * D2R), Math.cos(hl.lat * D2R) * Math.sin(hl.fwd * D2R)]);
const fa = nrm([Math.sin((hl.lat + 1) * D2R), -Math.cos((hl.lat + 1) * D2R) * Math.cos(hl.fa * D2R), Math.cos((hl.lat + 1) * D2R) * Math.sin(hl.fa * D2R)]);
const LE = add(SL, mul(ua, UA)), LW = add(LE, mul(fa, FA));
const LA = armTo('left', LW, add(LE, [0.25, 0.1, -0.35]), [-1, 0, 0.05]);
const leftHand = { mode: 'free', frame: 'chest', relax: 0, wrist: r4(LA.W), finger: r4(LA.finger), normal: r4(LA.normal), poleUp: r4(LA.pole) };
const P = build(DUR, {
  pelvis: t => r4([0, 0.957 - 0.055 * uR(t) - 0.397 * dOf(t), 0.008 - 0.225 * uR(t) - 0.025 * dOf(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(2 + 7 * uR(t) + 3 * dOf(t)).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: leftHand,
    right: { mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, 'right').W), finger: t => r4(arm(t, 'right').finger), normal: t => r4(arm(t, 'right').normal),
      poleUp: t => r4(arm(t, 'right').pole), elbowTwist: t => etw(t, 'right') } },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { drive: t => Math.max(dOf(t), pOf(t)), down: dOf, press: pOf, uR, uL: () => 0 });
export const probe = { uR, dOf, pOf, arm, elbowIn, LA };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-reverse-lunge-press', name: '哑铃后撤弓步接单臂推举', nameEn: 'Dumbbell Reverse Lunge to Single-Arm Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.75, 0.12, 0.7], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 4.75, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 4.75,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right')],
  keyFrames: [0.2, 1.85, 3.42, 4.75],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'params.uR<0.001' }],
    straight: [{ j: 'knee.left', min: 172, when: 'params.uR<0.001&&params.down<0.001' }, { j: 'knee.right', min: 172, when: 'params.uR<0.001&&params.down<0.001' }],
    allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

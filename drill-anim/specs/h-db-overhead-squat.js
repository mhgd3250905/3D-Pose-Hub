// h-db-overhead-squat 哑铃过头深蹲 (dumbbell overhead squat, two light dumbbells) · fitness-r14 batch 6 (qua, 2026-12-06, branch qua/fitness-r14).
// Standing, feet about shoulder-width, toes turned out a little, a dumbbell in each hand pressed overhead with the elbows locked (palms
// turned forward and in). Keeping the arms locked overhead and the chest as upright as possible, squat down until the thighs are about
// parallel to the floor, then stand back up until the knees are straight. 2 reps in 8 s: 0.4 s still, 1.6 s down, 0.3 s pause, 1.3 s up,
// 0.4 s still per 4.0 s rep; first frame = last frame.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver: the squat body of h-db-squat-press
// (ankles fixed, feet turned out HD deg, knee poles far ahead along the feet, pelvis position and trunk lean eased between STAND and
// BOTTOM on the squat progress q), with a smaller forward lean at the bottom (more upright chest). Arms: the h-db-squat-press overhead
// lockout (chest frame, press progress p = 1, palms turned PR deg toward the front), rotated back about the chest X axis by AK * lean so
// the locked arms stay close to vertical over the feet while the chest leans; elbow (interior) E_TOP; hub elbowTwist = the h-db-squat-press
// value at the top. Dumbbells: the two-hand grip set-up of h-db-squat-press (v5.grip right + v5.grip2 left, plate 40 mm, 0.30 m).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, lerp, rotV } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
export const CAL = { ANK: [0.14, 0.084, 0.05], HD: 20,
  STAND: { P: [0, 0.9535, 0.004], lean: 0 }, BOTTOM: { P: [0, 0.49, -0.19], lean: 28 },
  A_TOP: [0.10, 1, 0.03], E_TOP: 176, PR: 60, AK: 0.7, ETW: 1.1, PRES1: 12,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const qOf = t => { t = loc(t); return t < 2.15 ? seg(t, 0.4, 2.0) : 1 - seg(t, 2.3, 3.6); };
const D2R = Math.PI / 180;
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
const lean = t => CAL.STAND.lean + (CAL.BOTTOM.lean - CAL.STAND.lean) * qOf(t);
function arm(t, s) {
  const g = sg(s), back = -CAL.AK * lean(t), X = [1, 0, 0];
  const a0 = nrm([g * CAL.A_TOP[0], CAL.A_TOP[1], CAL.A_TOP[2]]), e = CAL.E_TOP;
  const b0 = nrm(sub([0, 1, 0], mul(a0, a0[1])));
  const be = (180 - e) * D2R, F0 = add(mul(a0, Math.cos(be)), mul(b0, Math.sin(be)));
  const th = CAL.PR * D2R, n00 = [-g * Math.cos(th), 0, Math.sin(th)];
  const a = rotV(a0, X, back), F = rotV(F0, X, back), nk = rotV(n00, X, back);
  const n = nrm(sub(nk, mul(F, dot(nk, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.02 ? mul(nrm(perp), -0.3) : mul(nrm([g, 0, -0.3]), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, elbow: e, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// hub elbowTwist: the h-db-squat-press compensation at the top (f = 180 - elbow, -side * ETW * f * (1 - 0.0025 f) + side * PRES(1))
const etw = s => { const f = 180 - CAL.E_TOP; return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f) + sg(s) * CAL.PRES1).toFixed(3); };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole),
  ...(CAL.ETW ? { elbowTwist: () => etw(s) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
const pel = t => lerp(CAL.STAND.P, CAL.BOTTOM.P, qOf(t));
const P = build(DUR, {
  pelvis: t => r4(pel(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +lean(t).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: t => qOf(t) });
export const probe = { qOf, arm, pel, lean };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-overhead-squat', name: '哑铃过头深蹲', nameEn: 'Dumbbell Overhead Squat',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'deltoids', 'upper-traps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.12, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.15, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.15,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.2, 1.2, 2.15, 3.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

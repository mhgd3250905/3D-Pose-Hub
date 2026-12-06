// h-db-squat-curl 哑铃深蹲接弯举 (dumbbell squat to curl, two dumbbells) · fitness-r14 batch 15 (Hark r28, 2026-12-06, branch hark/fitness-r14).
// Standing, feet about shoulder-width, toes turned out a little, a dumbbell in each hand hanging at the sides, arms straight
// (elbow >= 172), palms facing in. 1) Squat down until the thighs are about level, heels down, knees over the toes, the arms
// hanging straight down beside the legs (dumbbells outside the knees); 2) stand back up to straight knees; 3) curl both dumbbells
// up toward the shoulders, the forearms turning palm-up on the way (palms face forward, then up, then toward the shoulders);
// 4) lower slowly back to long arms at the sides, palms facing in again. Elbows stay by the ribs, no swing.
// 2 reps in 10 s, 5.0 s per rep: 0.25 still, 1.1 down, 0.15 bottom, 0.95 up, 0.1 still, 0.8 curl, 0.2 top, 1.05 lower, 0.4 still.
// Closed form on the training-human-v3-armfix rest (no solver), body and feet as h-db-squat-press (qua/fitness-r14): pelvis position
// and pelvis pitch ease between STAND and BOTTOM from the squat progress q; ankles fixed, feet turned out HD deg, knee poles far
// ahead along each foot (knee bends in the toe plane, as h-squat-lfx1); leg IK puts the knees.
// Arms in the chest frame (chest = pelvis pitch, waist 0). Squat leg (c = 0): the hanging arm direction is set in the WORLD
// (straight down, opening out by ABQ * q so the dumbbells pass outside the knees) and brought into the chest frame by the inverse
// pelvis pitch, so the arms stay vertical while the trunk leans. Curl leg (q = 0, trunk upright): upper arm A_HANG -> A_CURL,
// elbow E_HANG -> E_CURL on the curl progress c, palm normal from medial (palms in) to the supinated normal cross(F, +X) in the
// first SUP of the curl. Hand frame / v5 grip / dumbbell / hub elbowTwist formula as h-db-curl-to-press (qua/fitness-r14);
// curl residual table CRES re-read for the supinated curl.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, lerp, slerpV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { ANK: [0.14, 0.084, 0.05], HD: 20,
  STAND: { P: [0, 0.9535, 0.004], lean: 0 }, BOTTOM: { P: [0, 0.52, -0.175], lean: 34 },
  A_HANG: [0.07, -1, 0.04], E_HANG: 175, ABQ: 0.22, FZQ: 0.0,
  A_CURL: [0.07, -1, 0.14], E_CURL: 52, SUP: 0.4,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const qOf = t => { t = loc(t); return t < 1.4 ? seg(t, 0.25, 1.35) : 1 - seg(t, 1.5, 2.45); };
export const cOf = t => { t = loc(t); return t < 3.45 ? seg(t, 2.55, 3.35) : 1 - seg(t, 3.55, 4.6); };
export const pOf = t => 0;
const D2R = Math.PI / 180;
const lean = t => CAL.STAND.lean + (CAL.BOTTOM.lean - CAL.STAND.lean) * qOf(t);
// world -> chest (inverse of the pelvis pitch about +X: chest up [0,1,0] -> world [0, cos, sin])
const toChest = (w, L) => { const c = Math.cos(L * D2R), s = Math.sin(L * D2R); return [w[0], w[1] * c + w[2] * s, -w[1] * s + w[2] * c]; };
export const elbowIn = t => CAL.E_HANG + (CAL.E_CURL - CAL.E_HANG) * cOf(t);
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function arm(t, s) {
  const g = sg(s), q = qOf(t), c = cOf(t), L = lean(t);
  const mir = v => nrm([g * v[0], v[1], v[2]]);
  const a = c > 0 ? slerpV(mir(CAL.A_HANG), mir(CAL.A_CURL), c)
    : nrm(toChest(nrm([g * (CAL.A_HANG[0] + CAL.ABQ * q), -1, CAL.A_HANG[2] + CAL.FZQ * q]), L));
  const e = elbowIn(t);
  // forearm: in the plane of a and the chest forward axis, bent (180 - e) from a toward the front (curl)
  const fw = nrm(sub([0, 0, 1], mul(a, a[2])));
  const be = (180 - e) * D2R, F = add(mul(a, Math.cos(be)), mul(fw, Math.sin(be)));
  const med = [-g, 0, 0], sup = cross(F, [1, 0, 0]);
  const sv = Math.min(1, c / CAL.SUP), n0 = slerpV(med, sup, ez(sv));
  const n = nrm(sub(n0, mul(F, dot(n0, F))));
  const S = REST.shoulder(s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const perp = sub(F, mul(a, dot(F, a))), pl = Math.hypot(...perp);
  const pole = add(E, pl > 0.05 ? mul(nrm(perp), -0.3) : mul(nrm([g * 0.3, 0, -1]), 0.3));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { a, F, n, E, W, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// hub elbowTwist forearm-roll compensation (h-db-curl-to-press formula -side * ETW * f * (1 - 0.0025 f), f = 180 - elbow interior)
// plus a residual table on the curl progress c (read from a metrics-only probe of the bare formula, right arm)
export const CRES = [[0, -7.2], [0.6, -6.8], [1, -28.1]];
const tab = (T, x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, u] = T[i - 1], [c, v] = T[i]; return u + (v - u) * (x - a) / (c - a); } return T[T.length - 1][1]; };
const etw = (t, s) => { const f = 180 - elbowIn(t); return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f) + sg(s) * tab(CRES, cOf(t))).toFixed(3); };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole),
  ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}) });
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
}, { drive: t => Math.max(qOf(t), cOf(t)) });
export const probe = { qOf, cOf, pOf, arm, pel, lean, elbowIn };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-squat-curl', name: '哑铃深蹲接弯举', nameEn: 'Dumbbell Squat to Curl',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'biceps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.12, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 3.45, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.42,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.1, 1.42, 2.5, 3.45],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

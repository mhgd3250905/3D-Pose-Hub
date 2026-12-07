// h-db-curl-to-press 哑铃弯举接推举 (dumbbell curl to press, two dumbbells) · fitness-r14 batch 9 (qua, 2026-12-06, branch qua/fitness-r14).
// Standing tall, feet about hip-to-shoulder width, a dumbbell in each hand hanging at the sides, arms straight (elbow >= 172), palms
// facing in (hammer grip). 1) Hammer-curl both dumbbells up to the front of the shoulders (rack, palms facing, elbows in front);
// 2) press straight up overhead to locked elbows (>= 172), the wrists turning the palms about 60 deg toward the front on the way up;
// 3) lower back to the rack (palms facing again); 4) uncurl back down to the sides, arms straight. Body still, no knee drive.
// 2 reps in 10 s, 5.0 s per rep: 0.25 still, 0.95 curl, 0.15 rack, 0.95 press, 0.3 top, 0.95 lower, 0.15 rack, 1.05 uncurl, 0.25 still
// (compound rep, see v3-text training note).
// Closed form on the training-human-v3-armfix rest (no solver). Body = the h-db-squat-press STAND pose held still (ankles fixed, knee 174.4).
// Arms in the chest frame: curl progress c moves the upper arm a from A_HANG (down, a little out and forward) to A_RACK and the elbow
// E_HANG -> E_RACK; press progress p then runs the h-db-squat-press round-2 path (A_RACK -> A_MID -> A_TOP Bezier, elbow on the EK/EX curve,
// palm turning PR deg toward the front) with its hub elbowTwist formula + PRES residual table; the curl leg adds its own measured table CRES.
// Dumbbells: two-hand grip set-up of h-db-squat-press (v5.grip right + grip2 left, plate 40 mm, 0.30 m).
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, lerp, slerpV } from './_fb3h-body.mjs';

const DUR = 10, REP = 5;
export const CAL = { ANK: [0.14, 0.084, 0.05], HD: 12,
  A_HANG: [0.07, -1, 0.06], E_HANG: 175,
  STAND: { P: [0, 0.9535, 0.004], lean: 0 }, BOTTOM: { P: [0, 0.49, -0.19], lean: 36 },
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const qOf = t => 0;
export const cOf = t => { t = loc(t); return t < 2.5 ? seg(t, 0.25, 1.2) : 1 - seg(t, 3.7, 4.75); };
export const pOf = t => { t = loc(t); return t < 2.5 ? seg(t, 1.35, 2.3) : 1 - seg(t, 2.6, 3.55); };
const D2R = Math.PI / 180;
export const elbowIn = t => { const p = pOf(t); return p > 0 ? CAL.E_RACK + (CAL.E_TOP - CAL.E_RACK) * Math.pow(Math.max(0, (p - CAL.EK) / (1 - CAL.EK)), CAL.EX) : CAL.E_HANG + (CAL.E_RACK - CAL.E_HANG) * cOf(t); };
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function arm(t, s) {
  const g = sg(s), p = pOf(t);
  const mir = v => nrm([g * v[0], v[1], v[2]]);
  const c = cOf(t);
  const a = p > 0 ? slerpV(slerpV(mir(CAL.A_RACK), mir(CAL.A_MID), p), slerpV(mir(CAL.A_MID), mir(CAL.A_TOP), p), p) : slerpV(mir(CAL.A_HANG), mir(CAL.A_RACK), c), e = elbowIn(t);
  // forearm: in the plane of a and the chest up axis, bent (180 - e) from a toward up (overhead: a little toward the midline)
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
// r14 retry (qua, 2026-12-06): hub elbowTwist forearm-roll compensation (h-db-bent-over-row / h-band-bent-over-row formula,
// -side * ETW * f * (1 - 0.0025 f), f = 180 - elbow interior angle): b7 round 3 read V5 elbow twist 96 deg in the rack (elbow 54).

// round 2: round 1 (formula only) fixed the rack (twist 1.4 deg, pinch 0.89) but over-rolled once the press starts (twist -29 deg,
// pinch 0.811 at elbow 126 deg): take back the residual it read, as a table on the press progress p
const PRES = [[0, 0], [0.1, 18], [0.2, 28], [0.35, 30], [0.8, 29], [0.9, 22], [1, 12]];
const pres = p => { for (let i = 1; i < PRES.length; i++) if (p <= PRES[i][0]) { const [a, u] = PRES[i - 1], [c, v] = PRES[i]; return u + (v - u) * (p - a) / (c - a); } return PRES[PRES.length - 1][1]; };
// curl leg (p = 0): residual table on the curl progress c = V5 elbow twist read (right arm) by a metrics-only probe of the bare formula
const CRES = [[0, -5.7], [0.064, -1.9], [0.30, 7.3], [0.62, 11.0], [0.895, 4.4], [1, 0]];
const tab = (T, x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, u] = T[i - 1], [c, v] = T[i]; return u + (v - u) * (x - a) / (c - a); } return T[T.length - 1][1]; };
const etw = (t, s) => { const f = 180 - elbowIn(t), p = pOf(t); return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f) + sg(s) * (p > 0 ? pres(p) : tab(CRES, cOf(t)))).toFixed(3); };
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole),
  ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
const pel = t => lerp(CAL.STAND.P, CAL.BOTTOM.P, qOf(t)), lean = t => CAL.STAND.lean + (CAL.BOTTOM.lean - CAL.STAND.lean) * qOf(t);
const P = build(DUR, {
  pelvis: t => r4(pel(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +lean(t).toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive: t => Math.max(cOf(t) * 0.6, pOf(t)) });
export const probe = { qOf, cOf, pOf, arm, pel, lean, elbowIn };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-curl-to-press', name: '哑铃弯举接推举', nameEn: 'Dumbbell Curl to Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['biceps', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.12, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.45, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.45,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.1, 0.75, 1.27, 2.45],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

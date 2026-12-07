// h-db-squat-press 哑铃深蹲推举 (dumbbell squat to press, two light dumbbells) · fitness-b7 (Hark, 2026-12-04, branch qua/fitness-b7-hark).
// Standing, feet about shoulder-width, toes turned out a little, a dumbbell in each hand racked at the front of the shoulders, palms
// facing each other (handles front to back). 1) Squat down until the thighs are about parallel to the floor, heels down, knees tracking
// over the toes; 2) stand back up until the knees are straight; 3) keep going into an overhead press until the elbows are straight, the
// dumbbells right above the shoulders; 4) lower the dumbbells back to the shoulders. No jump, head and neck neutral. 2 reps in 12 s:
// 0.4 s still, 1.5 s down, 0.2 s pause, 1.4 s up, 1.0 s press, 0.3 s hold, 1.0 s lower, 0.2 s still per 6 s rep.
// Closed form on the training-human-v3-armfix rest (drill-anim/specs/_home-armfix-r1.mjs), no solver (as h-cross-legged-sit-to-stand,
// fitness-b5): pelvis position and pelvis pitch (forward lean of the whole trunk, rigid with the head: neck neutral) ease between STAND
// and BOTTOM from the squat progress q; ankles fixed on the floor, feet turned out HD deg, each knee pole a fixed world point far ahead
// along its foot (knee bends in the toe plane, as h-squat-lfx1); leg IK puts the knees.
// Arms ride in the chest frame, from the press progress p (0..1): upper arm a on a spherical quadratic Bezier A_RACK -> A_MID -> A_TOP
// (the elbows swing out and up toward the sides first, then the arms straighten overhead), elbow (interior) E_RACK -> E_TOP on
// ((p - EK) / (1 - EK))^EX, so the elbow opens mostly once the upper arm is out to the side (the V5 elbow pinches at 115-150 deg
// while the upper arm is still rolled in from the rack); forearm F in the plane of a and up; palm n: medial (palms facing each other, handles front to back) in the rack, turning PR deg toward the front
// over the press, made perpendicular to F. Dumbbells: the two-hand grip set-up of h-db-cuban-press (fitness-b5) / h-db-arnold-press (fitness-b6): recipe hands native,
// v5.grip right + v5.grip2 left, a spec dumbbell on each hand's grip channel (plate 40 mm, 0.30 m).
// Hand bone frame from F and n as h-db-cuban-press (right local -X -> F, left local +X -> F, local -Y -> n).
// r14 retry (qua/fitness-r14, 2026-12-06), 3 rounds max: see the ETW block above `hand`.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, lerp, slerpV } from './_fb3h-body.mjs';

const DUR = 12, REP = 6;
export const CAL = { ANK: [0.14, 0.084, 0.05], HD: 20,
  STAND: { P: [0, 0.9535, 0.004], lean: 0 }, BOTTOM: { P: [0, 0.49, -0.19], lean: 36 },
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const qOf = t => { t = loc(t); return t < 2.0 ? seg(t, 0.4, 1.9) : 1 - seg(t, 2.1, 3.5); };
export const pOf = t => { t = loc(t); return t < 4.65 ? seg(t, 3.5, 4.5) : 1 - seg(t, 4.8, 5.8); };
const D2R = Math.PI / 180;
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
function arm(t, s) {
  const g = sg(s), p = pOf(t);
  const mir = v => nrm([g * v[0], v[1], v[2]]);
  const a = slerpV(slerpV(mir(CAL.A_RACK), mir(CAL.A_MID), p), slerpV(mir(CAL.A_MID), mir(CAL.A_TOP), p), p), e = CAL.E_RACK + (CAL.E_TOP - CAL.E_RACK) * Math.pow(Math.max(0, (p - CAL.EK) / (1 - CAL.EK)), CAL.EX);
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
export const elbowIn = t => CAL.E_RACK + (CAL.E_TOP - CAL.E_RACK) * Math.pow(Math.max(0, (pOf(t) - CAL.EK) / (1 - CAL.EK)), CAL.EX);
// round 2: round 1 (formula only) fixed the rack (twist 1.4 deg, pinch 0.89) but over-rolled once the press starts (twist -29 deg,
// pinch 0.811 at elbow 126 deg): take back the residual it read, as a table on the press progress p
const PRES = [[0, 0], [0.1, 18], [0.2, 28], [0.35, 30], [0.8, 29], [0.9, 22], [1, 12]];
const pres = p => { for (let i = 1; i < PRES.length; i++) if (p <= PRES[i][0]) { const [a, u] = PRES[i - 1], [c, v] = PRES[i]; return u + (v - u) * (p - a) / (c - a); } return PRES[PRES.length - 1][1]; };
const etw = (t, s) => { const f = 180 - elbowIn(t); return +(-sg(s) * CAL.ETW * f * (1 - 0.0025 * f) + sg(s) * pres(pOf(t))).toFixed(3); };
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
}, { drive: t => Math.max(qOf(t), pOf(t)) });
export const probe = { qOf, pOf, arm, pel, lean };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-squat-press', name: '哑铃深蹲推举', nameEn: 'Dumbbell Squat to Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.55, 0.12, 0.83], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 4.6, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.2, 2.0, 3.5, 4.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

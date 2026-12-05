// h-db-z-press 坐地哑铃推举 (dumbbell Z press) · fitness-r14 batch 4 (qua, 2026-12-06, branch qua/fitness-r14).
// Sitting on a mat, legs straight out in front and together (knees >= 172 deg), heels on the mat, toes up, trunk upright (no lean
// back, no back support). A dumbbell in each hand at the front of the shoulders, palms facing each other; press straight up until the
// elbows lock (>= 172 deg) with the dumbbells over the shoulders, then lower back to the shoulders. 2 reps in 7 s: 0.3 s rack,
// 1.2 s press, 0.4 s top, 1.3 s lower, 0.3 s rack per 3.5 s rep. Not standing (h-db-press), not on a chair with a back
// (h-chair-seated-db-shoulder-press).
// Body: long sit, closed form, no solver (seat set-up of h-floor-seated-twist, fitness-b11: pelvis at PY with the sit bones on the
// mat; ankles fixed on the mat so the knees are straight, toes up, knee poles up). Pelvis and chest upright (no tilt).
// Arms: the rack -> overhead arm of h-db-squat-press (qua/fitness-r14 @d85bb2b5, round 2) unchanged in the chest frame, driven by the
// press progress p only: upper arm on a spherical Bezier A_RACK -> A_MID -> A_TOP, elbow E_RACK -> E_TOP, palms medial in the rack
// turning PR deg toward the front over the press; hub elbowTwist compensation (formula + residual table PRES) as there.
// Dumbbells: v5.grip right + v5.grip2 left, a spec dumbbell on each grip channel (plate 40 mm, 0.30 m), as h-db-squat-press.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';

const DUR = 7, REP = 3.5, D2R = Math.PI / 180;
// round 2: round 1 (PY 0.115, ankle z 0.80) read knees 153.6 deg and the backs of the thighs 6.5 mm into the mat: ankles 22 mm further
// forward (knee ~175 deg), pelvis 6 mm up, ankles 2.5 mm down (heels read 2.8 mm above the mat)
// round 3: round 2 overshot (ankle past the straight-leg reach: knee 179.9, 37 solver-warning frames) and the backs of the thighs still
// went 12.5 mm into the mat (hip joints 73 mm up): hip joints 86 mm up (PY 0.134, the seat height of h-band-row), ankle z solved for
// knee 174 deg from the engine hip position (0.8205), ankles 5 mm up (calves read 4.9 mm into the mat)
export const CAL = { PY: 0.134, ANK: [0.065, 0.0775, 0.8205], TOE: -70,
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const pOf = t => { t = loc(t); return t < 1.7 ? seg(t, 0.3, 1.5) : 1 - seg(t, 1.9, 3.2); };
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
const hand = s => ({ mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal), poleUp: t => r4(arm(t, s).pole),
  ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]]), rot: [[[1, 0, 0], CAL.TOE]], pole: r4([sg(s) * (CAL.ANK[0] + 0.02), 1.0, 0.4]) });
const P = build(DUR, {
  pelvis: [0, CAL.PY, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { press: pOf });
export const probe = { pOf, arm, elbowIn };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-z-press', name: '坐地哑铃推举', nameEn: 'Dumbbell Z Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps', 'abs'], side: 'both', pulseTrack: 'press', pulseBase: 0.3 },
  camera: { dir: [-0.75, 0.15, 0.65], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 },
  stillAt: 1.6,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0, 0, 0.35], size: [0.84, 1.85, 0.006] }, dbProp('right'), dbProp('left')],
  keyFrames: [0.15, 0.9, 1.6, 2.6],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172, when: 'always' }, { j: 'knee.right', min: 172, when: 'always' }],
    allowContact: [],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

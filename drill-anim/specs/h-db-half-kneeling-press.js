// h-db-half-kneeling-press 单膝跪姿单臂哑铃推举 (half-kneeling single-arm dumbbell press) · fitness-r14 batch 5 (qua, 2026-12-06,
// branch qua/fitness-r14).
// Half kneeling on a mat: the front (left) foot flat with the knee at about 90 deg, the back (right) knee, shin and instep on the
// mat. The hand on the same side as the kneeling knee (right) holds a dumbbell at the front of the shoulder, palm in; press it
// straight up until the elbow locks (>= 172 deg) with the dumbbell over the shoulder, then lower it back to the shoulder. The trunk
// stays tall with no side lean; the other arm hangs relaxed at the side. Unilateral: right hand / right knee down is shown (the
// app mirrors for the other side). 2 reps in 7 s: 0.3 s rack, 1.2 s press, 0.4 s top, 1.3 s lower, 0.3 s rack per 3.5 s rep.
// Not the angled landmine press (deltoids-C), not the standing two-hand press (h-db-press), not the seated two-hand Z press
// (h-db-z-press).
// Body: closed form, no solver; the static half-kneeling stance of h-half-kneeling-overhead-reach (fitness-b11, half B: right knee
// down / left foot front; pelvis tilt TILT counter-rotated in the chest so the trunk is upright; kneeling point, ankle height and
// instep rotation of h-tall-kneeling-hip-hinge). Frame: front +X, up +Y, body left -Z.
// Pressing arm: the rack -> overhead arm of h-db-z-press (= h-db-squat-press round 2) in the chest frame, right side only, with its
// hub elbowTwist compensation (formula + residual table PRES), driven by the press progress p.
// Free (left) arm: hangs relaxed at the side (world wrist), elbow nearly straight, palm toward the body.
// Dumbbell: v5.grip right, a spec dumbbell on the grip channel (plate 40 mm, 0.30 m), as h-db-z-press.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, dot, cross, lerp, ez, slerpV, bodyX, midJoint } from './_fb3h-body.mjs';

const DUR = 7, REP = 3.5, D2R = Math.PI / 180;
export const CAL = { KX: 0.05, KY: 0.054, AY: 0.036, FOOT: 161.8, TILT: 6, FX: 0.45, FY: 0.084, FW: 0.12,
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1, HX: 0.04, HZ: 0.2, HL: 0.47 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
export const pOf = t => { t = loc(t); return t < 1.7 ? seg(t, 0.3, 1.5) : 1 - seg(t, 1.9, 3.2); };
// ---- half-kneeling body (right knee down, left foot front), static
const kneeOf = s => [CAL.KX, CAL.KY, -sg(s) * 0.0815];
const H = { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], CAL.TILT]] };
const WAIST = [[[0, 0, 1], -CAL.TILT]];
const X0 = bodyX([0, 0, 0], H, WAIST);
export const PELVIS = r4(sub(add(kneeOf('right'), [0, TH, 0]), X0.hip('right')));
const X = bodyX(PELVIS, H, WAIST);
const kneelAnk = s => { const K = kneeOf(s); const dx = Math.sqrt(SH * SH - (CAL.KY - CAL.AY) ** 2); return [K[0] - dx, CAL.AY, K[2]]; };
const frontAnk = s => [CAL.FX, CAL.FY, -sg(s) * CAL.FW];
const ANK = { right: kneelAnk('right'), left: frontAnk('left') };
const PITCH = { right: CAL.FOOT, left: 0 };
// ---- pressing (right) arm, chest frame (h-db-z-press)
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
// ---- free (left) arm hanging relaxed at the side (round 2: round 1 rested the hand on the front thigh: hand / forearm 43 / 29 mm into
// the thigh and V5 elbow twist 59 deg, V5 elbow pinch 0.795): world wrist below the shoulder, a little out (HZ) and forward (HX),
// elbow nearly straight, elbow pointing back, palm facing the body (+Z)
const SLW = X.shoulder('left');
const LW = add(SLW, mul(nrm([CAL.HX, -1, -CAL.HZ]), CAL.HL));
const LK = null;
const leftHand = { mode: 'free', frame: 'world', relax: 0, wrist: r4(LW), finger: r4(nrm([0.03, -1, -0.02])), normal: [0, 0, 1], pole: r4(add(lerp(SLW, LW, 0.5), [-0.4, 0, -0.05])) };
const P = build(DUR, {
  pelvis: PELVIS, hips: H,
  chest: { waist: WAIST },
  hands: { left: leftHand,
    right: { mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(arm(t, 'right').W), finger: t => r4(arm(t, 'right').finger), normal: t => r4(arm(t, 'right').normal),
      poleUp: t => r4(arm(t, 'right').pole), elbowTwist: t => etw(t, 'right') } },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4(ANK[s]),
    rot: [[[1, 0, 0], PITCH[s]], [[0, 1, 0], 90]], pole: r4([0.95, 0.25, -sg(s) * 0.09]) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { press: pOf });
export const probe = { pOf, arm, elbowIn, PELVIS, X, LK, LW, ANK };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-half-kneeling-press', name: '单膝跪姿单臂哑铃推举', nameEn: 'Half-Kneeling Single-Arm Dumbbell Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'triceps', 'abs'], side: 'right', pulseTrack: 'press', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 1.6,
  shadow: { joints: ['leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [0, 0, 0] }, dbProp('right')],
  keyFrames: [0.15, 0.9, 1.6, 2.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [],
    allowContact: ['thighL|shinL', 'thighR|shinR'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

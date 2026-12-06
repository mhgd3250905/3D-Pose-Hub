// h-db-sit-up-press 哑铃仰卧起坐接推举 (Dumbbell Sit-Up to Overhead Press) · fitness-r14 第二路 (Hark hark-r39, 2026-12-06, branch hark/fitness-r14-l2).
// Supine on the mat, knees bent, feet flat hip-width (body, feet and sit-up curl of h-sit-up: head -X, face +Y, body left -Z),
// a dumbbell in each hand racked at the front of the shoulders, palms facing each other. 1) Curl up to sitting (rib cage first,
// then the hips) until the trunk is close to vertical, feet stay flat; 2) settle, press both dumbbells straight overhead until the
// elbows are straight; 3) bend the elbows and bring the dumbbells back to the shoulders; 4) roll back down slowly to lying flat.
// One rep per 7.5 s loop: 0.3 lie / 1.6 up / 0.2 settle / 1.2 press / 0.4 top / 1.2 lower / 0.2 settle / 2.0 down / 0.4 lie.
// Body: h-sit-up unchanged (pelvis path, hip pitch HIP 68, waist curl), driven by the sit-up progress u only (arms move with the chest).
// Arms: the rack -> overhead arm of h-db-z-press (qua/fitness-r14) unchanged in the chest frame (upper arm on a spherical Bezier
// A_RACK -> A_MID -> A_TOP, elbow E_RACK -> E_TOP, palms medial turning PR deg over the press, hub elbowTwist formula + residual table
// PRES), driven by the press progress p only; p = 0 for the whole sit-up and roll-down, so the dumbbells ride at the shoulders.
// Dumbbells: v5.grip right + v5.grip2 left, a spec dumbbell on each grip channel (plate 40 mm, 0.30 m), as h-db-z-press.
import { build, REST, UA, FA, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, ez, slerpV } from './_fb3h-body.mjs';

const DUR = 7.5, D2R = Math.PI / 180;
export const CAL = { HIP: 68, PX: 0.0, PY: 0.12, DX: 0, DY: -0.009, CURL0: 2, CURL1: 26, CURL2: 16,
  A_RACK: [0.10, -1, 0.24], E_RACK: 54, A_MID: [0.85, 0.1, 0.5], A_TOP: [0.10, 1, 0.03], E_TOP: 175, PR: 60, EK: 0.25, EX: 1.6,
  DBZ: -0.006, CX: -0.09564, CY: -0.02992, ETW: 1.1 };
const lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// sit-up progress (linear, shaped below as in h-sit-up), press progress (eased)
export const uLin = t => t < 4.0 ? lin(t, 0.3, 1.9) : 1 - lin(t, 5.1, 7.1);
export const pOf = t => t < 3.5 ? ez(lin(t, 2.1, 3.3)) : 1 - ez(lin(t, 3.7, 4.9));
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const cu = t => sm(uLin(t) / 0.35), hu = t => sm((uLin(t) - 0.12) / 0.88);
const curl = t => -(CAL.CURL0 + CAL.CURL1 * cu(t) - CAL.CURL2 * hu(t));
const hipRot = t => -(4 + CAL.HIP * hu(t));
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
const P = build(DUR, {
  pelvis: t => r4([CAL.PX + CAL.DX * hu(t), CAL.PY + CAL.DY * hu(t) + 0.035 * cu(t) * (1 - hu(t)) ** 2 + 0.020 * (4 * hu(t) * (1 - hu(t))) ** 2, 0]),
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], t => +hipRot(t).toFixed(3)]] },
  chest: { waist: [[[0, 0, 1], t => +curl(t).toFixed(3)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.60, -0.105], heading: 90, pitch: 0, pole: [0.45, 1.0, -0.13] },
    right: { mode: 'floor', at: [0.60, 0.105], heading: 90, pitch: 0, pole: [0.45, 1.0, 0.13] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { up: t => uLin(t), press: pOf, drive: t => Math.max(hu(t), pOf(t)) });
export const probe = { uLin, pOf, cu, hu, arm, elbowIn };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: 0.30, plate: 0.040, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-sit-up-press', name: '哑铃仰卧起坐接推举', nameEn: 'Dumbbell Sit-Up to Overhead Press',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'deltoids', 'triceps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow'], pad: 0.13, k: 1, drift: 0, at: 3.5, fitTimeline: true },
  frame: { mode: 'fit', width: 860, height: 820, cx: 512, cy: 530 },
  stillAt: 3.5,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.15, 2.0, 3.5, 6.1],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.press>0.99' }, { j: 'elbow.right', min: 172, when: 'params.press>0.99' }],
    allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

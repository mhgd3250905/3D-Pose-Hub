// h-db-hang-clean 双哑铃悬垂翻 (dumbbell hang clean, two dumbbells) · fitness-r14 batch 6 (qua, 2026-12-06, branch qua/fitness-r14).
// Standing, a dumbbell in each hand hanging in front of the thighs (palms facing the thighs, handles side to side). 1) Soften the knees and
// hinge (hips back, back flat) until the dumbbells sit just above the knees (the hang); 2) drive the hips and knees straight fast, the
// dumbbells rising close to the body, elbows high and out; 3) turn the elbows over to the front and catch the dumbbells at the front of the
// shoulders (rack: elbows forward, palms facing each other) while dipping into a short knee bend to absorb; 4) stand tall (knees straight),
// then lower the dumbbells back to the thighs. 2 reps in 8 s (one rep 4.0 s); first frame = last frame.
// Closed form on the training-human-v3-armfix rest, no solver (as h-db-single-arm-snatch / h-db-squat-press): pelvis position and trunk
// lean (rigid with the head) = STAND + q (HANG - STAND) + c (DIP - STAND), q = hinge progress, c = catch dip; ankles fixed, feet turned out
// HD deg, knee poles far ahead along the feet. Arms in WORLD coordinates from keyframes of upper-arm direction a, forearm direction F and
// palm normal n (each slerped, cosine ease; left-side coords mirrored with the side sign), W = S + UA a + FA F, hand frame from F and n
// (as h-db-single-arm-snatch). Dumbbells: the two-hand grip set-up of h-db-squat-press (v5.grip right + v5.grip2 left, a spec dumbbell on
// each hand's grip channel, plate 40 mm, 0.28 m). Grip turns: palms back (handles side to side) at the thighs and the hang, knuckles forward
// in the pull, palms facing each other (handles front to back) in the rack.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, TH, SH, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, ez, lerp, slerpV } from './_fb3h-body.mjs';
import { D2R } from './_fr14q.mjs';

const DUR = 8, REP = 4;
export const CAL = { ANK: [0.13, 0.084, 0.04], HD: 12,
  STAND: { P: [0, 0.9545, 0.0], lean: 0 }, HANG: { P: [0, 0.875, -0.15], lean: 38 }, DIP: { P: [0, 0.925, -0.03], lean: 5 },
  HANG_AT: [0.0, 0.10, 0.11], RACK_AT: [0, 0.01, 0.20],            // wrist target relative to the knee (left-side coords) at the hang: just above it, in front
  CX: -0.09564, CY: -0.02992, DBZ: -0.006, PLATE: 0.040, LEN: 0.28, ETW: 1, UAT: 0 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// hinge q: down 0.3-1.0, hold to 1.2, fast drive 1.2-1.5;  catch dip c: 1.6-1.8 down, 1.9-2.3 back up
export const qOf = t => { t = loc(t); return t < 1.1 ? seg(t, 0.3, 1.0) : 1 - seg(t, 1.2, 1.5); };
export const cOf = t => { t = loc(t); return t < 1.85 ? seg(t, 1.58, 1.8) : 1 - seg(t, 1.9, 2.35); };
const hipsAt = t => { const q = qOf(t), c = cOf(t), H = CAL.HANG, D = CAL.DIP, S = CAL.STAND;
  return { P: add(add(S.P, mul(sub(H.P, S.P), q)), mul(sub(D.P, S.P), c)), lean: S.lean + (H.lean - S.lean) * q + (D.lean - S.lean) * c }; };
const hipsOf = lean => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +lean.toFixed(3)]] });
const shoulderAt = (t, s) => { const h = hipsAt(t); return bodyX(r4(h.P), hipsOf(h.lean)).shoulder(s); };
const kneeAt = t => { const h = hipsAt(t), H = bodyX(r4(h.P), hipsOf(h.lean)).hip('left'), A = [CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]], hd = CAL.HD * D2R;
  return midJoint(H, A, TH, SH, add(A, [2 * Math.sin(hd), 0.5, 2 * Math.cos(hd)])); };
// the hang: the arm points from the shoulder to just above / in front of the knee, elbow nearly straight
const HG = nrm(sub(add(kneeAt(1.05), CAL.HANG_AT), shoulderAt(1.05, 'left')));
const THIGH = [[-0.03, -1, 0.27], [-0.06, -1, 0.42], [0, 0, -1]];   // standing: dumbbells in front of the thighs, palms back
// round 3: rack from a wrist target RACK_AT (relative to the standing shoulder: at shoulder height, in front of it) with the elbow toward a
// pole ahead and below (round 2 had the forearm vertical from an elbow 35 deg below level: wrists at nose height, dumbbells in front of the face)
const S0 = shoulderAt(2.45, 'left'), RW = add(S0, CAL.RACK_AT), RE = midJoint(S0, RW, UA, FA, add(S0, [0.03, -0.3, 0.6]));
const RACK = [nrm(sub(RE, S0)), nrm(sub(RW, RE)), [-1, 0, 0]];   // rack: elbows forward and down, forearm up, palms facing each other
const K = [
  // [t, a, F, n]
  [0.00, ...THIGH],
  [0.30, ...THIGH],
  [1.00, HG, nrm(add(HG, [0, 0, 0.05])), [0, 0, -1]],                // hang: dumbbells just above the knees
  [1.20, HG, nrm(add(HG, [0, 0, 0.05])), [0, 0, -1]],
  [1.42, [-0.02, -1, 0.24], [-0.05, -1, 0.38], [0, 0, -1]],            // hips open: arms long, dumbbells close to the thighs
  [1.58, [0.62, -0.05, 0.30], [-0.30, -1, 0.25], [0, 0, -1]],          // high pull: elbows high and out, forearms hanging, knuckles forward
  [1.70, [0.30, -0.35, 0.65], [-0.05, 0.80, 0.55], [-0.6, -1, 0.3]],  // turnover: elbows whip forward, forearms swing up
  [1.80, ...RACK],                                                   // catch in the rack (with the dip)
  [2.60, ...RACK],
  [3.10, [0.10, -1, 0.18], [0.05, -0.15, 1], [-0.5, -1, -0.2]],      // lowering: elbows down, forearms level, palms turning down
  [3.60, ...THIGH],
  [4.00, ...THIGH],
];
function keyAt(L, t) {
  t = loc(t);
  for (let i = 0; i < L.length - 1; i++) { const [ta, a0, f0, n0] = L[i], [tb, a1, f1, n1] = L[i + 1];
    if (t >= ta && t <= tb) { const u = ez((t - ta) / ((tb - ta) || 1)); return [slerpV(nrm(a0), nrm(a1), u), slerpV(nrm(f0), nrm(f1), u), slerpV(nrm(n0), nrm(n1), u)]; } }
  const l = L[L.length - 1]; return [nrm(l[1]), nrm(l[2]), nrm(l[3])];
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), mir = v => nrm([g * v[0], v[1], v[2]]);
  const [a0, F0, n0] = keyAt(K, t), a = mir(a0), F = mir(F0), nk = mir(n0);
  const S = shoulderAt(t, s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const n = nrm(sub(nk, mul(F, dot(nk, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const SW = nrm(sub(W, S)), d = sub(a, F), perp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(perp) > 1e-6 ? nrm(perp) : nrm([g, 0, -0.5]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  return { S, E, W, F, n, a, elbow, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// round 2: hub elbowTwist = minus the V5 elbow twist read without compensation (left arm, every 2nd frame of rep 1; rack +128..130 deg, V5 pinch 0.78 there);
// round 3: minus the residual read again after the lower rack (+10 deg in the rack)
const TW = [[0, -15.8], [0.067, -15.8], [0.133, -15.8], [0.2, -15.8], [0.267, -15.8], [0.333, -16.0], [0.4, -15.5], [0.467, -15.3], [0.533, -14.7], [0.6, -14.0], [0.667, -13.2], [0.733, -12.7], [0.8, -11.6], [0.867, -11.3], [0.933, -10.2], [1, -10.6], [1.067, -10.6], [1.133, -10.6], [1.2, -10.6], [1.267, -11.6], [1.333, -13.7], [1.4, -15.0], [1.467, -5.1], [1.533, 22.9], [1.6, 31.3], [1.667, -49.9], [1.733, -85.1], [1.8, -140.2], [1.867, -140.2], [1.933, -140.2], [2, -140.1], [2.067, -139.8], [2.133, -139.4], [2.2, -139.0], [2.267, -138.8], [2.333, -138.6], [2.4, -138.6], [2.467, -138.6], [2.533, -138.6], [2.6, -138.6], [2.667, -134.7], [2.733, -124.2], [2.8, -109.9], [2.867, -95.0], [2.933, -82.2], [3, -72.9], [3.067, -68.0], [3.133, -66.9], [3.2, -63.2], [3.267, -56.0], [3.333, -46.4], [3.4, -35.4], [3.467, -25.4], [3.533, -18.4], [3.6, -15.8], [3.667, -15.8], [3.733, -15.8], [3.8, -15.8], [3.867, -15.8], [3.933, -15.8], [4, -15.8]];
const twAt = t => { t = loc(t); for (let i = 1; i < TW.length; i++) if (t <= TW[i][0]) { const [a, u] = TW[i - 1], [b, v] = TW[i]; return u + (v - u) * (t - a) / ((b - a) || 1); } return TW[TW.length - 1][1]; };
const etw = (t, s) => +(sg(s) * CAL.ETW * twAt(t)).toFixed(3);
const bump = f => (f <= 15 || f >= 120) ? 0 : Math.sin(Math.PI * (f - 15) / 105);
// round 3: the mp4 read V5 pinch 0.808 at elbow 133 deg on the way into the high pull (elbow pit sideways, twist 0). An upper-arm roll
// bump UAT (hub upperArmTwist, h-db-single-arm-snatch round 3, mirrored per side) was tried at -30 (0.806) and +30 (0.795): no help, left off (UAT 0).
const uat = (t, s) => +(-sg(s) * CAL.UAT * bump(180 - arm(t, s).elbow)).toFixed(3);
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  pole: t => r4(arm(t, s).pole), ...(CAL.ETW ? { elbowTwist: t => etw(t, s) } : {}), ...(CAL.UAT ? { upperArmTwist: t => uat(t, s) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
// drive pulse: the hip drive, pull and catch (highlight pulse / cue points)
const drive = t => { t = loc(t); return t < 1.2 ? 0 : t < 1.6 ? seg(t, 1.2, 1.6) : t < 2.6 ? 1 : 1 - seg(t, 2.6, 3.6); };
const P = build(DUR, {
  pelvis: t => r4(hipsAt(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +hipsAt(t).lean.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive });
export const probe = { qOf, cOf, arm, hipsAt, shoulderAt, kneeAt };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
const dbProp = s => ({ type: 'dumbbell', length: CAL.LEN, plate: CAL.PLATE, attach: s + 'Hand', offset: [s === 'left' ? -CAL.CX : CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] });
export default {
  id: 'h-db-hang-clean', name: '双哑铃悬垂翻', nameEn: 'Dumbbell Hang Clean',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP }, grip2: { side: 'left', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'quadriceps', 'upper-traps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.12, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.4, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.4,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [dbProp('right'), dbProp('left')],
  keyFrames: [0.2, 1.1, 1.58, 2.4],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

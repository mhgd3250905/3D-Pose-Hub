// h-db-single-arm-snatch 单臂哑铃抓举 (single-arm dumbbell snatch) · fitness-r14 batch 3 (qua, 2026-12-06, branch qua/fitness-r14).
// Feet hip-width, one dumbbell in the right hand. 1) Hinge (hips back, knees bent, back flat) and lower the dumbbell between the feet to
// mid-shin; 2) drive the hips forward hard and pull the dumbbell up close to the front of the body, elbow high (high pull); 3) flip the
// wrist under (elbow drops in front, palm turns forward) and punch it straight overhead to a locked elbow; short hold; 4) lower it to the
// shoulder and back down to the hang. Right arm demonstrated, 2 reps in 8 s (one rep 4.0 s); the free left hand hangs, then opens out a
// little for balance during the drive. First frame = last frame.
// Closed form on the training-human-v3-armfix rest, no solver: pelvis and trunk lean (rigid with the head) ease between STAND and BOTTOM
// on the hinge progress q (ankles fixed, feet turned out HD deg, knee poles far ahead along the feet, as h-db-squat-press).
// Arms in WORLD coordinates from keyframes of upper-arm direction a, forearm direction F and palm normal n (each slerped, cosine ease):
// W = S + UA a + FA F, elbow pole from a - F, hand frame from F and n (as _fr14q armTo). The BOTTOM upper arm/forearm point from the
// shoulder at q = 1 to a point between the feet, so the dumbbell hangs straight down between them.
// Dumbbell: one-hand set-up of h-db-squat-press (recipe hands native, v5.grip right only, a spec dumbbell on the right hand's grip channel),
// plate 45 mm. Grip turns: neutral (handle front to back) at the hang / bottom, knuckles forward at the high pull, palm forward overhead.
// Frame: +Z front, +X = body left, floor y = 0.
import { build, REST, UA, FA, TH, SH, sg, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross, len, bodyX, midJoint, ez, lerp, slerpV } from './_fb3h-body.mjs';
import { D2R } from './_fr14q.mjs';

const DUR = 8, REP = 4;
export const CAL = { ANK: [0.16, 0.084, 0.04], HD: 15,
  STAND: { P: [0, 0.9525, 0.0], lean: 0 }, BOTTOM: { P: [0, 0.64, -0.24], lean: 58 },
  BOT_AT: [-0.01, 0.30, 0.10], KF_AT: [-0.08, -0.06, 0.27], SF_AT: [-0.01, 0.34, 0.36],   // wrist-line target between the feet (left-side coords: x toward the midline is -) at the bottom
  CX: -0.09564, CY: -0.02992, DBZ: -0.006, PLATE: 0.045, ETW: 1, UAT: -30 };
const seg = (t, a, b) => ez((t - a) / (b - a));
const loc = t => ((t % REP) + REP) % REP;
// hinge progress q: down 0.3-1.1, hold to 1.3, fast drive 1.3-1.75
export const qOf = t => { t = loc(t); return t < 1.2 ? seg(t, 0.3, 1.1) : 1 - seg(t, 1.3, 1.75); };
const hipsAt = t => { const q = qOf(t); return { P: lerp(CAL.STAND.P, CAL.BOTTOM.P, q), lean: CAL.STAND.lean + (CAL.BOTTOM.lean - CAL.STAND.lean) * q }; };
const hipsOf = lean => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], +lean.toFixed(3)]] });
const shoulderAt = (t, s) => { const h = hipsAt(t); return bodyX(r4(h.P), hipsOf(h.lean)).shoulder(s); };
// keyframes, left-side coordinates (lateral = +X); mirrored with the side sign
const SB = shoulderAt(1.2, 'left');
const BOT = nrm(sub(CAL.BOT_AT, SB));
// round 3: on the way down the hand passes in front of the knee (round 2 went straight from the hang to between the feet and cut
// through the front of the thigh, hand-thigh 47 mm at 0.8 s): wrist target KF_AT in front of the left-side knee at t = 0.75
const kneeAt = t => { const h = hipsAt(t), H = bodyX(r4(h.P), hipsOf(h.lean)).hip('left'), A = [CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]], hd = CAL.HD * D2R;
  return midJoint(H, A, TH, SH, add(A, [2 * Math.sin(hd), 0.5, 2 * Math.cos(hd)])); };
const KF = nrm(sub(add(kneeAt(0.75), CAL.KF_AT), shoulderAt(0.75, 'left')));
// then in front of the shins on the midline with the grip already neutral, before sliding back between them
const SF = nrm(sub(CAL.SF_AT, shoulderAt(0.95, 'left')));
const K = {
  dumb: [
    // [t, a, F, n]
    [0.00, [0.20, -1, 0.14], [0.16, -1, 0.20], [-1, 0, 0]],          // hang by the thigh, neutral grip
    [0.30, [0.20, -1, 0.14], [0.16, -1, 0.20], [-1, 0, 0]],
    [0.75, KF, nrm(add(KF, [0, 0, 0.06])), [-0.3, 0, -1]],                                     // in front of the knee on the way down, knuckles forward (plates to the sides)
    [0.95, SF, nrm(add(SF, [0, 0, 0.06])), [-1, 0, 0]],
    [1.10, BOT, nrm(add(BOT, [0, 0, 0.06])), [-1, 0, 0]],              // bottom: straight down between the feet
    [1.30, BOT, nrm(add(BOT, [0, 0, 0.06])), [-1, 0, 0]],
    [1.45, [-0.02, -0.95, 0.28], [-0.05, -1, 0.75], [-1, 0, -0.15]],       // hips opening: arm still long, dumbbell passing the thigh
    [1.62, [0.60, 0.30, 0.45], [0.0, -1, 0.15], [0, 0, -1]],         // high pull: elbow high and out, forearm hanging, knuckles forward
    [1.75, [0.45, -0.25, 0.75], [0.05, 0.55, 0.85], [0, -1, 0.4]],       // turnover: forearm swings forward, palm down
    [1.85, [0.35, -0.50, 0.80], [0.0, 1, 0.10], [-0.5, 0, 1]],           // catch: elbow under, forearm up, palm forward
    [2.10, [0.08, 1, 0.0], [0.04, 1, 0.01], [-0.5, 0, 1]],               // overhead lockout, palm forward
    [2.60, [0.08, 1, 0.0], [0.04, 1, 0.01], [-0.5, 0, 1]],
    [3.05, [0.35, -0.50, 0.80], [0.0, 1, 0.10], [-0.8, 0, 1]],        // lowered to the shoulder
    [3.70, [0.20, -1, 0.14], [0.16, -1, 0.20], [-1, 0, 0]],          // back to the hang
    [4.00, [0.20, -1, 0.14], [0.16, -1, 0.20], [-1, 0, 0]],
  ],
  free: [
    [0.00, [0.10, -1, 0.04], [0.08, -1, 0.10], [-1, 0, 0]],
    [0.30, [0.10, -1, 0.04], [0.08, -1, 0.10], [-1, 0, 0]],
    [1.10, [0.12, -1, 0.30], [0.10, -1, 0.36], [-1, 0, 0]],           // hangs about straight down in the world beside the knee
    [1.30, [0.12, -1, 0.30], [0.10, -1, 0.36], [-1, 0, 0]],
    [1.85, [0.50, -0.85, 0.12], [0.50, -0.80, 0.22], [-0.3, -1, 0]],  // opens out to the side for balance
    [2.60, [0.50, -0.85, 0.12], [0.50, -0.80, 0.22], [-0.3, -1, 0]],
    [3.70, [0.10, -1, 0.04], [0.08, -1, 0.10], [-1, 0, 0]],
    [4.00, [0.10, -1, 0.04], [0.08, -1, 0.10], [-1, 0, 0]],
  ],
};
function keyAt(L, t) {
  t = loc(t);
  for (let i = 0; i < L.length - 1; i++) { const [ta, a0, f0, n0] = L[i], [tb, a1, f1, n1] = L[i + 1];
    if (t >= ta && t <= tb) { const u = ez((t - ta) / ((tb - ta) || 1)); return [slerpV(a0, a1, u), slerpV(f0, f1, u), slerpV(n0, n1, u)]; } }
  const l = L[L.length - 1]; return [nrm(l[1]), nrm(l[2]), nrm(l[3])];
}
const PF = { left: [[0.98253144, 0.05483374, 0.17783482], [0.06068526, -0.99777448, -0.02762938]],
  right: [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]] };
export function arm(t, s) {
  const g = sg(s), mir = v => nrm([g * v[0], v[1], v[2]]);
  const [a0, F0, n0] = keyAt(s === 'right' ? K.dumb : K.free, t), a = mir(a0), F = mir(F0), nk = mir(n0);
  const S = shoulderAt(t, s), E = add(S, mul(a, UA)), W = add(E, mul(F, FA));
  const n = nrm(sub(nk, mul(F, dot(nk, F))));
  const xL = s === 'left' ? F : mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL);
  const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  const SW = nrm(sub(W, S)), d = sub(a, F), perp = sub(d, mul(SW, dot(d, SW)));
  const pole = add(E, mul(len(perp) > 1e-6 ? nrm(perp) : nrm([g, 0, -0.5]), 0.3));
  const elbow = Math.acos(Math.max(-1, Math.min(1, dot(mul(a, -1), F)))) / D2R;
  return { S, E, W, F, n, a, elbow, pole, finger: R(PF[s][0]), normal: R(PF[s][1]) };
}
// round 2: hub elbowTwist on the dumbbell arm = minus the V5 elbow twist read in round 1 (every 2nd frame of rep 1, rep time in s;
// round 1: +52 deg at the high pull, -93 deg at the catch and on the way down, -9 deg hanging; V5 pinch 0.748 / 0.75 where it swings)
const TW = [[0.0, 9.4], [1.2, 12.5], [1.267, 12.5], [1.333, 11.6], [1.4, 7.4], [1.467, 5.5], [1.533, -23.8], [1.6, -51.5], [1.667, -38.4], [1.733, 32.1], [1.8, 64.6], [1.867, 93.0], [1.933, 67.3], [2.0, 27], [2.067, -4.2], [2.133, -9.2], [2.2, -9.2], [2.267, -9.2], [2.333, -9.2], [2.4, -9.2], [2.467, -9.2], [2.533, -9.2], [2.6, -9.2], [2.667, -3.2], [2.733, 12.3], [2.8, 33.7], [2.867, 56.5], [2.933, 77.0], [3.0, 90.8], [3.067, 94], [3.133, 88.0], [3.2, 76.2], [3.267, 62.4], [3.333, 49.2], [3.4, 37.6], [3.467, 27.8], [3.533, 19.5], [3.6, 13.3], [3.667, 9.8], [3.733, 9.4], [3.8, 9.4], [4.0, 9.4]];
const twAt = t => { t = loc(t); for (let i = 1; i < TW.length; i++) if (t <= TW[i][0]) { const [a, u] = TW[i - 1], [b, v] = TW[i]; return u + (v - u) * (t - a) / ((b - a) || 1); } return TW[TW.length - 1][1]; };
const etw = (t, s) => (CAL.ETW && s === 'right') ? +(CAL.ETW * twAt(t)).toFixed(3) : 0;
// round 3: upper-arm roll bump UAT (hub upperArmTwist) on the dumbbell arm, zero with the elbow straight (f < 15) and peaking at f ~ 65
// (elbow ~115 deg), where V5 pinch dips to 0.80 with the elbow twist already compensated to ~0
const bump = f => (f <= 15 || f >= 120) ? 0 : Math.sin(Math.PI * (f - 15) / 105);
const uat = (t, s) => +(CAL.UAT * bump(180 - arm(t, s).elbow)).toFixed(3);
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(arm(t, s).W), finger: t => r4(arm(t, s).finger), normal: t => r4(arm(t, s).normal),
  pole: t => r4(arm(t, s).pole), ...(CAL.ETW && s === 'right' ? { elbowTwist: t => etw(t, s) } : {}), ...(CAL.UAT && s === 'right' ? { upperArmTwist: t => uat(t, s) } : {}) });
const ankle = s => [sg(s) * CAL.ANK[0], CAL.ANK[1], CAL.ANK[2]];
const foot = s => { const h = sg(s) * CAL.HD * D2R;
  return { mode: 'free', frame: 'world', ankle: r4(ankle(s)), rot: [[[0, 1, 0], sg(s) * CAL.HD], [[1, 0, 0], 0]], pole: r4(add(ankle(s), [2 * Math.sin(h), 0.5, 2 * Math.cos(h)])) }; };
// drive pulse: the hip drive and the pull (for the highlight pulse / cue points)
const drive = t => { t = loc(t); return t < 1.3 ? 0 : t < 1.75 ? seg(t, 1.3, 1.75) : t < 2.6 ? 1 : 1 - seg(t, 2.6, 3.7); };
const P = build(DUR, {
  pelvis: t => r4(hipsAt(t).P),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +hipsAt(t).lean.toFixed(3)]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { drive });
export const probe = { qOf, arm, hipsAt, shoulderAt };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-db-single-arm-snatch', name: '单臂哑铃抓举', nameEn: 'Single-Arm Dumbbell Snatch',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['glute-max', 'hamstrings', 'deltoids', 'upper-traps'], side: 'both', pulseTrack: 'drive', pulseBase: 0.3 },
  camera: { dir: [-0.6, 0.12, 0.8], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1, drift: 0, at: 2.35, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 2.35,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'dumbbell', length: 0.30, plate: CAL.PLATE, attach: 'rightHand', offset: [CAL.CX, CAL.CY, CAL.DBZ], rot: [[[0, 1, 0], -90]] }],
  keyFrames: [0.2, 1.2, 1.62, 2.35],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

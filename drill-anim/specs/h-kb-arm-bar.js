// h-kb-arm-bar 壶铃仰卧锁臂侧翻 (supine kettlebell arm bar, one light kettlebell) · fitness-b6 (Hark, 2026-12-04, branch qua/fitness-b6-hark).
// Lying on the back on the mat. The right arm points straight up at the ceiling holding a kettlebell (fist up, bell resting on the back
// of the wrist and forearm); the right knee is bent with the foot planted; the left leg is long on the mat and the left arm lies long
// overhead on the mat, palm up. Push through the right foot and roll toward the left onto the side; the right leg crosses over and the
// right knee comes down onto the mat in front, while the kettlebell arm stays vertical (eyes may follow the bell; here the head rides with
// the chest, neck neutral). Pause on the side, then roll back the same way to the start. One rep in 10 s: 0.8 s still, 2.5 s roll,
// 2.0 s pause, 2.5 s roll back, 2.2 s still (one side; the other side is its mirror).
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors the engine body() maths). Frame of the supine home specs
// (h-supine-knee-to-opposite-shoulder): head +X, up +Y, body front +Y when lying on the back, body left = +Z, floor y = 0.
// Roll: hips {up +X, front +Y} turned R deg about the long axis (+X, so the front turns to +Z = lying on the left side), then TILT * s
// about the turned front axis (the shoulder end lifts as in the side-lying set-up of h-side-lying-oblique-v-up). The pelvis centre
// moves with the roll (height Y(R), sideways Z(R), rolling on the back / flank); chest and head are rigid with the pelvis.
// Right (bell) arm: world wrist = right shoulder + (0, ARM, 0), so the arm stays vertical while the shoulder rises with the roll; palm
// facing the body midline (neutral grip, handle head-to-feet); hand bone frame from forearm F and palm n as h-db-cuban-press (right local -X -> F, -Y -> n). Kettlebell: the
// existing hand-bone prop (drill-anim/page/props.js kettlebell, attach rightHand) with its handle top on the v5.grip channel (bone +Z,
// cx/cy as h-db-cuban-press), bell on the back of the hand toward the forearm (direction KBD in bone coordinates).
// Left arm: long overhead on the mat (palm up), the wrist sliding a few cm along the mat line as the body rolls over it (see LW). Bottom leg: long on the mat, its ankle drawn LBACK behind the hip line on the side so the top thigh clears it.
// Right leg: foot planted (world) until the roll reaches R_PUSH, then the ankle blends to the side-lying top-leg pose in the pelvis frame
// (hip FLEX, knee KNEE, horizontal adduction ADD, so the knee rests on the mat in front of the bottom leg). Left leg long on the mat.
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { leg } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, add, sub, mul, nrm, dot, cross, ez, bodyX, reach, rotV } from './_fb3h-body.mjs';

const DUR = 10, D2R = Math.PI / 180;
export const CAL = { RMAX: 100, TILT: 9.5, PY0: 0.113, PY1: 0.172, PZ1: 0.10, ARM: 0.4845, R_PUSH: 30,
  RF: [-0.42, 0.084, -0.10], FLEX: 95, KNEE: 110, ADD: 14, LANK: 0.078, LW: [0.87, 0.03, 0.14], LREACH: 0.474, LBACK: 0.10,
  KR: 0.085, KBD: [0.55, 1, 0], CX: -0.09564, CY: -0.02992, DBZ: -0.006 };
// roll progress 0..1
const seg = (t, a, b) => ez((t - a) / (b - a));
export const uOf = t => { t = ((t % DUR) + DUR) % DUR; return t < 5.3 ? seg(t, 0.8, 3.3) : 1 - seg(t, 5.3, 7.8); };
const Rof = u => CAL.RMAX * u;
const front = R => rotV([0, 1, 0], [1, 0, 0], R);
// trunk section as an ellipse (half depth PY0, half width PY1): pelvis height = its support height at roll R; the shoulder end lifts
// TILT * sin^2 R (wider shoulders), as the side-lying set-up
const s2 = u => Math.sin(Rof(u) * D2R) ** 2;
const tiltOf = u => CAL.TILT * s2(u) / Math.sin(CAL.RMAX * D2R) ** 2;
const hipsOf = u => ({ up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], Rof(u)], [front(Rof(u)), tiltOf(u)]] });
// plus LIFT(u): the ellipse alone left the lowest V5 skin (torso / bottom upper arm / bottom thigh) up to 33 mm into the mat mid-roll
// (sandbox r1, 2026-12-04); LIFT = 1.5 mm minus that reading, so the back / flank rests on the mat through the whole roll
const LOWU = [0, 0.016, 0.062, 0.136, 0.232, 0.345, 0.469, 0.594, 0.713, 0.819, 0.905, 0.965, 1], LOWV = [0, 1.1, 9.3, 19.9, 28.8, 33.1, 33.0, 33.0, 28.2, 21.8, 16.1, 12.4, 10.8];
const liftOf = u => { let i = 0; while (i < LOWU.length - 2 && u > LOWU[i + 1]) i++; const k = Math.min(1, Math.max(0, (u - LOWU[i]) / (LOWU[i + 1] - LOWU[i]))); return (LOWV[i] + (LOWV[i + 1] - LOWV[i]) * k) / 1000; };
const pelvisOf = u => [0, Math.sqrt(CAL.PY1 ** 2 * s2(u) + CAL.PY0 ** 2 * (1 - s2(u))) + liftOf(u), CAL.PZ1 * (Rof(u) / CAL.RMAX)];
const X = u => bodyX(pelvisOf(u), hipsOf(u), []);
// right (kettlebell) arm
const PF = [[-0.98253144, 0.05483374, 0.17783482], [-0.06068526, -0.99777448, -0.02762938]];
function bellArm(u) {
  const S = X(u).shoulder('right'), F = [0, 1, 0], n = [0, 0, 1], W = add(S, mul(F, CAL.ARM));
  const xL = mul(F, -1), yL = mul(n, -1), zL = cross(xL, yL), R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
  return { W, finger: R(PF[0]), normal: R(PF[1]), pole: add(add(S, mul(F, UA)), [0, 0, -0.3]) };
}
// left arm on the mat
// the wrist stays on the mat line (y, z of LW) and slides along it (toward the head) so the shoulder-to-wrist distance stays LREACH
// (elbow ~170 deg): the shoulder moves toward the head as the body rolls (sandbox r2: a fixed wrist bent the elbow 153 -> 132 deg and
// twisted it, V5 pinch 0.80); palm and elbow pole turn with half the roll
const LW = u => { const S = X(u).shoulder('left'), dy = CAL.LW[1] - S[1], dz = CAL.LW[2] - S[2]; return [S[0] + Math.sqrt(CAL.LREACH ** 2 - dy * dy - dz * dz), CAL.LW[1], CAL.LW[2]]; };
const leftNormal = u => rotV([0, 1, 0], [1, 0, 0], Rof(u) / 2);
const leftPole = u => add(mul(add(X(u).shoulder('left'), LW(u)), 0.5), rotV([0, 0.15, -0.3], [1, 0, 0], Rof(u) / 2));
// right leg
const lw = u => ez((Rof(u) - CAL.R_PUSH) / (CAL.RMAX - CAL.R_PUSH));
const LT = leg('right', CAL.FLEX, CAL.KNEE, [[[0, 1, 0], CAL.ADD]]);
function rightLeg(u) {
  const x = X(u), w = lw(u), A1 = x.low(LT.ankle), K1 = x.low(LT.knee), A = add(mul(CAL.RF, 1 - w), mul(A1, w));
  const H = x.hip('right'), K0 = add(mul(add(H, CAL.RF), 0.5), [0.05, 0.3, -0.05]);
  return { A, pole: add(mul(K0, 1 - w), mul(add(K1, mul(nrm(sub(K1, mul(add(H, A), 0.5))), 0.3)), w)) };
}
// left leg long on the mat under the left hip
const LBOT = reach(TH, SH, 177);
function leftAnk(u) { const H = X(u).hip('left'), dy = CAL.LANK - H[1]; const z = H[2] - CAL.LBACK * s2(u) / Math.sin(CAL.RMAX * D2R) ** 2; return [H[0] - Math.sqrt(LBOT * LBOT - dy * dy - (z - H[2]) ** 2), CAL.LANK, z]; }
// kettlebell on the right hand bone: prop X (handle) -> bone +Z, prop -Y (handle -> bell) -> KBD
const KB = (() => { const a = [0, 0, 1], d = nrm(CAL.KBD), y = mul(d, -1), z = cross(a, y), M = [a, y, z];
  const tr = M[0][0] + M[1][1] + M[2][2], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  const ax = nrm([M[1][2] - M[2][1], M[2][0] - M[0][2], M[0][1] - M[1][0]]);
  return { offset: r4(sub([CAL.CX, CAL.CY, CAL.DBZ], mul(y, 1.37 * CAL.KR))), rot: [[r4(ax), +(ang * 180 / Math.PI).toFixed(3)]] }; })();
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(uOf(t))),
  hips: { up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], t => +Rof(uOf(t)).toFixed(4)], [t => r4(front(Rof(uOf(t)))), t => +tiltOf(uOf(t)).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(bellArm(uOf(t)).W), finger: t => r4(bellArm(uOf(t)).finger), normal: t => r4(bellArm(uOf(t)).normal), pole: t => r4(bellArm(uOf(t)).pole) },
    left: { mode: 'free', frame: 'world', relax: 0.2, wrist: t => r4(LW(uOf(t))), finger: [1, 0, 0], normal: t => r4(leftNormal(uOf(t))), pole: t => r4(leftPole(uOf(t))) },
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: t => r4(rightLeg(uOf(t)).A), rot: [[[0, 1, 0], -90], [[1, 0, 0], t => +(Rof(uOf(t)) * lw(uOf(t))).toFixed(4)]], pole: t => r4(rightLeg(uOf(t)).pole) },
    left: { mode: 'free', frame: 'world', ankle: t => r4(leftAnk(uOf(t))), rot: [[[1, 0, 0], -90], [[0, 1, 0], -90], [[1, 0, 0], t => +Rof(uOf(t)).toFixed(4)]], pole: t => r4(add(leftAnk(uOf(t)), [0.2, 0.6 * Math.cos(Rof(uOf(t)) * D2R), 0.6 * Math.sin(Rof(uOf(t)) * D2R)])) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: uOf });
export const probe = { X, uOf, pelvisOf, bellArm, rightLeg, leftAnk, KB, LT };
const GRIP = { cx: CAL.CX, cy: CAL.CY, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };
export default {
  id: 'h-kb-arm-bar', name: '壶铃仰卧锁臂侧翻', nameEn: 'Kettlebell Arm Bar',
  sourceBatch: 'fitness-b6',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', ...GRIP } },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'rotator-cuff', 'obliques'], side: 'right', pulseTrack: 'roll', pulseBase: 0.35 },
  camera: { dir: [-0.35, 0.6, 0.72], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 4.3, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 4.3,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, size: [2.0, 0.66, 0.006], at: [-0.05, 0, 0.17] }, { type: 'kettlebell', r: CAL.KR, attach: 'rightHand', ...KB }],
  keyFrames: [0.3, 2.0, 4.3, 6.5],
  qa: { pins: [], straight: [{ j: 'knee.left', min: 172 }],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'upperArmR|torso', 'upperArmL|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

// h-side-lying-oblique-v-up 侧卧侧屈 V 字起 (side-lying oblique V-up, bodyweight) · fitness-b5 (Hark, 2026-12-04, branch
// qua/fitness-b5-hark).
// Lying on the left side on the mat, body in one straight line, legs long and stacked together. The bottom (left) arm lies forward on
// the mat in front of the chest, palm down, for balance; the top (right) arm reaches long along the side of the body toward the feet.
// Squeeze the side of the waist and lift the upper body and both legs (kept together) off the mat at the same time, so the body makes a
// V that balances on the bottom hip; hold briefly, then lower both ends slowly. The head stays in line with the trunk (neck neutral, the
// head rides with the chest). Tempo 1.5-0.6-1.5 with 0.4 s down; 2 reps in 8 s (one side; the other side is its mirror).
// Closed form, no in-page solver (drill-anim/specs/_fb3h-body.mjs mirrors the engine body() maths): the side-lying body of
// h-side-lying-neck-lift (pelvis, TILT so the bottom shoulder and the bottom hip rest on the mat) with the pelvis rolling PT on the mat about a point under the
// bottom hip; the trunk side-bends at the waist by W + PT (world rotation about the front axis, top side up), so the chest rises W; both
// legs turn up together by LEG (world) about the bottom hip joint (top leg stacked on the bottom one, as in h-side-lying-neck-lift). The bottom hand and forearm lie flat on the mat (the
// elbow opens as the shoulder rises); the top arm rides in the chest frame, opening from ABD to ABD + ABD_UP deg off the side of
// the trunk as the V closes; the top leg stays stacked on the bottom one (ankle ANKSTACK across the turned leg line).
// Frame: head +X, up +Y, body front +Z, lying on the left side (body left = -Y) (h-side-lying-neck-lift).
import { build, r4 } from '../lib/home-anim.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, len, ez, bodyX, reach, rotV } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 0.4 ? 0 : x < 1.9 ? ez((x - 0.4) / 1.5) : x < 2.5 ? 1 : 1 - ez((x - 2.5) / 1.5); };
export const CAL = { PY: 0.178, TILT: 9.5, W: 28, LEG: 28, PT: 18, PIVX: 0.03, MIN: 0.8, ANK0: 0.083, ANKSTACK: 0.088, STACK_UP: 0.015, KTOP: 174, KBOT: 177, ARM_L: 0.42, ARM_Y: 0.042, ARM_DX: -0.02,
  ABD: 16, ABD_UP: 34, ELB_TOP: 168,
  EY: 0.038, EY0: 0.0455, EY1: 0.044, WY: 0.030, ELBX: 0.606, ELBZ: 0.188 };
const HIPS = { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TILT]] };
const P0 = [0, CAL.PY, 0];
const X0 = bodyX(P0, HIPS, []);
// the pelvis rolls PT * u (feet end up) about a point on the mat under the bottom hip (PIVX toward the head), so the hip line turns
// with the legs and the thighs keep their side-lying spacing; the waist bends W + PT so the chest still rises W
const PIV = [X0.hip('left')[0] + CAL.PIVX, 0, X0.hip('left')[2]];
// mat contact: the roll alone left the lowest V5 skin (bottom hip / flank) LOWU mm off the mat at u (sandbox r2 readings: 1.0 at rest,
// 12.1 at u 0.17, -14.7 into the mat at the top); the pelvis is moved up by (MIN - LOWU) so the bottom hip rests on the mat through the whole rep
const LOWU = [0, 0.043, 0.165, 0.345, 0.448, 0.552, 0.75, 0.905, 1], LOWV = [1.0, 7.4, 12.1, 6.2, 2.7, -0.8, -7.2, -11.9, -14.7];
const liftOf = u => { let i = 0; while (i < LOWU.length - 2 && u > LOWU[i + 1]) i++; const k = (u - LOWU[i]) / (LOWU[i + 1] - LOWU[i]);
  return (CAL.MIN - (LOWV[i] + (LOWV[i + 1] - LOWV[i]) * k)) / 1000; };
const pelvisOf = u => add(add(PIV, rotV(sub(P0, PIV), [0, 0, 1], -CAL.PT * u)), [0, liftOf(u), 0]);
const hipsOf = u => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], CAL.TILT - CAL.PT * u]] });
const waistOf = u => [[[0, 0, 1], (CAL.W + CAL.PT) * u]];
const st = t => { const u = uOf(t); return { u, X: bodyX(pelvisOf(u), hipsOf(u), waistOf(u)) }; };
// legs at u = 0 (h-side-lying-neck-lift), then turned up by LEG*u about the bottom hip joint (world Z)
const A0 = X0.low([0, 0.089, 0.0]), HB = X0.hip('left'), HT = X0.hip('right');
const hipAt = (s, u) => bodyX(pelvisOf(u), hipsOf(u), []).hip(s);
const LBOT = reach(TH, SH, CAL.KBOT), LTOP = reach(TH, SH, CAL.KTOP);
const ankle0 = s => { if (s === 'left') { const dy = CAL.ANK0 - HB[1], dz = A0[2] - HB[2]; return [HB[0] - Math.sqrt(LBOT * LBOT - dy * dy - dz * dz), CAL.ANK0, A0[2]]; }
  const y = CAL.ANK0 + CAL.ANKSTACK, dy = y - HT[1], dz = A0[2] - HT[2]; return [HT[0] - Math.sqrt(LTOP * LTOP - dy * dy - dz * dz), y, A0[2]]; };
const turn = (p, u) => add(hipAt('left', u), rotV(sub(p, HB), [0, 0, 1], -CAL.LEG * u));
// bottom ankle turns about the bottom hip; the top leg stays stacked on it: its ankle sits ANKSTACK (+ STACK_UP * u, so the thighs,
// which near the hips are thicker than the ankles, do not cross as the bottom leg rises toward the top hip) off the bottom ankle across
// the (turned) leg line and is put back at the top leg's own length from the top hip, so the top knee stays near straight
const ankleOf = (s, u) => { const Ab = turn(ankle0('left'), u); if (s === 'left') return Ab;
  const a = -CAL.LEG * u * Math.PI / 180, n = [-Math.sin(a), Math.cos(a), 0], T = add(Ab, mul(n, CAL.ANKSTACK + CAL.STACK_UP * u));
  const H = hipAt('right', u); return add(H, mul(nrm(sub(T, H)), LTOP)); };
const kneePole = (s, u) => add(mul(add(hipAt(s, u), ankleOf(s, u)), 0.5), [0, 0, 0.6]);
// bottom (left) hand and forearm flat on the mat in front of the chest, palm down (r2, 2026-12-04: r1 had the wrist at 0.042 with a
// free elbow, so the hand hovered 12 mm and the forearm 19-24 mm off the mat). The wrist sits at WY and the elbow at EY0 (lying) ->
// EY1 (V top) joint height; the elbow point is the one (ELBX, ELBZ, toward the head and forward of the bottom shoulder) whose distance
// to the bottom shoulder stays closest to the upper-arm length over the whole rep (shoulder path from st(t), worst 10 mm), and each
// frame the elbow takes the point of the circle {|E - S| = UA, |E - W| = FA, y = EY(u)} nearest to it, so the forearm lies on the mat
// and only turns a little about the planted hand (elbow slides < 2 cm on the mat); the hand is fixed in the world, fingers along the
// forearm. Sandbox V5 r2 readings: handL 0.2 mm, forearmL 1.2-2.7 mm above the mat, upperArmL -1.3 mm (rests on the mat when lying).
const ELB0 = [CAL.ELBX, CAL.EY, CAL.ELBZ];
const HAND_B = (() => { const d = nrm([0.412 - CAL.ELBX, 0, 0.408 - CAL.ELBZ]), h = Math.sqrt(FA * FA - (CAL.WY - CAL.EY) ** 2);
  return [CAL.ELBX + d[0] * h, CAL.WY, CAL.ELBZ + d[2] * h]; })();
const FING_B = nrm([HAND_B[0] - CAL.ELBX, 0, HAND_B[2] - CAL.ELBZ]);
const elbowB = t => { const u = uOf(t), ey = CAL.EY0 + (CAL.EY1 - CAL.EY0) * u, S = st(t).X.shoulder('left'), W = HAND_B;
  const r1 = Math.sqrt(UA * UA - (S[1] - ey) ** 2), r2 = Math.sqrt(FA * FA - (W[1] - ey) ** 2);
  const dx = W[0] - S[0], dz = W[2] - S[2], d = Math.hypot(dx, dz), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h2 = r1 * r1 - a * a;
  if (h2 < 0) throw Error('side-lying V-up: bottom elbow cannot reach the mat');
  const ux = dx / d, uz = dz / d, h = Math.sqrt(h2), c = [S[0] + ux * a, ey, S[2] + uz * a];
  const e1 = [c[0] + uz * h, ey, c[2] - ux * h], e2 = [c[0] - uz * h, ey, c[2] + ux * h];
  return len(sub(e1, ELB0)) < len(sub(e2, ELB0)) ? e1 : e2; };
// top (right) arm: chest frame (rest coordinates), long along the side toward the feet, ABD + ABD_UP * u deg off the trunk (it opens
// as the V closes, so the hand stays well clear of the top thigh), palm toward the body
const RS = REST.shoulder('right'), D2R = Math.PI / 180, RT = reach(UA, FA, CAL.ELB_TOP);
function handTop(t) {
  const ab = (CAL.ABD + CAL.ABD_UP * uOf(t)) * D2R, d = nrm([-Math.sin(ab), -Math.cos(ab), 0.04]);
  return { wrist: add(RS, mul(d, RT)), finger: d, normal: nrm([Math.cos(ab), -Math.sin(ab), 0.05]), poleUp: add(add(RS, mul(d, UA)), [0, 0, -0.3]) };
}
const footRot = u => [[[1, 0, 0], 18], [[0, 0, 1], +(CAL.TILT - 90 - CAL.LEG * u).toFixed(4)]];
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(uOf(t))),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => +(CAL.TILT - CAL.PT * uOf(t)).toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +((CAL.W + CAL.PT) * uOf(t)).toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: r4(HAND_B), finger: r4(FING_B), normal: [0, -1, 0], pole: t => r4(elbowB(t)) },
    right: { mode: 'free', frame: 'chest', relax: 0, wrist: t => r4(handTop(t).wrist), finger: t => r4(handTop(t).finger), normal: t => r4(handTop(t).normal), poleUp: t => r4(handTop(t).poleUp) },
  },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: t => r4(ankleOf(s, uOf(t))),
    rot: [[[1, 0, 0], 18], [[0, 0, 1], t => +(CAL.TILT - 90 - CAL.LEG * uOf(t)).toFixed(4)]], pole: t => r4(kneePole(s, uOf(t))) }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: uOf });
export const probe = { st, ankleOf, HAND_B, handTop, elbowB };
export default {
  id: 'h-side-lying-oblique-v-up', name: '侧卧侧屈 V 字起', nameEn: 'Side-Lying Oblique V-Up',
  sourceBatch: 'fitness-b5',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'hip-abductors'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.2,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.2, 0, 0.17] }],
  keyFrames: [0.2, 1.2, 2.2, 3.2],
  qa: { pins: [{ c: 'handL', when: 'always' }], straight: [],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'footL|footR', 'upperArmL|torso', 'upperArmR|torso'] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

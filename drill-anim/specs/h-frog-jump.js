// h-frog-jump 原地青蛙跳 (frog jump in place) · fitness-r14 batch 7 (qua, 2026-12-06, branch qua/fitness-r14).
// Feet a little wider than the shoulders, toes turned out. Squat all the way down until the fingertips touch the floor between the feet,
// then jump straight up swinging the arms overhead, the body straight in the air (knees >= 172 deg); land on the balls of the feet,
// bend the knees to absorb and sink back into the deep squat with the fingertips on the floor. In place, no travel.
// 2 reps x 3.0 s = 6 s; t = 0 = 6 s (bottom of the squat, fingertips down: the loop closes).
// Per rep (u = t mod 3.0): bottom 0-0.45, drive 0.45-0.85 (heels rise, arms swing up), flight 0.85-1.40, land 1.40 on the balls of
// the feet, absorb 1.40-2.30 (heels down by 1.62) back to the bottom, fingertips on the floor 2.30-3.0.
// Closed form, no solver, the h-tuck-jump method (drill-anim/specs/_fr14q2.mjs floor feet with the ball-of-the-foot contact model):
// on the floor the ankles come from the ball point (feet turned out HDG deg, so the ball stays put while the heel lifts) and the pelvis
// is placed so the hip sits over the ankle at the keyed knee angle; in the air the pelvis follows a parabola (peak CAL.JUMP) and the
// legs stay straight (take-off and landing leg vectors blended). Arms (world frame): at the bottom the fingertips are pinned to a floor
// point between the feet; otherwise the arm points along a keyed swing angle (down -> forward -> overhead) at a fixed reach.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { FOOT, footH, ballZ, hipsOf, pelvisForHip, hipOver, floorFoot, pk, armTo, REST, UA, FA, sg, r4, add, sub, mul, nrm, dot, len, bodyX, lerp, ez, D2R } from './_fr14q2.mjs';

const PER = 3.0, N = 2, DUR = PER * N;
export const CAL = { FX: 0.24, ZA: 0.0, HDG: 30, TOE: 0.215, KB: 48, LB: 52, DZB: -0.17, JUMP: 0.24, T0: 0.85, T1: 1.40,
  TCH: [0.06, -0.027, 0.14], HL: 0.185, ELB: 168, PSI: 8, AIRX: 0.0035 };
const u = t => ((t % PER) + PER) % PER;
// floor keys (u)
const pitchG = pk([[0, 0], [0.50, 0], [0.85, 32], [1.40, 28], [1.62, 0], [3.0, 0]], PER);
const kneeG = pk([[0, CAL.KB], [0.45, CAL.KB], [0.85, 176], [1.40, 175], [1.70, 112], [2.30, CAL.KB], [3.0, CAL.KB]], PER);
const dzG = pk([[0, CAL.DZB], [0.45, CAL.DZB], [0.85, 0.02], [1.40, 0.02], [1.70, -0.09], [2.30, CAL.DZB], [3.0, CAL.DZB]], PER);
const leanK = pk([[0, CAL.LB], [0.45, CAL.LB], [0.85, 5], [1.12, 2], [1.40, 6], [1.70, 24], [2.30, CAL.LB], [3.0, CAL.LB]], PER);
// feet turned out HDG: the ball of the foot is fixed, the ankle sits ballZ(p) behind it along the foot
const dirF = s => [sg(s) * Math.sin(CAL.HDG * D2R), 0, Math.cos(CAL.HDG * D2R)];
const ball = s => add([sg(s) * CAL.FX, 0, CAL.ZA], mul(dirF(s), FOOT.BALL));
// round 2: the engine 'floor' foot rests on its toe tip, not the ball, so the ankle stands footT(p) high (round 1: ~4 cm above footH at
// pitch 32 and the knees only reached 143-145 deg in the air); xz stays the ball model of _fr14q2
const footT = p => FOOT.ANK_H * Math.cos(p * D2R) + CAL.TOE * Math.sin(p * D2R);
const ankG = (s, t) => { const p = pitchG(t), B = ball(s), d = dirF(s), bz = ballZ(p); return [B[0] - d[0] * bz, footT(p), B[2] - d[2] * bz]; };
const floorFootT = (s, ankleOf, pitchOf, poleOf, heading) => ({ mode: 'floor', heading: sg(s) * heading,
  at: t => { const A = ankleOf(t); return r4([A[0], A[2]]); }, lift: t => +Math.max(0, ankleOf(t)[1] - footT(pitchOf(t))).toFixed(4),
  pitch: t => +pitchOf(t).toFixed(3), pole: t => r4(poleOf(t)) });
function groundPelvis(t) { const A = ankG('right', t), H = hipOver(A, kneeG(t), dzG(t), -0.0815 - A[0]); return pelvisForHip('right', H, hipsOf(leanK(t))); }
const P_T0 = groundPelvis(CAL.T0), P_T1 = groundPelvis(CAL.T1);
const sF = t => (u(t) - CAL.T0) / (CAL.T1 - CAL.T0);
const inAir = t => u(t) > CAL.T0 && u(t) < CAL.T1;
export function pelvisOf(t) {
  if (!inAir(t)) return groundPelvis(t);
  const s = sF(t); return add(lerp(P_T0, P_T1, s), [0, CAL.JUMP * 4 * s * (1 - s), 0]);
}
const hipW = (s, t) => bodyX(pelvisOf(t), hipsOf(leanK(t))).hip(s);
const rel0 = s => sub(ankG(s, CAL.T0), bodyX(P_T0, hipsOf(leanK(CAL.T0))).hip(s));
const rel1 = s => sub(ankG(s, CAL.T1), bodyX(P_T1, hipsOf(leanK(CAL.T1))).hip(s));
const pitchA = pk([[0, 32], [0.5, 30], [1, 28]], 1.0001);
export function ankleOf(s, t) {
  if (!inAir(t)) return ankG(s, t);
  // round 2: + AIRX on the leg length in the air (round 2 read knees 168 deg in the air: the engine leg needs a few mm more than legLen)
  const f = ez(sF(t)), r0 = rel0(s), r1 = rel1(s), L = len(r0) + (len(r1) - len(r0)) * f + CAL.AIRX * Math.min(1, 2.5 * Math.sin(Math.PI * sF(t)));
  return add(hipW(s, t), mul(nrm(lerp(r0, r1, f)), L));          // straight legs: keep the leg length through the blend
}
const pitchOf = t => inAir(t) ? pitchA(sF(t)) : pitchG(t);
const poleOf = s => t => { const H = hipW(s, t), d = dirF(s); return [H[0] + d[0] * 1.0 + sg(s) * 0.25, H[1] - 0.2, H[2] + d[2] * 1.0]; };
// arms (world): touch weight w (1 = fingertips pinned at the floor point), swing angle phi from straight down toward the front
const touchW = pk([[0, 1], [0.45, 1], [0.58, 0], [2.10, 0], [2.30, 1], [3.0, 1]], PER);
const phiK = pk([[0, 20], [0.45, 20], [0.62, 45], [0.85, 150], [1.05, 168], [1.40, 160], [1.70, 70], [2.05, 35], [2.30, 25], [3.0, 20]], PER);
const ARM = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
const shoulderW = (s, t) => bodyX(pelvisOf(t), hipsOf(leanK(t))).shoulder(s);
const touchPt = s => [sg(s) * CAL.TCH[0], CAL.TCH[1], CAL.TCH[2]];
const slerpV = (a, b, f) => { const c = Math.max(-1, Math.min(1, dot(a, b))), w = Math.acos(c); if (w < 1e-5) return a; return nrm(add(mul(a, Math.sin((1 - f) * w) / Math.sin(w)), mul(b, Math.sin(f * w) / Math.sin(w)))); };
export function arm(s, t) {
  const S = shoulderW(s, t), w = touchW(t), ph = phiK(t) * D2R, ps = CAL.PSI * D2R;
  const dS = nrm([sg(s) * Math.sin(ps), -Math.cos(ph) * Math.cos(ps), Math.sin(ph) * Math.cos(ps)]);
  // touch: the wrist sits HL back from the fingertip point along the shoulder -> fingertip line (straight wrist, fingers down)
  const Tp = touchPt(s), dT = nrm(sub(Tp, S)), rT = len(sub(Tp, S)) - CAL.HL;
  const d = slerpV(dS, dT, w), r = Math.min(0.478, ARM + (rT - ARM) * w);
  const W = add(S, mul(d, r));
  const back = nrm(sub([0, 0, -1], mul(d, -d[2])));
  const a = armTo(s, W, add(add(S, mul(d, UA)), mul(back, 0.4)), [-sg(s), 0, -0.2], S);
  return { ...a, S, reachT: rT };
}
// round 2: hub elbowTwist = minus the V5 elbow twist read in round 2 (left arm, stride 6 over one rep; right = mirror); bottom +42 deg, V5 pinch 0.789 there
const TW = [[0, -42.4], [0.2, -42.4], [0.4, -42.4], [0.6, -19.3], [0.733, 14.0], [0.8, 24.2], [1, 25.4], [1.133, 25.5], [1.2, 25.5], [1.4, 25.4], [1.6, 8.3], [1.8, -18.0], [1.9, -19.5], [2, -20.2], [2.2, -25.0], [2.4, -42.4], [2.6, -42.4], [2.8, -42.4], [3, -42.4]];
const twAt = t => { t = u(t); for (let i = 1; i < TW.length; i++) if (t <= TW[i][0]) { const [a, x] = TW[i - 1], [b, y] = TW[i]; return x + (y - x) * (t - a) / ((b - a) || 1); } return TW[TW.length - 1][1]; };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: t => r4(arm(s, t).W), finger: t => r4(arm(s, t).finger), normal: t => r4(arm(s, t).normal), pole: t => r4(arm(s, t).pole),
  elbowTwist: t => +(sg(s) * twAt(t)).toFixed(3) });
export const jumpOf = t => inAir(t) ? Math.sin(Math.PI * sF(t)) : 0;
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +leanK(t).toFixed(3)], [[0, 0, 1], 0], [[0, 1, 0], 0]] },
  chest: { waist: [[[1, 0, 0], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: floorFootT('left', t => ankleOf('left', t), pitchOf, poleOf('left'), CAL.HDG), right: floorFootT('right', t => ankleOf('right', t), pitchOf, poleOf('right'), CAL.HDG) },
  constraints: [], solve: { vars: [], reg: {} },
}, { jump: t => +Math.max(jumpOf(t), 1 - kneeG(t) / 176).toFixed(4) });
const W = (a, b) => Array.from({ length: N }, (_, i) => [+(i * PER + a).toFixed(3), +(i * PER + b).toFixed(3)]);
export const windows = { flat: [...W(0, 0.50), ...W(1.62, 3.0)], ground: [...W(0, CAL.T0), ...W(CAL.T1, 3.0)], air: W(CAL.T0 + 0.01, CAL.T1 - 0.01), touch: [...W(0, 0.45), ...W(2.30, 3.0)] };
export const probe = { pelvisOf, ankleOf, arm, kneeG, leanK, windows, shoulderW };
export default {
  id: 'h-frog-jump', name: '原地青蛙跳', nameEn: 'Frog Jump',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves', 'adductors'], side: 'both', pulseTrack: 'jump', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 1.12, fitTimeline: true },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 520 },
  stillAt: 1.12,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 0.75, 1.12, 1.9],
  qa: { pins: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

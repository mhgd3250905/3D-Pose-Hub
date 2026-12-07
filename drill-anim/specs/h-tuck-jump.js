// h-tuck-jump 抱膝跳 (tuck jump) · fitness-r14 batch 2 (qua, 2026-12-06, branch qua/fitness-r14).
// Feet about hip width, arms by the sides. Quick dip (knees ~120 deg, hips back, arms swing back), drive up through the balls of the
// feet with the arms swinging forward, then in the air both knees snap up toward the chest (thighs past horizontal) while the hands
// reach forward over the knees; the legs open out again before touch-down, land on the balls of the feet and sink into soft knees,
// then stand tall. 3 jumps x 2.0 s = 6 s; t = 0 = 6 s (standing, the loop closes).
// Per jump (u = t mod 2.0): stand 0-0.30, dip 0.30-0.70, drive 0.70-0.88 (heels rise), flight 0.88-1.40 (tuck peak 1.14),
// land 1.40 on the balls of the feet, absorb 1.40-1.68 (heels down by 1.55), stand up 1.68-1.92, still 1.92-2.0 (each jump ends exactly on its first frame).
// Closed form, no solver: on the floor the ankles come from the floor-contact model of _fr14q2.mjs (ball of the foot fixed while the
// heel lifts) and the pelvis is placed so the hip sits over the ankle at the keyed knee angle; in the air the pelvis follows a
// parabola (peak CAL.JUMP above the take-off/landing line) and each ankle = hip + a leg vector blended take-off -> tuck -> landing.
// Frame: +Z front, +X = body left, floor y = 0.
import { build } from './_home-armfix-r1.mjs';
import { FOOT, footH, groundAnkle, hipsOf, pelvisForHip, hipOver, legVec, floorFoot, pk, armTo, handOf, REST, UA, FA, sg, r4, add, sub, mul, nrm, bodyX, lerp, ez, D2R } from './_fr14q2.mjs';

const PER = 2.0, N = 3, DUR = PER * N;
export const CAL = { FX: 0.10, ZB: 0.15, JUMP: 0.30, TUCK: [92, 112], T0: 0.88, T1: 1.40, ELB: 164, PSI: 9 };
const u = t => ((t % PER) + PER) % PER;
// ground keys (u)
const pitchG = pk([[0, 0], [0.70, 0], [0.88, 32], [1.40, 28], [1.55, 0], [2.0, 0]], PER);
const kneeG = pk([[0, 175], [0.30, 175], [0.70, 121], [0.88, 173], [1.40, 172], [1.68, 127], [1.92, 175], [2.0, 175]], PER);
const dzG = pk([[0, -0.012], [0.30, -0.012], [0.70, -0.10], [0.88, 0.03], [1.40, 0.025], [1.68, -0.09], [1.92, -0.012], [2.0, -0.012]], PER);
const leanK = pk([[0, 3], [0.30, 3], [0.70, 24], [0.88, 2], [1.14, 12], [1.40, 4], [1.68, 21], [1.92, 3], [2.0, 3]], PER);
const ankG = (s, t) => groundAnkle(sg(s) * CAL.FX, CAL.ZB, pitchG(t));
function groundPelvis(t) { const A = ankG('right', t), H = hipOver(A, kneeG(t), dzG(t), -0.0815 + CAL.FX); return pelvisForHip('right', H, hipsOf(leanK(t))); }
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
const pitchA = pk([[0, 32], [0.5, 22], [1, 28]], 1.0001);
export function ankleOf(s, t) {
  if (!inAir(t)) return ankG(s, t);
  const f = sF(t), tuck = add(legVec(...CAL.TUCK), [sg(s) * 0.012, 0, 0]);
  const rel = f < 0.5 ? lerp(rel0(s), tuck, ez(f / 0.5)) : lerp(tuck, rel1(s), ez((f - 0.5) / 0.5));
  return add(hipW(s, t), rel);
}
const pitchOf = t => inAir(t) ? pitchA(sF(t)) : pitchG(t);
const poleOf = s => t => { const H = hipW(s, t); return [H[0] + sg(s) * 0.16, H[1] - 0.25, H[2] + 1.0]; };
export const tuckOf = t => inAir(t) ? Math.sin(Math.PI * sF(t)) : 0;
// arms: flexion phi (0 = hanging, 90 = forward), small abduction, elbows a little bent, palms facing in
const phiK = pk([[0, 6], [0.30, 6], [0.70, -26], [0.88, 92], [1.14, 58], [1.40, 52], [1.68, 22], [1.92, 6], [2.0, 6]], PER);
const ARM = Math.sqrt(UA * UA + FA * FA - 2 * UA * FA * Math.cos(CAL.ELB * D2R));
export const armR = s => t => {
  const ph = phiK(t) * D2R, ps = CAL.PSI * D2R, S = REST.shoulder(s);
  const d = nrm([sg(s) * Math.sin(ps), -Math.cos(ph) * Math.cos(ps), Math.sin(ph) * Math.cos(ps)]);
  const W = add(S, mul(d, ARM));
  const back = nrm(sub([0, 0, -1], mul(d, -d[2])));            // elbow bends with the forearm forward: pole behind the arm
  return armTo(s, W, add(add(S, mul(d, UA)), mul(back, 0.4)), [-sg(s), 0, 0]);
};
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +leanK(t).toFixed(3)], [[0, 0, 1], 0], [[0, 1, 0], 0]] },
  chest: { waist: [[[1, 0, 0], t => +(4 * tuckOf(t)).toFixed(3)]] },
  hands: { left: handOf('left', armR('left')), right: handOf('right', armR('right')) },
  feet: { left: floorFoot('left', t => ankleOf('left', t), pitchOf, poleOf('left')), right: floorFoot('right', t => ankleOf('right', t), pitchOf, poleOf('right')) },
  constraints: [], solve: { vars: [], reg: {} },
}, { jump: tuckOf });
// ground windows (feet on the floor) and flat-foot windows (heels down) per jump, for the pins / flight checks
const W = (a, b) => Array.from({ length: N }, (_, i) => [+(i * PER + a).toFixed(3), +(i * PER + b).toFixed(3)]);
export const windows = { flat: [...W(0, 0.70), ...W(1.55, 2.0)], ground: [...W(0, CAL.T0), ...W(CAL.T1, 2.0)], air: W(CAL.T0 + 0.01, CAL.T1 - 0.01) };
export const probe = { pelvisOf, ankleOf, armR, kneeG, windows, FOOT };
export default {
  id: 'h-tuck-jump', name: '抱膝跳', nameEn: 'Tuck Jump',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'calves', 'hip-flexors'], side: 'both', pulseTrack: 'jump', pulseBase: 0.3 },
  camera: { dir: [0.75, 0.12, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 1.14, fitTimeline: true },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 520 },
  stillAt: 1.14,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [],
  keyFrames: [0.2, 0.7, 1.14, 1.68],
  qa: { pins: [], allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

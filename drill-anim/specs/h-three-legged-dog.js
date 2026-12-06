// h-three-legged-dog 三腿下犬式 (three-legged downward dog) · fitness-r14 batch 9 (qua, 2026-12-06, branch qua/fitness-r14).
// Downward dog on the mat (hands shoulder-width, arms straight, hips high, legs straight, heels sinking toward the mat); one leg lifts
// straight back and up (knee >= 172) along the line of the back, holds 2 s, and comes back down to the mat; the hands and the standing
// foot never move, hips stay square. One side shown (right leg lifts); the app mirrors. 2 reps x 5.0 s = 10 s:
// 0.5 dog, 1.0 lift, 2.0 hold, 1.0 lower, 0.5 dog.
// Down dog = h-plank-to-down-dog at its V (tracks dog = 1, press = 1: pelvis target 0.72 weight 3, shoulderCenter x 0.41, hip rot 70,
// heels 0.45; frame of _floor-pushup-r1: head -X, face down, body left +Z; solver px / py / h0). The lifting (right) foot is a world
// 'free' foot: its ankle and orientation equal the planted floor foot at lift 0 (read off a metrics-only probe), and rotate about the
// world Z axis through the right hip joint by THETA * l(t) (sagittal plane), so the leg keeps its length and stays straight.
import { build } from '../lib/home-anim.mjs';
const DUR = 10, REP = 5, HW = 0.215, HX = 0.05;
export const CAL = { PLANT: false, THETA: 95, HIP: [0.652663, 0.750322, -0.081543], ANK: [1.2976, 0.2361, -0.1], SHORT: 0,
  FIX: true, PEL: [0.6266, 0.7102, 0], HROT: 51.55 };
// FIX: pelvis and hip rotation frozen at the solved planted down dog (metrics-only probe: pelvis [0.6266, 0.7102, 0], hips up
// rot 51.55 deg about Z, the hub waist matching the solved one), no solver: with the lifted leg out of the solve the pelvis drifted 2-3 mm and locked the arms.
// SHORT: the lifted ankle comes this much closer to the hip at the top (the solved hip shifts ~1.6 mm in the hold; knee would lock at 180)
const ez = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
export const lOf = t => { const u = ((t % REP) + REP) % REP; return u < 0.5 ? 0 : u < 1.5 ? ez(u - 0.5) : u < 3.5 ? 1 : u < 4.5 ? 1 - ez(u - 3.5) : 0; };
const hand = s => ({ mode: 'floor', at: [HX, s * HW], finger: [-1, 0], pole: [0.42, 0.29, s * (HW + 0.30)] });
const pitchOf = heel => 76.2 - 38 * heel;
const PITCH = pitchOf(0.45);
const floorFoot = s => ({ mode: 'floor', at: [+(1.198 + 0.194 * Math.cos(PITCH * Math.PI / 180)).toFixed(4), s * 0.10], heading: -90, pitch: PITCH });
const D2R = Math.PI / 180;
const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
export const ankleAt = t => { const l = lOf(t), a = CAL.THETA * l * D2R, d0 = [CAL.ANK[0] - CAL.HIP[0], CAL.ANK[1] - CAL.HIP[1], CAL.ANK[2] - CAL.HIP[2]], n = Math.hypot(d0[0], d0[1]), k = (n - CAL.SHORT * l) / n, r = rotZ([d0[0] * k, d0[1] * k, d0[2]], a);
  return [+(CAL.HIP[0] + r[0]).toFixed(5), +(CAL.HIP[1] + r[1]).toFixed(5), +(CAL.HIP[2] + r[2]).toFixed(5)]; };
const liftFoot = { mode: 'free', frame: 'world', ankle: t => ankleAt(t), rot: [[[0, 0, 1], 0], [[1, 0, 0], PITCH], [[0, 1, 0], -90], [[0, 0, 1], t => +(CAL.THETA * lOf(t)).toFixed(3)]],
  pole: t => { const k = ankleAt(t); return [+(k[0] * 0.5 + CAL.HIP[0] * 0.5).toFixed(4), 0.3, -0.10]; } };
const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
const P = build(DUR, {
  pelvis: CAL.FIX ? CAL.PEL : [0.66, 0.72, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], CAL.FIX ? CAL.HROT : 70]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: floorFoot(1), right: CAL.PLANT ? floorFoot(-1) : liftFoot },
  constraints: [
    reach('leftArm', 177, 5), reach('rightArm', 177, 5),
    reach('leftLeg', 177, 4), reach('rightLeg', 177, t => +(4 * (1 - lOf(t))).toFixed(4)),
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: t => +(0.3 * (1 - lOf(t))).toFixed(4) },   // the lifted leg drops out of the pelvis solve
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.41, weight: 1.0 },
    { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: 0.710, weight: 3.0 },
  ],
  solve: CAL.FIX ? { vars: [] } : { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
}, { lift: lOf });
export const probe = { lOf, ankleAt };
export default {
  id: 'h-three-legged-dog', name: '三腿下犬式', nameEn: 'Three-Legged Downward Dog',
  sourceBatch: 'fitness-r14',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'hamstrings', 'glute-max'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [-0.2, 0.22, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'], pad: 0.12, k: 1, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  keyFrames: [0.2, 1.0, 2.5, 4.0],
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.93, 0.69, 0.006] }],
  qa: { pins: ['handL', 'handR', 'footL'].map(c => ({ c, when: 'always' })), allowContact: [] },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

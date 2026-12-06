// h-downdog-calf-pedal 下犬交替踩脚跟 (Downward Dog Calf Pedal) · fitness-r14 batch 14 (Hark 第 27 批, 2026-12-06, sandbox draft).
// Downward dog (the inverted V of h-plank-to-down-dog, held): hands and toes stay planted. One knee bends (that heel rises onto the
// ball of the foot) while the other leg straightens and its heel sinks toward the mat; then they swap. Hips stay at the top of the V.
// Loop 6 s = 4 pedals of 1.5 s (right bends, left bends, right, left); each pedal counts 1.
// Frame and V of h-plank-to-down-dog (head -X, face down, body left +Z); pelvis height held by a weighted constraint, the solver
// only nudges the pelvis (px, py, pelvis pitch h0) so both straight arms and the straight (pressing) leg keep their reach.
import { build, keys } from '../lib/home-anim.mjs';
const DUR = 6, HW = 0.215, HX = 0.05, PER = 3;
// right bend amount 0..1 (left is the mirror half a period later)
const bR = keys([[0, 0], [0.25, 0], [1.25, 1], [1.75, 1], [2.75, 0]], PER);
const bL = t => bR(t + PER / 2);
const TOE = 1.14;
const P_PRESS = 65, P_BENT = 92;
const pitchOf = b => P_PRESS + (P_BENT - P_PRESS) * b;
const footX = p => +(TOE + 0.194 * Math.cos(p * Math.PI / 180)).toFixed(4);
const hand = s => ({ mode: 'floor', at: [HX, s * HW], finger: [-1, 0], pole: [0.42, 0.29, s * (HW + 0.30)] });
const foot = (s, b) => ({ mode: 'floor', at: t => [footX(pitchOf(b(t))), s * 0.10], heading: -90, pitch: t => +pitchOf(b(t)).toFixed(3) });
const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
const KB = 140;
const KS = 172;
const kneeOf = b => t => KS - (KS - KB) * b(t);
const P = build(DUR, {
  pelvis: [0.66, 0.72, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], 70]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1, bL), right: foot(-1, bR) },
  constraints: [
    reach('leftArm', 178.5, 5), reach('rightArm', 178.5, 5),
    reach('leftLeg', kneeOf(bL), 4), reach('rightLeg', kneeOf(bR), 4),
    { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
    { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.41, weight: 1.0 },
    { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: 0.735, weight: 3.0 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
}, { pedal: t => Math.max(bR(t), bL(t)) });
export default {
  id: 'h-downdog-calf-pedal', name: '下犬交替踩脚跟', nameEn: 'Downward Dog Calf Pedal',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['calves', 'hamstrings'], side: 'both', pulseTrack: 'pedal', pulseBase: 0.4 },
  camera: { dir: [-0.2, 0.22, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  keyFrames: [0, 0.75, 1.5, 3.0],
  stillAt: 1.5,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.93, 0.69, 0.006] }],
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'elbow.left', min: 172 }, { j: 'elbow.right', min: 172 }],
    allowContact: [],
  },
};

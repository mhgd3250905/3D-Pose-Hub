import { build, keys } from './_home-armfix-r1.mjs';

const duration = 10;
const shift = keys([[0, 0], [0.65, 0], [2.15, 1], [3.15, 1], [4.85, 0],
  [5.65, 0], [7.15, -1], [8.15, -1], [9.85, 0]], duration);
const pelvis = t => [0.101 * shift(t), 0.331 - 0.015 * Math.abs(shift(t)), -0.430];
const hand = sign => ({
  mode: 'floor', at: [sign * 0.188, 0.045], finger: [sign * 0.10, 0.995],
  pole: [sign * 0.125, 0.265, -0.36],
});
const foot = sign => ({
  mode: 'floor', at: [sign * 0.176, -1.250], heading: sign * 7, pitch: 66,
  pole: [sign * 0.19, 0.045, -0.64],
});
const motion = build(duration, {
  pelvis,
  hips: { up: [0, 0, 1], front: [0, -1, 0], rot: [[[0, 0, 1], t => -2 * shift(t)]] },
  chest: { waist: [[[1, 0, 0], 3], [[0, 1, 0], t => -8 * shift(t)]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { shift });

export default {
  id: 'h-low-foot-assisted-elbow-support-shift',
  name: '低位双脚辅助肘撑移重',
  nameEn: 'Feet-Assisted Low Elbow Support Shift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['deltoids', 'triceps', 'obliques'], side: 'both', pulseBase: 0.3 },
  camera: { dir: [0.93, 0.33, 0.62], fit: ['head', 'pelvis', 'leftElbow', 'rightElbow',
    'leftPalm', 'rightPalm', 'leftToe', 'rightToe'], pad: 0.21, k: 1, at: 2.55, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 530 },
  props: [], stillAt: 2.55,
  keyFrames: [0, 0.65, 1.40, 2.15, 2.65, 3.15, 4.85, 6.45, 7.15, 8.15, 9.85, 10],
  qa: { pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
};

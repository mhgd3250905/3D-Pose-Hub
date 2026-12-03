import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const lean = keys([[0, 0], [0.65, 0], [2.8, 1], [4.9, 1], [7.25, 0]], duration);
const pelvis = t => [0, 0.361 - 0.002 * lean(t), -0.371 + 0.132 * lean(t)];
const hand = sign => ({
  mode: 'floor', at: [sign * 0.165, -0.043], finger: [sign * 0.574, 0.819],
  pole: t => [sign * (0.155 - 0.057 * lean(t)), 0.290, -0.128 + 0.025 * lean(t)],
});
const foot = sign => ({
  mode: 'floor', at: [sign * 0.159, -1.064], heading: sign * 5, pitch: 73,
  pole: [sign * 0.18, 0.06, -0.65],
});
const motion = build(duration, {
  pelvis,
  hips: { up: [0, 0, 1], front: [0, -1, 0] },
  chest: { waist: [[[1, 0, 0], t => -2 + 10 * lean(t)]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { lean });

export default {
  id: 'h-low-foot-assisted-elbow-support-shift',
  name: '低位双脚辅助肘撑移重',
  nameEn: 'Feet-Assisted Low Elbow Support Shift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['deltoids', 'triceps', 'obliques'], side: 'both', pulseTrack: 'lean', pulseBase: 0.28 },
  camera: { dir: [1, 0.36, 0.12], fit: ['head', 'pelvis', 'leftElbow', 'rightElbow',
    'leftPalm', 'rightPalm', 'leftToe', 'rightToe'], pad: 0.19, k: 1, at: 3.8, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 525 },
  props: [], stillAt: 3.8,
  keyFrames: [0, 0.65, 1.5, 2.2, 2.8, 3.8, 4.9, 5.8, 6.6, 7.25, 8],
  qa: { pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
};

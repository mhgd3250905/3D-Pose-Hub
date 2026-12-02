import { build, keys, lerp } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.16, 0], [1.28, 1], [6.55, 1], [7.80, 0]], duration);
const reach = keys([[0, 0], [0.65, 0], [1.66, 1], [6.12, 1], [7.04, 0]], duration);
// The left palm meets the front/inner face of the flexed right knee.
// The two targets stay in place during the press, without curling the trunk.
const handStart = [-0.18, 0.29, -0.13];
const handEnd = [-0.110, 0.489, 0.062];
const motion = build(duration, {
  pelvis: [0, 0.113, 0], hips: { up: [-1, 0, 0], front: [0, 1, 0] },
  chest: { waist: [[[0, 0, 1], 1.2]] },
  hands: {
    left: { mode: 'free', frame: 'world', palmAt: t => lerp(handStart, handEnd, reach(t)),
      finger: [0.06, 0.86, 0.50], normal: [0.94, -0.12, 0.32], pole: [-0.18, 0.11, -0.30] },
    right: { mode: 'fingertips', at: [0.04, 0.255], finger: [1, 0, 0.07], normal: [0, -1, 0],
      clear: 0.0067, poleUp: [-0.35, 1.1, -0.1], upperArmTwist: -60, elbowTwist: -15 },
  },
  feet: {
    left: { mode: 'floor', at: [0.50, -0.113], floor: 0.006, heading: 90, pitch: 0,
      poleLow: [0.115, 1.02, 0.73] },
    right: { mode: 'floor', at: t => [0.50 - 0.167 * lift(t), 0.102], floor: 0.006, heading: 90,
      pitch: t => -9 * lift(t), lift: t => 0.513 * lift(t), poleLow: [-0.081, 1.02, 0.73] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift, reach });
export default {
  id: 'h-supine-cross-knee-press', name: '仰卧交叉手膝对推', nameEn: 'Supine Cross-Knee Press',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'obliques'], side: 'both', pulseTrack: 'reach', pulseBase: 0.25 },
  camera: { dir: [-0.32, 0.80, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow',
    'leftKnee', 'rightKnee', 'leftToe', 'rightToe'], pad: 0.12, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 525 },
  props: [{ type: 'mat', at: [0.01, 0, 0], size: [1.65, 0.78, 0.006] }],
  keyFrames: [0, 1.28, 1.66, 4, 6.12, 7.80], stillAt: 4,
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'footL', when: 'always' },
    { c: 'footR', when: 'params.lift<0.001' }], allowContact: ['handL|thighR', 'handL|shinR'] },
};

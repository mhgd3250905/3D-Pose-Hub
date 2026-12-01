import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const duration = 8;
// Shift over the right foot before lifting the left. Return the left sole
// to the floor before bringing the pelvis back between the feet.
const shift = keys([[0, 0], [0.18, 0], [1, 1], [7.12, 1], [7.84, 0]], duration);
const lift = keys([[0, 0], [1, 0], [1.58, 1], [6.58, 1], [7.12, 0]], duration);
function arm(side) {
  return { mode: 'free', frame: 'chest', wrist: t => armWrist(side, 9, 14 + 15 * shift(t), 0.473),
    finger: t => armDir(side, 9, 14 + 15 * shift(t)), normal: [-sg(side), 0, 0],
    poleUp: [sg(side) * 0.55, 1.03, -0.25], relax: 0.8 };
}
const motion = build(duration, {
  pelvis: t => [-0.100 * shift(t), 0.949 - 0.004 * shift(t), -0.006],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: { right: arm('right'), left: arm('left') },
  feet: {
    right: { mode: 'floor', at: [-0.100, 0], heading: -3, pitch: 0, poleLow: [-0.18, 0.53, 0.80] },
    left: { mode: 'floor', at: t => [0.10 - 0.015 * lift(t), 0.025 + 0.012 * lift(t)],
      heading: 3, pitch: t => 8 * lift(t), lift: t => 0.140 * lift(t), poleLow: [0.17, 0.53, 0.8] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });
export default {
  id: 'h-single-leg-balance-hold', name: '徒手单脚静站', nameEn: 'Single-Leg Balance Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-abductors', 'calves'], side: 'right', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.48, 0.13, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe',
    'rightToe', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 4 },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 512 },
  props: [], keyFrames: [0, 1, 1.58, 4, 6.58, 7.12], stillAt: 4,
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'params.lift<0.001' }], allowContact: [] },
};

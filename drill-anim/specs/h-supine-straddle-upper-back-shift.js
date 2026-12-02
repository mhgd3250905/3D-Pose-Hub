import { build, keys, leg, restToWorld, sg } from './_home-armfix-r1.mjs';

const duration = 10;
const shift = keys([[0, 0], [0.30, 0], [2.10, 1], [2.90, 1], [4.70, 0], [5.30, 0],
  [7.10, -1], [7.90, -1], [9.70, 0]], duration);
const roll = t => 8 * shift(t);
const hipsAt = t => ({ up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], roll(t)]] });
const hipFlexion = (side, t) => 82 + sg(side) * 6 * shift(t);
const kneeFlexion = 5;
const spread = side => sg(side) * 31;
function foot(side) {
  const geometry = t => leg(side, hipFlexion(side, t), kneeFlexion, [[[0, 1, 0], spread(side)]]);
  return {
    mode: 'free', frame: 'hips',
    ankle: t => geometry(t).ankle, poleLow: t => geometry(t).knee,
    rot: [
      [t => restToWorld(hipsAt(t), [1, 0, 0]), t => kneeFlexion - hipFlexion(side, t) + 7],
      [[1, 0, 0], spread(side)],
    ],
  };
}
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [0.070, 0.032, sign * 0.379],
  finger: [-0.997, 0, -sign * 0.08], normal: [0, -1, 0],
  pole: [0.24, 0.03, sign * 0.52],
});

const motion = build(duration, {
  pelvis: t => [-0.016 * Math.abs(shift(t)), 0.110 + 0.030 * Math.abs(shift(t)), 0.038 * shift(t)],
  hips: { up: [1, 0, 0], front: [0, 1, 0], rot: [[[1, 0, 0], roll]] },
  chest: { waist: [[[1, 0, 0], t => 9 * shift(t)]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { shift });

export default {
  id: 'h-supine-straddle-upper-back-shift',
  name: '仰卧分腿上背换重心',
  nameEn: 'Supine Straddle Upper-Back Shift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'obliques', 'adductors'], side: 'both', pulseAt: [2.5, 7.5], pulseBase: 0.26 },
  camera: { dir: [-0.32, 0.56, -1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.16, k: 1, at: 2.5, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 513 },
  props: [], stillAt: 2.5,
  keyFrames: [0, 0.30, 1.20, 2.10, 2.90, 3.80, 4.70, 5.30, 6.20, 7.10, 7.90, 8.80, 9.70, 10],
  qa: { pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }], allowContact: [] },
};

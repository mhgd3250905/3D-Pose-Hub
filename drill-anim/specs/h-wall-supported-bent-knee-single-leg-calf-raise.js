import { build, DEG, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.45, 0], [1.75, 1], [2.10, 1], [3.75, 0],
  [4.45, 0], [5.75, 1], [6.10, 1], [7.75, 0]], duration);
const pitch = t => 26 * lift(t);
const ankleAdvance = t => {
  const angle = pitch(t) * DEG;
  return 0.22536 * (1 - Math.cos(angle)) + 0.08107 * Math.sin(angle);
};
const wallHand = sign => ({
  mode: 'free', frame: 'world', wrist: [sign * 0.225, 1.29, 0.519],
  finger: [0, 1, 0], normal: [0, 0, 1], pole: [sign * 0.43, 0.95, 0.21],
});

const motion = build(duration, {
  pelvis: t => [0.078, 0.906 + 0.074 * lift(t), 0.059 + 0.038 * lift(t) + ankleAdvance(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 8]] },
  hands: { left: wallHand(1), right: wallHand(-1) },
  feet: {
    left: { mode: 'floor', at: t => [0.13, ankleAdvance(t)], heading: 0, pitch, pole: [0.132, 0.5, 1] },
    right: {
      mode: 'free', frame: 'world',
      ankle: t => [-0.115, 0.215 + 0.085 * lift(t), -0.195 + 0.038 * lift(t) + ankleAdvance(t)],
      rot: [[[1, 0, 0], 9]], pole: [-0.13, 0.52, 0.72],
    },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 150 }],
  solve: { vars: ['py'], reg: { py: 0.06 } },
}, { lift });

export default {
  id: 'h-wall-supported-bent-knee-single-leg-calf-raise',
  name: '扶墙屈膝单腿提踵',
  nameEn: 'Wall-Supported Bent-Knee Single-Leg Calf Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['calves'], side: 'left', pulseTrack: 'lift', pulseBase: 0.30 },
  camera: { dir: [1, 0.17, -0.54], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.17, k: 1, at: 1.9, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 },
  props: [{ type: 'wall', at: [0, 0, 0.550], yaw: 180, size: [0.95, 1.81, 0.12] }],
  stillAt: 1.9, keyFrames: [0, 0.45, 1.75, 2.10, 3.75, 4.45, 5.75, 6.10, 7.75, 8],
  qa: { pins: ['handL', 'handR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};

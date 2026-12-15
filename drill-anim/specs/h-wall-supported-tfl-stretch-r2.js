import { armDir, armWrist, build, keys } from './_home-armfix-r1.mjs';

const duration = 10;
const cross = keys([[0, 0], [0.3, 0], [1.58, 1], [8.02, 1], [9.46, 0]], duration);
const hold = keys([[0, 0], [1.64, 0], [3.07, 1], [6.77, 1], [7.98, 0]], duration);

const armRoll = keys([[0,105.6],[17,106.3],[45,113.1],[92,113.8],[242,113.2],[276,106.2],[300,105.6]].map(([f,a]) => [f / 30, a]), duration);
const motion = build(duration, {
  pelvis: t => [-0.015 - 0.018 * Math.sin(Math.PI * cross(t)) + 0.105 * hold(t),
    0.925 - 0.054 * cross(t) + 0.006 * hold(t), 0.025 - 0.018 * cross(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => -5 * hold(t)]] },
  chest: { waist: [[[0, 0, 1], t => 16 * hold(t)]] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0.393, 1.24, 0.100],
      elbowTwist: armRoll, finger: [0, 1, 0.1], normal: [1, 0, 0], pole: [0.30, 0.93, 0.31] },
    right: { mode: 'free', frame: 'chest', wrist: armWrist('right', 8, 11, 0.452),
      elbowTwist: 41.85, finger: armDir('right', 8, 11), normal: [1, 0, 0], poleUp: [-0.46, 1.07, -0.33] },
  },
  feet: {
    left: { mode: 'floor', at: t => [0.118 - 0.250 * cross(t), -0.042 - 0.148 * cross(t)],
      heading: t => 3 + 9 * cross(t), pitch: t => 10 * Math.sin(Math.PI * cross(t)), lift: t => 0.074 * Math.sin(Math.PI * cross(t)),
      pole: [0.225, 0.48, 0.66] },
    right: { mode: 'floor', at: [-0.095, 0.133], heading: -7, pitch: 0, pole: [-0.12, 0.49, 0.73] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { hold });

export default {
  id: 'h-wall-supported-tfl-stretch-r2', revisionOf: 'h-wall-supported-tfl-stretch', alignBendPlanes: true, name: '扶墙交叉腿侧髋伸展', nameEn: 'Wall-Supported Cross-Leg Outer Hip Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-abductors'], side: 'left', pulseTrack: 'hold', pulseBase: 0.3 },
  camera: { dir: [-0.72, 0.12, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.14, k: 1, at: 4.5, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 },
  props: [{ type: 'wall', at: [0.423, 0, 0.07], yaw: -90, size: [1.04, 1.82, 0.11] }],
  stillAt: 4.5, keyFrames: [0, 0.3, 0.84, 1.58, 2.42, 3.07, 4.5, 6.77, 7.98, 8.5, 9.46, 10],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'handL', when: 'always' }], allowContact: [] },
};

import { armDir, armWrist, build, keys, REST, restToWorld, sub } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([[0, 0], [0.60, 0], [2.2, 1], [5.7, 1], [7.25, 0]], duration);
const seatHeight = 0.44;
const tilt = t => 5.60 - 2.00 * lift(t);
const hips = t => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], tilt(t)]] });
// Arc the pelvis about the forearm-side shoulder so the supported elbow stays fixed and the forearm settles on the floor.
const shoulder = [0, 0.2996, -0.008];
const shoulderFromPelvis = sub(REST.shoulder('left'), REST.pelvis);
const pelvis = t => sub(shoulder, restToWorld(hips(t), shoulderFromPelvis));

const motion = build(duration, {
  pelvis,
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], tilt]] },
  hands: {
    left: { mode: 'floor', at: [0, 0.215], finger: [0, 1], pole: [0, -0.28, -0.24] },
    right: { mode: 'free', frame: 'chest', wrist: armWrist('right', 9, 15, 0.436),
      finger: armDir('right', 9, 15), normal: [1, 0, 0], poleUp: [-0.53, 1.06, -0.28] },
  },
  feet: {
    right: { mode: 'floor', floor: seatHeight, at: [-1.295, 0.025], heading: 0, pitch: 0, roll: -88,
      pole: [-0.94, 0.63, 0.73] },
    left: { mode: 'floor', at: [-1.273, -0.075], heading: 0, pitch: 0, roll: -87,
      lift: t => 0.205 + 0.048 * lift(t), pole: [-0.88, 0.41, 0.63] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });

export default {
  id: 'h-long-lever-copenhagen-hold-r2', name: '长力臂哥本哈根侧撑', nameEn: 'Long-Lever Copenhagen Plank',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['adductors', 'obliques'], side: 'right', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [1.02, 0.25, 0.72], fit: ['head', 'leftPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'rightPalm'],
    pad: 0.16, k: 1, at: 4, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 815, cx: 510, cy: 527 },
  props: [{ type: 'bench', at: [-1.455, 0, 0.072], length: 0.42, width: 0.44, height: seatHeight }],
  stillAt: 4, keyFrames: [0, 0.6, 1.4, 2.2, 4, 5.7, 6.47, 7.25, 8],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
};

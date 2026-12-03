import { armDir, armWrist, build, keys, lerp, REST, restPtW } from './_home-armfix-r1.mjs';

const duration = 9;
const shift = keys([[0, 0], [0.25, 0], [1.15, 1], [8.12, 1], [8.75, 0]], duration);
const lift = keys([[0, 0], [1.15, 0], [1.90, 1], [7.38, 1], [8.12, 0]], duration);
const squat = keys([[0, 0], [1.78, 0], [3.76, 1], [4.32, 1], [7.38, 0]], duration);
const pelvis = t => [-0.105 * shift(t) - 0.008 * squat(t), 0.950 - 0.028 * shift(t) - 0.477 * squat(t),
  0.026 - 0.201 * squat(t)];
const hipHinge = t => 6 * shift(t) + 35 * squat(t);
const hipRoll = t => 3 * shift(t);

function freeAnkle(t) {
  const airborne = lift(t), depth = squat(t);
  const hip = restPtW({ up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], hipHinge(t)], [[0, 0, 1], hipRoll(t)]] }, pelvis(t), REST.hip('left'));
  const x = lerp(0.119, 0.072, airborne);
  const ankleHeight = 0.084 + 0.090 * airborne + 0.045 * depth + 0.007 * airborne + 0.021 * depth;
  const reach = 0.815;
  const forward = Math.sqrt(Math.max(0.02 ** 2, reach ** 2 - (hip[1] - ankleHeight) ** 2 - (hip[0] - x) ** 2));
  return [x, lerp(0.022, hip[2] + forward, airborne)];
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], hipHinge], [[0, 0, 1], hipRoll]] },
  chest: { waist: [[[1, 0, 0], t => -9 * squat(t)]] },
  hands: {
    right: { mode: 'free', frame: 'world', palmAt: [-0.366, 1.064, 0.281], finger: [-0.9, 0.435, 0], normal: [0, 0, 1],
      pole: [-0.12, 0.79, -0.12], relax: 0 },
    left: { mode: 'free', frame: 'chest', wrist: t => armWrist('left', 28 + 56 * squat(t), 24, 0.46),
      finger: t => armDir('left', 28 + 56 * squat(t), 24), normal: [-1, 0, 0], poleUp: [0.55, 1.06, -0.33] },
  },
  feet: {
    right: { mode: 'floor', at: [-0.112, 0], heading: -8, pitch: 0, pole: [-0.08, 0.53, 0.92] },
    left: { mode: 'floor', at: freeAnkle, heading: 5, pitch: t => -11 * lift(t) - 26 * squat(t),
      lift: t => 0.090 * lift(t) + 0.045 * squat(t), pole: [0.16, 0.72, 0.60] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });

export default {
  id: 'h-doorframe-assisted-pistol-squat', name: '扶稳手枪蹲', nameEn: 'Assisted Pistol Squat',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'right', pulseTrack: 'squat', pulseBase: 0.28 },
  camera: { dir: [-1, 0.18, 0], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.20, k: 1, at: 4.05, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 790, cx: 512, cy: 510 },
  props: [
    { type: 'wall', at: [-0.46, 0, 0.285], yaw: 180, size: [0.24, 1.86, 0.065], base: '#726961' },
    { type: 'wall', at: [0.59, 0, 0.285], yaw: 180, size: [0.15, 1.86, 0.065], base: '#726961' },
    { type: 'wall', at: [0.0425, 1.86, 0.285], yaw: 180, size: [1.245, 0.11, 0.065], base: '#726961' },
  ],
  stillAt: 4.05, keyFrames: [0, 1.15, 1.90, 2.78, 3.76, 4.05, 4.32, 5.85, 7.38, 8.12, 9],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: [] },
};

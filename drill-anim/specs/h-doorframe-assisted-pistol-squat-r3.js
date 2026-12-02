import { armDir, armWrist, build, keys, lerp, REST, restPtW } from './_home-armfix-r1.mjs';

const duration = 9;
const lift = keys([[0, 0], [1.15, 0], [1.90, 1], [7.38, 1], [8.12, 0]], duration);
const squat = keys([[0, 0], [1.78, 0], [3.76, 1], [4.32, 1], [7.38, 0]], duration);
const freeSole = t => 0.090 * lift(t) + 0.078 * squat(t);
const pelvis = t => [-0.105 - 0.008 * squat(t), 0.922 - 0.477 * squat(t),
  0.026 - 0.201 * squat(t)];
const hipHinge = t => 6 + 35 * squat(t);
const hipRoll = () => 3;
const sideBend = t => -17 * Math.sin(Math.PI * squat(t) ** 1.2);
const jamb = { x: -0.794, z: 0.111, gripY: 1.055, radius: 0.0145 };

// V5 grip wraps around its local Z axis through the offset below. A quarter-turn
// about X makes that axis vertical, with the thumb above the fingers.
const gripOffset = [-0.085, 0, 0.0265];
const gripWrist = [jamb.x - gripOffset[0], jamb.gripY, jamb.z - gripOffset[2]];
const gripFinger = [-0.98253144, 0.17783482, -0.05483374];
const gripNormal = [-0.06068526, -0.02762938, 0.99777448];

function freeAnkle(t) {
  const airborne = lift(t), depth = squat(t);
  const hip = restPtW({ up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], hipHinge(t)], [[0, 0, 1], hipRoll(t)]] }, pelvis(t), REST.hip('left'));
  const x = lerp(0.119, 0.072 + 0.035 * depth, airborne);
  const ankleHeight = 0.084 + freeSole(t) + 0.007 * airborne + 0.025 * depth;
  const reach = 0.815 + 0.004 * depth;
  const forward = Math.sqrt(Math.max(0.02 ** 2, reach ** 2 - (hip[1] - ankleHeight) ** 2 - (hip[0] - x) ** 2));
  return [x, lerp(0.022, hip[2] + forward, airborne)];
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1],
    rot: [[[1, 0, 0], hipHinge], [[0, 0, 1], hipRoll]] },
  chest: { waist: [[[1, 0, 0], t => -9 * squat(t)], [[0, 0, 1], sideBend]] },
  hands: {
    right: { mode: 'free', frame: 'world', wrist: gripWrist, finger: gripFinger, normal: gripNormal,
      pole: [-0.57, 0.68, -0.30], relax: 0 },
    left: { mode: 'free', frame: 'chest', wrist: t => armWrist('left', 28 + 56 * squat(t), 24, 0.46),
      finger: t => armDir('left', 28 + 56 * squat(t), 24), normal: [-1, 0, 0], poleUp: [0.55, 1.06, -0.33] },
  },
  feet: {
    right: { mode: 'floor', at: [-0.112, 0], heading: -8, pitch: 0, pole: [-0.08, 0.53, 0.92] },
    left: { mode: 'floor', at: freeAnkle, heading: 5, pitch: t => -11 * lift(t) - 32 * squat(t),
      lift: freeSole, pole: [0.16, 0.72, 0.60] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });

export default {
  id: 'h-doorframe-assisted-pistol-squat-r3', name: '扶稳手枪蹲', nameEn: 'Assisted Pistol Squat',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip: { side: 'right', dumbbell: false, r: jamb.radius } },
  pose: { base: motion.base, deltas: motion.deltas }, timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'right', pulseTrack: 'squat', pulseBase: 0.28 },
  camera: { dir: [1, 0.22, 0.82], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.20, k: 1, at: 4.05, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 790, cx: 512, cy: 510 },
  props: [
    { type: 'wall', at: [-0.921, 0, 0.045], yaw: 180, size: [0.15, 1.86, 0.14], base: '#726961' },
    { type: 'wall', at: [0.65, 0, 0.045], yaw: 180, size: [0.15, 1.86, 0.14], base: '#726961' },
    { type: 'wall', at: [-0.1355, 1.86, 0.045], yaw: 180, size: [1.721, 0.11, 0.14], base: '#726961' },
    { type: 'band', from: [jamb.x, 0.03, jamb.z], to: [jamb.x, 1.86, jamb.z], r: jamb.radius, sag: 0, colour: '#726961' },
    { type: 'wall', at: [-0.826, 0.20, 0.08], yaw: 180, size: [0.08, 0.045, 0.062], base: '#726961' },
    { type: 'wall', at: [-0.826, 1.66, 0.08], yaw: 180, size: [0.08, 0.045, 0.062], base: '#726961' },
  ],
  stillAt: 4.05, keyFrames: [0, 1.15, 1.90, 2.78, 3.76, 4.05, 4.32, 5.85, 7.38, 8.12, 9],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'handR', when: 'always' }], allowContact: [] },
};

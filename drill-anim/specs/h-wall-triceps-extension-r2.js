import { build, keys } from './_home-armfix-r1.mjs';

const duration = 8;
const bend = keys([[0, 0], [0.35, 0], [1.75, 1], [2.15, 1], [3.55, 0]], 4);
const bodyLean = t => 19.9 + 9.12 * bend(t);
const footX = 0.920;
const pelvis = t => {
  const theta = bodyLean(t) * Math.PI / 180;
  return [footX - 0.868 * Math.sin(theta), 0.090 + 0.868 * Math.cos(theta), 0];
};
// Rotate each fixed support contact frame from the floor onto the wall.
// These solver axes account for the asymmetric wrist-to-palm geometry.
const wallHands = {
  left: { wristX: 0.027990604, finger: [-0.067557894, 0.962929977, -0.261154710], normal: [-0.981322860, -0.111384723, -0.156840315] },
  right: { wristX: 0.028446362, finger: [-0.078369417, 0.961738976, 0.262519275], normal: [-0.981559268, -0.120492586, 0.148401267] },
};
const hand = (side, sign) => {
  const { wristX, finger, normal } = wallHands[side];
  return { mode: 'free', frame: 'world', wrist: [wristX + 0.0002, 1.403, sign * 0.184],
    finger, normal, elbowTwist: t => sign * (79.5 - 6 * bend(t)), pole: [-0.08, 1.07, sign * 0.184] };
};
const foot = sign => ({ mode: 'floor', at: [footX, sign * 0.085], heading: -90, pitch: 0 });
const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [-1, 0, 0], rot: [[[0, 0, 1], bodyLean]] },
  hands: { left: hand('left', 1), right: hand('right', -1) }, feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { bend });
const s = {
  revisionOf:'h-wall-triceps-extension',alignBendPlanes:true, name: '扶墙徒手臂屈伸', nameEn: 'Wall Triceps Extension',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['triceps'], side: 'both', pulseTrack: 'bend', pulseBase: 0.3 },
  camera: { dir: [0.19, 0.13, 1], fit: ['head','pelvis','leftPalm','rightPalm','leftElbow','rightElbow','leftToe','rightToe'], pad: 0.15, k: 1, at: 1.95, drift: 0 },
  frame: { mode: 'fit', width: 790, cx: 512, cy: 520 }, props: [{type:'wall', at:[0,0,0], yaw:90, size:[0.79,1.73,0.08]}],
  stillAt: 1.95, keyFrames: [0, 1.05, 1.95, 2.85, 4],
  qa: { jointPins: ['leftPalm','rightPalm','leftAnkle','rightAnkle'].map(j => ({j})), pins: [], straight: [], allowContact: [] },
};
s.id='h-wall-triceps-extension-r2';
export default s;

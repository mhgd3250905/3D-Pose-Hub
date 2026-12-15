import { build, keys, TH, SH } from './_home-armfix-r1.mjs';

const duration = 10;
const stretch = keys([[0, 0], [0.55, 0], [2.5, 1], [7.5, 1], [9.45, 0]], duration);
const pitch = t => -18 * stretch(t);
const stepX = 0.50;
const stepHeight = 0.15;
const soleY = -0.08402;
const ballZ = 0.147;
// The ball stays at the tread edge while the heel describes a short arc behind it.
const ankle = (t, sign) => {
  const angle = pitch(t) * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  return [stepX + soleY * s + ballZ * c, stepHeight - soleY * c + ballZ * s, sign * 0.092];
};
const pelvis = t => {
  const [x, y] = ankle(t, 1);
  const px = 0.52;
  return [px, y + 0.047 + Math.sqrt((TH + SH - 0.001) ** 2 - (x - px) ** 2), 0];
};
const wallHands = {
  left: { wristX: 0.027990604, finger: [-0.067557894, 0.962929977, -0.261154710], normal: [-0.981322860, -0.111384723, -0.156840315] },
  right: { wristX: 0.028446362, finger: [-0.078369417, 0.961738976, 0.262519275], normal: [-0.981559268, -0.120492586, 0.148401267] },
};
const hand = (side, sign) => {
  const { wristX, finger, normal } = wallHands[side];
  return { mode: 'free', frame: 'world', wrist: [wristX, 1.43, sign * 0.184],
    finger, normal, elbowTwist:sign*79, pole: [0.23, 1.06, sign * 0.195] };
};
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: t => ankle(t, sign),
  rot: [[[1, 0, 0], pitch], [[0, 1, 0], -90]], pole: [0.15, 0.57, sign * 0.087],
});
const animation = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [-1, 0, 0], rot: [[[0, 0, 1], 8]] },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot(1), right: foot(-1) }, constraints: [], solve: { vars: [], reg: {} },
}, { stretch });

const s = {
  revisionOf:'h-step-calf-stretch',alignBendPlanes:true, name: '扶稳台阶直膝小腿拉伸', nameEn: 'Supported Step Calf Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: animation.tracks }, pose: { base: animation.base, deltas: animation.deltas },
  highlight: { groups: ['calves'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.75, 0.33, -1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftAnkle', 'rightAnkle'], pad: 0.16, k: 1, drift: 0, at: 5 },
  props: [
    { type: 'wall', at: [stepX, 0, 0], yaw: 90, size: [0.66, stepHeight, stepX], base: '#546576' },
    { type: 'wall', at: [0, 0, 0], yaw: 90, size: [0.79, 1.69, 0.08], base: '#7d7269' },
  ],
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 }, stillAt: 5, keyFrames: [0, 1.5, 5, 8.5, 10],
  qa: { jointPins: ['leftPalm', 'rightPalm'].map(j => ({ j })), pins: [], allowContact: [] },
};
s.id='h-step-calf-stretch-r2';
export default s;

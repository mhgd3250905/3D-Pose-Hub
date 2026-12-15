import { build, keys } from './_home-armfix-r1.mjs';

const duration = 10;
const stretch = keys([[0, 0], [0.55, 0], [2.5, 1], [7.5, 1], [9.45, 0]], duration);
const jambX = -0.24;
const raisedFootPitch = t => 31 - 13 * stretch(t);

function raisedAnkle(t) {
  const angle = raisedFootPitch(t) * Math.PI / 180;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  // Two adjacent rear-sole surface points define the contact envelope.
  const heelOffset = Math.min(-0.04739 * cosine - 0.08087 * sine,
    -0.04687 * cosine - 0.08181 * sine);
  return [jambX - heelOffset + 0.0003, 0.817 + 0.1106 * stretch(t), -0.082];
}
const hand = sign => ({
  mode: 'free', frame: 'world', palmAt: [-0.055, 0.005, sign * 0.247],
  elbowTwist: -6 * sign, finger: [-1, 0, 0], normal: [0, -1, 0], pole: [0.21, 0.061, sign * 0.29],
});
const animation = build(duration, {
  pelvis: [0, 0.1166, 0], hips: { up: [1, 0, 0], front: [0, 1, 0] },
  chest: {waist: [[[0,0,1], -1]]},
  hands: { left: hand(1), right: hand(-1) },
  feet: {
    left: { mode: 'floor', at: [-0.871, 0.105], heading: -90, pitch: -79, lift: 0.0004,
      pole: [-0.43, 0.45, 0.105] },
    // Keep the sole behind the shin as the shoe pitches around its rear heel.
    right: { mode: 'free', frame: 'world', ankle: raisedAnkle,
      rot: [[[0, 1, 0], 90], [[1, 0, 0], 180], [[0, 0, 1], raisedFootPitch]],
      pole: [0.40, 0.51, -0.082] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch });

const s = {
  revisionOf:'h-doorframe-hamstring-stretch-r2',alignBendPlanes:true, name: '门框仰卧腿后侧拉伸', nameEn: 'Supine Doorway Hamstring Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: animation.tracks }, pose: { base: animation.base, deltas: animation.deltas },
  highlight: { groups: ['hamstrings'], side: 'right', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.41, 0.52, 1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'rightKnee', 'rightAnkle', 'rightPalm'], pad: 0.15, k: 1, drift: 0, at: 5 },
  props: [
    { type: 'wall', at: [jambX, 0, -0.153], yaw: 90, size: [0.29, 1.2, 0.085], base: '#7d7269' },
    { type: 'mat', at: [0.02, 0, 0], size: [1.85, 0.72, 0.006] },
    { type: 'mat', at: [0.67, 0.014, 0], size: [0.22, 0.24, 0.014] },
  ],
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 }, stillAt: 5, keyFrames: [0, 1.5, 5, 8.5, 10],
  qa: { jointPins: ['leftAnkle', 'leftPalm', 'rightPalm'].map(j => ({ j })), pins: [{ c: 'footL', when: 'always' }], allowContact: [] },
};
s.id='h-doorframe-hamstring-stretch-r3';
export default s;

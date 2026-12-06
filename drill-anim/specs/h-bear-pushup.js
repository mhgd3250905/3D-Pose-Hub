// h-bear-pushup 熊式俯卧撑（Bear Push-Up） · antigravity/fitness-r14-anti
// Bear hold (quadruped, hands under shoulders, toes tucked, knees hovering ~3 cm off mat, straight arms >= 172 deg)
// -> Bend elbows ~45 deg back-outward and lower head forward-down ahead of the hands (bottom head clearance >= 3 cm, knees still hovering)
// -> Press smoothly back to straight-arm bear hold. 2 reps / 6.0 s (180 frames, f179==f0).
// Coordinate frame: head +X, face down (-Y), body left = -Z, body right = +Z (matches h-bear-plank & h-bear-to-pike).
import { build, keys } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const TILT0 = 10.278;
const KY = 0.079; // knee bone height giving ~3.2-3.8 cm skin hover above mat throughout rep

// 2 reps / 6.0 s (3.0 s per rep): 0.25 top -> 1.20 down -> 0.35 bottom -> 1.00 press -> 0.20 top
const p = keys([
  [0.00, 0], [0.25, 0], [1.45, 1], [1.80, 1], [2.80, 0],
  [3.25, 0], [4.45, 1], [4.80, 1], [5.80, 0], [6.00, 0],
], DUR);

const floorHand = z => ({
  mode: 'floor',
  at: [0.0, z],
  finger: [1, Math.sign(z) * 0.12],
  poleUp: [Math.sign(z) * -0.42, 0.85, 0.25],
});

const foot = z => ({
  mode: 'floor',
  at: [-0.875, z],
  heading: 90,
  pitch: 62,
  lift: 0.002,
  pole: [-0.515, 0.0407, z],
});

const P = build(DUR, {
  pelvis: t => [+(-0.392 + 0.045 * p(t)).toFixed(4), +(0.420 - 0.025 * p(t)).toFixed(4), -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => +(TILT0 - 30 * p(t)).toFixed(3)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(0.195), left: floorHand(-0.195) },
  feet: { left: foot(-0.09), right: foot(0.09) },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: [t => +(-0.510 + 0.025 * p(t)).toFixed(4), t => +(KY + 0.004 * p(t)).toFixed(4), -0.09], weight: 1.5 },
    { type: 'mid', limb: 'rightLeg', at: [t => +(-0.510 + 0.025 * p(t)).toFixed(4), t => +(KY + 0.004 * p(t)).toFixed(4), 0.09], weight: 1.5 },
    { type: 'reach', limb: 'leftArm', angle: t => +(173.5 - 78 * p(t)).toFixed(2), weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: t => +(173.5 - 78 * p(t)).toFixed(2), weight: 4 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(0.00 + 0.14 * p(t)).toFixed(4), weight: 1.2 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: t => +(0.512 - 0.240 * p(t)).toFixed(4), weight: 1.2 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 }, iters: 40 },
}, { down: p });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Neutral-to-gently-lifted neck so gaze stays ahead of the fingertips and bottom head stays cleanly >= 3 cm off mat
const headPose = perFrame(DUR, t => [+(-6 - 8 * p(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-bear-pushup',
  name: '熊式俯卧撑',
  nameEn: 'Bear Push-Up',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headPose, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['deltoids', 'triceps', 'chest', 'abs'], side: 'both', pulseTrack: 'down', pulseBase: 0.35 },
  camera: { dir: [0.35, 0.22, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.92, drift: 0, at: 1.6, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 760, cx: 512, cy: 530 },
  stillAt: 1.6,
  props: [{ type: 'mat', at: [-0.21, 0, 0], size: [1.90, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 0.85, 1.6, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'elbow.left', min: 172, when: 'params.down<0.001' }, { j: 'elbow.right', min: 172, when: 'params.down<0.001' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
};

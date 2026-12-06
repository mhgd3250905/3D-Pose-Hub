// h-push-up-shoulder-tap 俯卧撑接交替触肩（Push-Up to Shoulder Tap） · antigravity/fitness-r14-anti
// Combines standard floor push-up + rotator-cuff-A alternating plank shoulder taps in one seamless 8.0 s (240-frame) cycle:
// Wide-stance straight-arm plank (feet slightly wider than shoulders, knees >= 172 deg, elbows >= 172 deg)
// -> Push-up #1 (elbows ~45 deg back-outward) -> Push to straight-arm top -> Left hand taps right shoulder & returns
// -> Push-up #2 -> Push to straight-arm top -> Right hand taps left shoulder & returns (f239 == f0).
// Coordinate frame: head +X, body faces floor (-Y), body left = -Z, body right = +Z (matches rotator-cuff-A).
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 8.0;
const TH = 17.5; // high-plank body incline (deg)
const HX = 0.0, HZ = 0.205; // hands under shoulders
const FX = -1.17, FZ = 0.22; // feet slightly wider than shoulder width (44 cm span) for anti-rotation stability

// Two non-overlapping push-ups (t=0.20..2.20 and 4.20..6.20) + alternating taps (tapL 2.40..3.85, tapR 6.40..7.85)
const downKeys = [
  [0.00, 0], [0.20, 0], [1.15, 1], [1.35, 1], [2.20, 0],
  [4.20, 0], [5.15, 1], [5.35, 1], [6.20, 0], [8.00, 0],
];
const tapLKeys = [
  [0.00, 0], [2.40, 0], [2.95, 1], [3.25, 1], [3.85, 0], [8.00, 0],
];
const tapRKeys = [
  [0.00, 0], [6.40, 0], [6.95, 1], [7.25, 1], [7.85, 0], [8.00, 0],
];

const floorHand = z => ({
  mode: 'floor',
  at: [HX, z],
  finger: [1, Math.sign(z) * 0.10],
  poleUp: [Math.sign(z) * -0.40, 0.86, 0.28],
});

const foot = (z, depth) => ({
  mode: 'floor',
  at: [+(FX + 0.047 * depth).toFixed(4), z],
  heading: 90,
  pitch: +(66 + 14 * depth).toFixed(2),
});

// Front-deltoid shoulder tap geometry: right hand (+Z) taps front of LEFT deltoid (+X in chest frame), left hand (-Z) taps front of RIGHT deltoid (-X)
const tapHand = (s, z) => ({
  plant: floorHand(z),
  free: {
    mode: 'free',
    frame: 'chest',
    palmAt: [s * 0.168, 1.395, 0.025],
    finger: [s * 0.35, 0.35, -0.87],
    normal: [-s * 0.10, -0.92, -0.38],
    poleUp: [-s * 0.10, 1.05, 0.58],
  },
  w: 0,
  blendPole: true,
  arc: 0.06,
  arcDir: [0.15, 0.98, 0],
  touch: { clear: 0.019, from: 0.70 },
});

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headNeutral = perFrame(DUR, () => [-6, 0, 0]);

export default {
  id: 'h-push-up-shoulder-tap',
  name: '俯卧撑接交替触肩',
  nameEn: 'Push-Up to Shoulder Tap',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: {
    duration: DUR,
    tracks: { down: downKeys, tapL: tapLKeys, tapR: tapRKeys },
  },
  pose: {
    base: {
      pelvis: [-0.42, 0.40, 0],
      hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], TH], [[1, 0, 0], 0]] },
      hands: {
        right: tapHand(1, HZ),
        left: tapHand(-1, -HZ),
      },
      feet: {
        right: foot(FZ, 0),
        left: foot(-FZ, 0),
      },
      constraints: [
        { type: 'reach', limb: 'rightArm', angle: 174.5, weight: 3 },
        { type: 'reach', limb: 'leftArm', angle: 174.5, weight: 3 },
        { type: 'reach', limb: 'rightLeg', angle: 175.5, weight: 4 },
        { type: 'reach', limb: 'leftLeg', angle: 175.5, weight: 4 },
        { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
        { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
        { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.0, weight: 0.3 },
        { type: 'joint', joint: 'pelvis', axis: [0, 0, 1], value: 0.0, weight: 0.4 },
      ],
      solve: { vars: ['px', 'py', 'pz', 'h0'], reg: { px: 1, py: 1, pz: 1, h0: 0.05 }, iters: 45 },
    },
    deltas: {
      down: {
        constraints: [
          { angle: 86 },
          { angle: 86 },
          {},
          {},
          {},
          {},
          { value: 0.055 },
          {},
        ],
        feet: {
          right: foot(FZ, 1),
          left: foot(-FZ, 1),
        },
      },
      tapL: {
        hands: { left: { w: 1 } },
        constraints: [{}, { weight: 0 }, {}, {}, {}, {}, {}, { value: 0.008 }],
      },
      tapR: {
        hands: { right: { w: 1 } },
        constraints: [{ weight: 0 }, {}, {}, {}, {}, {}, {}, { value: -0.008 }],
      },
    },
  },
  v5r2: { fps: 30, head: headNeutral, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['chest', 'triceps', 'deltoids', 'abs'], side: 'both', pulseAt: [1.25, 3.10, 5.25, 7.10], pulseWidth: 0.45, pulseBase: 0.30 },
  camera: {
    dir: [0.58, 0.32, 1.0],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'],
    pad: 0.14, k: 0.90, drift: 0, at: 3.10, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 920, height: 780, cx: 512, cy: 530 },
  stillAt: 3.10,
  props: [{ type: 'mat', at: [-0.42, 0, 0], size: [2.00, 0.76, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.25, 3.10, 7.10],
  qa: {
    pins: [
      { c: 'handR', when: 'locked.right' },
      { c: 'handL', when: 'locked.left' },
      { c: 'footR', when: 'always' },
      { c: 'footL', when: 'always' },
    ],
    straight: [
      { j: 'elbow.right', min: 172, when: 'params.down<0.001 && locked.right' },
      { j: 'elbow.left', min: 172, when: 'params.down<0.001 && locked.left' },
      { j: 'knee.right', min: 172 },
      { j: 'knee.left', min: 172 },
    ],
    touch: [
      { side: 'left', when: 'params.tapL>0.999' },
      { side: 'right', when: 'params.tapR>0.999' },
    ],
    allowContact: ['handL|torso', 'handR|torso'],
  },
};

// h-kneeling-slider-chest-fly 跪姿滑盘夹胸（Kneeling Slider Chest Fly） · antigravity/fitness-r14-anti
// Kneeling plank support: knees grounded on mat, straight rigid line from knees -> hips -> shoulders (no hip sag, no shoulder collapse).
// Both palms press flat on sliders directly under shoulders (elbows softly bent ~160 deg and held nearly constant throughout the rep).
// Hands slide smoothly outward to the sides on the sliders while the chest lowers smoothly toward the floor (bottom chest >= 5 cm),
// then pectorals squeeze both hands back under the shoulders. 2 reps / 6.0 s (180 frames, f179==f0).
// Coordinate frame: head +X, face down (-Y), body left = -Z, body right = +Z.
import { build, keys } from './_home-armfix-r1.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const KY = 0.036; // grounded kneeling knee bone height on mat (dead-flush knee contact)
const KNEE_X = -0.80;
const FOOT_X = -1.21;
const HZ0 = 0.195; // top: hands directly under shoulders
const HZ1 = 0.585; // bottom: wide fly slide (~158-160 deg soft elbows constant, chest lowers to ~6-8 cm >= 5 cm)

// 2 reps / 6.0 s (3.0 s per rep): 0.25 top -> 1.25 slide out -> 0.35 bottom pause -> 0.95 squeeze back -> 0.20 top
const p = keys([
  [0.00, 0], [0.25, 0], [1.50, 1], [1.85, 1], [2.80, 0],
  [3.25, 0], [4.50, 1], [4.85, 1], [5.80, 0], [6.00, 0],
], DUR);

// Moving floor hands riding dead-flush on top of the 8 mm sliders (floor: 0.008)
const sliderHand = sgn => ({
  mode: 'floor',
  at: t => [0.0, +(sgn * (HZ0 + (HZ1 - HZ0) * p(t))).toFixed(4)],
  finger: t => [+(0.98 - 0.10 * p(t)).toFixed(4), +(sgn * (0.12 + 0.28 * p(t))).toFixed(4)],
  floor: 0.008,
  poleUp: [sgn * -0.18, 0.94, 0.28],
});

// Tucked toes resting cleanly behind knees on mat
const foot = z => ({
  mode: 'floor',
  at: [FOOT_X, z],
  heading: 90,
  pitch: 62,
  lift: 0.002,
  pole: [KNEE_X, KY, z],
});

// Laser-straight line from grounded knees (KNEE_X, KY) -> pelvis -> shoulders at BOTH top and bottom (pelvis.z = 0 for exact L/R symmetry)
const P = build(DUR, {
  pelvis: t => [+(-0.420 + 0.030 * p(t)).toFixed(4), +(0.315 - 0.140 * p(t)).toFixed(4), 0.0],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => +(28 - 14 * p(t)).toFixed(3)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: sliderHand(-1), right: sliderHand(1) },
  feet: { left: foot(-0.10), right: foot(0.10) },
  constraints: [
    // Pin both knees grounded flush on the mat at KNEE_X, KY
    { type: 'mid', limb: 'leftLeg', at: [KNEE_X, KY, -0.10], weight: 2.2 },
    { type: 'mid', limb: 'rightLeg', at: [KNEE_X, KY, 0.10], weight: 2.2 },
    // Keep elbows softly bent ~160 deg throughout the entire fly (not locked straight)
    { type: 'reach', limb: 'leftArm', angle: 160, weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: 160, weight: 4 },
    // Keep pelvis level along the straight knee-to-shoulder line (prevents top hip sag)
    { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: t => +(0.310 - 0.135 * p(t)).toFixed(4), weight: 0.6 },
    // Keep shoulders aligned over the slider track X = 0 while descending smoothly with the fly
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(0.00 + 0.02 * p(t)).toFixed(4), weight: 1.0 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: t => +(0.500 - 0.235 * p(t)).toFixed(4), weight: 1.0 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 }, iters: 45 },
}, { fly: p });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// Neutral-to-gently-lifted gaze ahead of the slider line so chin/head stay cleanly clear of the floor
const headPose = perFrame(DUR, t => [+(-8 - 6 * p(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-kneeling-slider-chest-fly',
  name: '跪姿滑盘夹胸',
  nameEn: 'Kneeling Slider Chest Fly',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headPose, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['chest', 'deltoids', 'abs'], side: 'both', pulseTrack: 'fly', pulseBase: 0.35 },
  camera: { dir: [0.55, 0.30, 1.0], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.90, drift: 0, at: 1.65, fitTimeline: true },
  frame: { mode: 'fit', width: 920, height: 780, cx: 512, cy: 530 },
  stillAt: 1.65,
  props: [
    // Kneeling mat under knees/shins/toes while sliders glide freely on smooth floor ahead of mat
    { type: 'mat', at: [-0.88, 0, 0], size: [1.10, 0.72, 0.006], yaw: 0 },
    // Two slider discs pinned to floor (fixY: 0, thickness 8 mm) following leftHand / rightHand centered under palms
    ...['left', 'right'].map(side => ({
      type: 'sliders',
      colour: '#8c929c',
      follow: [{ bone: side + 'Hand' }],
      fixY: 0,
      offset: [0.065, 0, 0],
      r: 0.095,
    })),
  ],
  keyFrames: [0.0, 0.90, 1.65, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: ['handL|sliders', 'handR|sliders'],
  },
};

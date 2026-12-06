// h-flexed-arm-hang-knee-raise 单杠屈臂悬垂抬膝（Flexed-Arm Hang Knee Raise） · antigravity/fitness-r14-anti
// Reuses origin/qua/fitness-r14 h-flexed-arm-hang supinated (underhand / 反手) bar grip & doorway pull-up bar setup
// (h-doorway-bar-negative-pull-up-r2 + fixed-bar-grip-r1 + _r3-doorway-head-clearance-r2).
// Supinated shoulder-width grip, chin held >= 3 cm above the bar top (1.876 m) throughout, elbows tucked tight & completely still;
// legs hang -> raise both knees until thighs are horizontal (hold 1.0 s, knees clear of chest) -> slowly lower back.
// 2 identical reps / 8.0 s (240 frames, f239 == f0). Zero body swing, pinned hands (0.0 mm drift).
import { build, keys, DEG, REST, TH, SH } from './_home-armfix-r1.mjs';
import doorway, { bar } from './h-doorway-bar-negative-pull-up-r2.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';
import { raiseDoorLintel } from './_r3-doorway-head-clearance-r2.mjs';

const DUR = 8.0;
const HOLD_Y = 1.457;      // keeps chin (head minY) cleanly ~43 mm (>= 30 mm) above bar top (1.876 m)
const DEPTH_HOLD = -0.224; // exact h-flexed-arm-hang supinated body Z (zero sway)
const UPPER_LEAN = 1.0;    // static +1 deg upper-back lean matching h-flexed-arm-hang hold
const HAND_W = 0.213;      // shoulder-width supinated (反手) grip
const PALM_SUP = [0, Math.sin(-8 * DEG), Math.cos(-8 * DEG)]; // supinated palms facing back toward face

const sides = [['left', 1], ['right', -1]];
const doorwayProps = doorway.props
  .filter(prop => prop.type !== 'chair')
  .map((prop, index) => index === 3 ? { ...prop, at: [0, 2.10, prop.at[2]] } :
    index === 1 || index === 2 ? { ...prop, size: [prop.size[0], 2.156, prop.size[2]] } : prop);

// Two 4.0 s reps: 0.30 s hang -> 1.05 s raise to horizontal thighs -> 1.00 s peak hold -> 1.35 s slow lower -> 0.30 s hang
const lift = keys([
  [0.00, 0], [0.30, 0], [1.35, 1], [2.35, 1], [3.70, 0],
  [4.30, 0], [5.35, 1], [6.35, 1], [7.70, 0], [8.00, 0],
], DUR);

// Fixed supinated (反手) bar grip
const grips = Object.fromEntries(sides.map(([side, sign]) => [
  side,
  { bar: [sign * HAND_W, bar.y, bar.z], axis: [sign, 0, 0], palm: PALM_SUP },
]));
const pin = side => {
  const g = grips[side];
  return gripPoseFixed(side, g.bar, g.axis, g.palm);
};

// Static tucked elbows in front of ribs (matching h-flexed-arm-hang PRON=false); elbowTwist cancels V5 ±113 deg forearm twist
const hand = (side, sign) => ({
  mode: 'free',
  frame: 'world',
  relax: 0,
  ...pin(side),
  pole: [sign * 0.25, 1.20, 0.04],
  elbowTwist: +(sign * -113).toFixed(1),
});

// Exact armfix thigh / shin lengths from _home-armfix-r1.mjs
const hipWorld = side => {
  const h = REST.hip(side);
  return [
    h[0] - REST.pelvis[0],
    HOLD_Y + (h[1] - REST.pelvis[1]),
    DEPTH_HOLD + (h[2] - REST.pelvis[2]),
  ];
};

const legAt = (side, sign, t) => {
  const q = lift(t);
  const H = hipWorld(side);
  // Hip flexion from 6 deg (hang) to 90 deg (thighs strictly horizontal); knee flexion from 16 deg to 90 deg (shins vertical)
  const hf = (6 + 84 * q) * DEG;
  const kb = (16 + 74 * q) * DEG;
  const sa = hf - kb;
  const kx = H[0] + sign * (0.015 + 0.015 * q);
  const ky = H[1] - TH * Math.cos(hf);
  const kz = H[2] + TH * Math.sin(hf);
  const ax = kx;
  const ay = ky - SH * Math.cos(sa);
  const az = kz + SH * Math.sin(sa);
  return {
    ankle: [+ax.toFixed(5), +ay.toFixed(5), +az.toFixed(5)],
    pole: [+kx.toFixed(5), +(ky + 0.08 * q).toFixed(5), +(kz + 0.40).toFixed(5)],
    pitch: +(18 + 14 * q).toFixed(2),
  };
};

const foot = (side, sign) => ({
  mode: 'free',
  frame: 'world',
  ankle: t => legAt(side, sign, t).ankle,
  rot: [[[1, 0, 0], t => legAt(side, sign, t).pitch]],
  pole: t => legAt(side, sign, t).pole,
});

const motion = build(DUR, {
  pelvis: [0, HOLD_Y, DEPTH_HOLD],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { waist: [[[1, 0, 0], UPPER_LEAN]] },
  hands: { left: hand('left', 1), right: hand('right', -1) },
  feet: { left: foot('left', 1), right: foot('right', -1) },
  constraints: [],
  solve: { vars: [] },
}, { lift });

const spec = {
  id: 'h-flexed-arm-hang-knee-raise',
  name: '单杠屈臂悬垂抬膝',
  nameEn: 'Flexed-Arm Hang Knee Raise',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false, hubGraspHands: ['left', 'right'] },
  timeline: { duration: DUR, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'hipFlexors', 'lats', 'biceps'], side: 'both', pulseTrack: 'lift', pulseBase: 0.30 },
  camera: {
    dir: [0.65, 0.14, 1.0],
    fit: ['head', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.32, k: 1.0, drift: 0, at: 1.833, fitTimeline: true,
  },
  frame: doorway.frame,
  stillAt: 1.833,
  keyFrames: [0.0, 0.80, 1.833, 7.9667],
  props: doorwayProps,
  qa: {
    pins: [
      { c: 'handL', when: 'always' },
      { c: 'handR', when: 'always' },
    ],
    allowContact: ['handL|bar', 'handR|bar'],
  },
};

const out = raiseDoorLintel(spec);
out.id = 'h-flexed-arm-hang-knee-raise';
delete out.revisionOf;
export default out;

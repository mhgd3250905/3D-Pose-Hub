// h-upward-dog 上犬式（Upward-Facing Dog） · antigravity/fitness-r14-anti
// Prone -> Press up into Upward-Facing Dog hold -> Lower back to prone (6.0 s, 180 frames, f179==f0).
// Coordinate frame: head -> -X, front -> -Y, body left -> +Z.
// Review-fix final:
// - Low pelvis (~8-10 cm off mat, hipPitch = -4 deg) flowing smoothly into progressive lumbar
//   (chest.body = -17 deg) + thoracic (chest.waist = -45 deg) extension (total 66 deg J-curve,
//   rendered via v5.segmentedSpine: true with zero L-corner waistband hinge).
// - Depressed and retracted shoulders (shoulders.shift + v5.scapulaShift: true) pulling shoulder blades
//   down and back away from ears so the chest opens proudly forward through vertical straight arms (>= 172 deg)
//   with zero arm-reach warnings across all 180 frames.
// - Head follows the lifted chest with gaze forward and slightly upward (+8 deg above horizontal via v5r2.head).
// - Straight legs (knee >= 172 deg) with thighs & knees clearly off mat and plantarflexed insteps flush on mat
//   (toes pointing straight backward +X, soles facing upward +Y).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, ez, lerp, sg, add, sub, rotV } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_X = 0.92;
const ANK_Y = 0.033;
const ANK_Z = 0.105;
const LEG_TARGET = 0.8252; // ~174.5 deg straight leg (>= 172 deg, zero leg-length clamp)
const WRIST_Z = 0.175;
const ARM_TOP = 0.4838; // ~173.5 deg straight arm at peak hold (>= 172 deg, zero reach warning)

// 0.35 s prone start -> 1.35 s press up -> 2.60 s Upward Dog hold -> 1.35 s lower down -> 0.35 s prone settled
function pressAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

// Mirror engine.js body(): basisQ([-1,0,0],[0,-1,0]) maps +X->+Z, +Y->-X, +Z->-Y
const baseRot = v => [-v[1], -v[2], v[0]];

function dogState(u) {
  const hipY = lerp(0.136, 0.210, u);
  const hipPitch = lerp(-1, -3, u);
  const bodyPitch = lerp(0, -16, u);
  const waistPitch = lerp(-10, -47, u);
  const shiftY = lerp(0, -0.010, u);
  const shiftZ = lerp(0, -0.026, u);

  const qP = v => rotV(baseRot(v), [0, 0, 1], hipPitch);
  const qB = v => rotV(qP(v), [0, 0, 1], bodyPitch);
  const qU = v => rotV(qB(v), [0, 0, 1], waistPitch);

  const h0 = qP(sub(REST.hip('left'), REST.pelvis));
  const dz = ANK_Z - h0[2];
  const dy = hipY - ANK_Y;
  const hipX = ANK_X - Math.sqrt(LEG_TARGET * LEG_TARGET - dy * dy - dz * dz);
  const pel = [+(hipX - h0[0]).toFixed(5), +(hipY - h0[1]).toFixed(5), 0];

  const W = add(pel, qB(sub(REST.waist, REST.pelvis)));
  const Sraw = add(W, qU(sub(REST.shoulder('left'), REST.waist)));
  const S = add(Sraw, qU([0, shiftY, shiftZ]));
  return {
    pel,
    S,
    hipPitch: +hipPitch.toFixed(3),
    bodyPitch: +bodyPitch.toFixed(3),
    waistPitch: +waistPitch.toFixed(3),
    shift: [0, +shiftY.toFixed(5), +shiftZ.toFixed(5)],
  };
}

// Stack fixed palms directly under shoulders so both raw and shifted arm reaches stay <= ARM_TOP (0 warnings, ~173.5 deg)
const PEAK = dogState(1);
const DY1 = PEAK.S[1] - 0.033;
const DZ1 = PEAK.S[2] - WRIST_Z;
const DX1 = Math.sqrt(Math.max(0, ARM_TOP * ARM_TOP - DY1 * DY1 - DZ1 * DZ1));
const WRIST_X = +(PEAK.S[0] - DX1).toFixed(4);

const dogHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WRIST_X, sy * WRIST_Z],
    finger: [-1, 0],
    // Elbows tucked cleanly beside ribs inside the mat edges during prone/press with high elbowPinch
    pole: [+(WRIST_X + 0.30).toFixed(4), 0.12, sy * 0.30],
  };
};

// Straight legs with true plantarflexed insteps flush on mat:
// rot([0,1,0], +90) maps toes +Z -> +X (backward behind body); rot([1,0,0], 180) maps instep +Y -> -Y (down on mat, sole +Y up)
const dogFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    ankle: [ANK_X, ANK_Y, sy * ANK_Z],
    rot: [[[0, 1, 0], 90], [[1, 0, 0], 180], [[0, 0, 1], -6]],
    pole: [0.55, 0.55, sy * ANK_Z],
  };
};

const P = build(DUR, {
  pelvis: t => dogState(pressAt(t)).pel,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => dogState(pressAt(t)).hipPitch]] },
  chest: {
    body: [[[0, 0, 1], t => dogState(pressAt(t)).bodyPitch]],
    waist: [[[0, 0, 1], t => dogState(pressAt(t)).waistPitch]],
  },
  shoulders: { shift: t => dogState(pressAt(t)).shift },
  hands: { left: dogHand('left'), right: dogHand('right') },
  feet: { left: dogFoot('left'), right: dogFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: pressAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
// At peak hold chest pitch = 66 deg (chest front -24 deg); -32 deg head lift gives +8 deg forward-slightly-up gaze
const headLift = perFrame(DUR, t => [+lerp(-10, -32, pressAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-upward-dog',
  name: '上犬式',
  nameEn: 'Upward-Facing Dog',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headLift, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['chest', 'abs', 'erectors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.32, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.32, 0, 0], size: [2.10, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};

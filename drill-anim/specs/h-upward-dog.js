// h-upward-dog 上犬式（Upward-Facing Dog） · antigravity/fitness-r14-anti
// Prone -> Press up into Upward-Facing Dog hold -> Lower back to prone (6.0 s, 180 frames, f179==f0).
// Coordinate frame: head -> -X, front -> -Y, body left -> +Z.
// At peak hold (u=1): straight vertical arms under shoulders (elbow >= 172 deg), straight legs (knee >= 172 deg),
// hips/thighs/knees lifted cleanly off the mat, ONLY palms & flat plantarflexed insteps touching the mat,
// chest pressed proudly forward and shoulders down away from ears.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const ANK_X = 0.96;
const ANK_Y = 0.032;
const ANK_Z = 0.105;
const LEG_TARGET = 0.8252; // ~174.5 deg straight leg (>= 172 deg, zero leg-length clamp)
const WRIST_Z = 0.175;
const ARM_TOP = 0.4841; // ~173.7 deg straight arm at peak hold (>= 172 deg, zero reach warning)

// 0.35 s prone start -> 1.35 s press up -> 2.60 s Upward Dog hold -> 1.35 s lower down -> 0.35 s prone settled
function pressAt(t) {
  if (t < 0.35) return 0;
  if (t < 1.70) return ez((t - 0.35) / 1.35);
  if (t < 4.30) return 1;
  if (t < 5.65) return 1 - ez((t - 4.30) / 1.35);
  return 0;
}

function dogState(u) {
  const hipY = lerp(0.145, 0.260, u);
  const hipPitch = lerp(-2, -15, u);
  const waistPitch = lerp(-20, -31, u);
  const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], hipPitch]] };
  const waist = [[[0, 0, 1], waistPitch]];
  const b0 = bodyX([0, 0, 0], hips, waist);
  const h0 = b0.hip('left');
  const dz = ANK_Z - h0[2];
  const dy = hipY - ANK_Y;
  const hipX = ANK_X - Math.sqrt(LEG_TARGET * LEG_TARGET - dy * dy - dz * dz);
  const pel = [+(hipX - h0[0]).toFixed(5), +(hipY - h0[1]).toFixed(5), 0];
  const X = bodyX(pel, hips, waist);
  return { pel, S: X.shoulder('left'), hipPitch: +hipPitch.toFixed(3), waistPitch: +waistPitch.toFixed(3) };
}

// Compute exact fixed WRIST_X under S1 so arms hit ~173.7 deg at peak hold with zero hand slide
const PEAK = dogState(1);
const DY1 = PEAK.S[1] - 0.031;
const DZ1 = PEAK.S[2] - WRIST_Z;
const DX1 = Math.sqrt(Math.max(0, ARM_TOP * ARM_TOP - DY1 * DY1 - DZ1 * DZ1));
const WRIST_X = +(PEAK.S[0] + DX1).toFixed(4);

const dogHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WRIST_X, sy * WRIST_Z],
    finger: [-1, 0],
    // Elbows angled gently outward-back during press so elbowPinch >= 0.86 across full transition
    pole: [+(WRIST_X + 0.24).toFixed(4), 0.04, sy * 0.46],
  };
};

// Straight legs with plantarflexed insteps resting flat on mat (toes -> +X, soles -> +Y, knees bend softly upward +Y)
const dogFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free',
    frame: 'world',
    ankle: [ANK_X, ANK_Y, sy * ANK_Z],
    rot: [[[0, 1, 0], -90], [[1, 0, 0], 188]],
    pole: [0.55, 0.55, sy * ANK_Z],
  };
};

const P = build(DUR, {
  pelvis: t => dogState(pressAt(t)).pel,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => dogState(pressAt(t)).hipPitch]] },
  chest: { waist: [[[0, 0, 1], t => dogState(pressAt(t)).waistPitch]] },
  hands: { left: dogHand('left'), right: dogHand('right') },
  feet: { left: dogFoot('left'), right: dogFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { lift: pressAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headLift = perFrame(DUR, t => [+lerp(-6, -22, pressAt(t)).toFixed(2), 0, 0]);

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
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headLift, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['chest', 'abs', 'erectors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.32, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 3.0,
  props: [{ type: 'mat', at: [0.22, 0, 0], size: [2.05, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 1.7, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: [],
  },
};

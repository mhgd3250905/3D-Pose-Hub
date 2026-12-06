// h-side-lying-triceps-press 侧卧单臂三头撑起 (Side-Lying Single-Arm Triceps Press, bodyweight on mat) · fitness-r14-anti batch 30.
// Lie on the left side on a mat with knees softly bent (~132 deg) and stacked for pelvic stability.
// The bottom (left) arm wraps low around the front of the waist/lower ribs, completely caudal to
// the pushing arm. The top (right) palm plants flat on the mat in front of the chest (fingers forward).
// Press through the top palm to straighten the right elbow (~89 deg -> ~168 deg) and lift the upper
// torso sideways to a ~40 deg incline off the mat, pause briefly at the top, then lower back down
// with control. Tempo: 0.4s bottom, 1.4s press, 0.6s hold, 1.4s lower, 0.2s reset (4.0 s/rep,
// 2 reps = 8.0 s loop; unilateral, right arm working).
// Frame: head +X, up +Y, body front +Z, lying on left side (body left = -Y, body right = +Y).
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r3.mjs';
import { MAT } from '../lib/neck-relief-floor-r1.mjs';
import { TH, SH, nrm, ez, bodyX, reach } from './_fb3h-body.mjs';

const DUR = 8, REP = 4;
export const pressOf = t => {
  const x = ((t % REP) + REP) % REP;
  if (x < 0.4) return 0;
  if (x < 1.8) return ez((x - 0.4) / 1.4);
  if (x < 2.4) return 1;
  if (x < 3.8) return 1 - ez((x - 2.4) / 1.4);
  return 0;
};

export const CAL = {
  PY: 0.182,
  PY_LIFT: 0.008,
  TILT0: 7.5,
  HIP_LIFT: 7.0,
  LIFT: 33.0,
  ROLL0: 50.0,
  ROLL1: 34.0,
  HAND_R: [0.30, 0.029, 0.25],
  FING_R: [0.18, 0.0, 0.984],
  WL_CHEST: [-0.14, 1.10, 0.21],
  PL_CHEST: [0.08, 1.18, 0.28],
  KNEE_DEG: 132,
  ANK0: 0.083,
  ANK_STACK: 0.097,
  ANK_Z: 0.080,
};

const pelvisOf = u => [0, CAL.PY + CAL.PY_LIFT * u, 0];
const hipsOf = u => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], +(CAL.TILT0 + CAL.HIP_LIFT * u).toFixed(4)]] });
const waistOf = u => [
  [[0, 0, 1], +((CAL.LIFT - CAL.HIP_LIFT) * u).toFixed(4)],
  [[1, 0, 0], +(CAL.ROLL0 * (1 - u) + CAL.ROLL1 * u).toFixed(4)],
];
const st = t => { const u = pressOf(t); return { u, X: bodyX(pelvisOf(u), hipsOf(u), waistOf(u)) }; };

// Legs: knees softly bent (~132 deg) and stacked cleanly on the mat; ankles pinned throughout the cycle
const X0 = bodyX(pelvisOf(0), hipsOf(0), []);
const L_LEG = reach(TH, SH, CAL.KNEE_DEG);
const ANKLE = Object.fromEntries(['left', 'right'].map(s => {
  const H = X0.hip(s);
  const y = s === 'left' ? CAL.ANK0 : CAL.ANK0 + CAL.ANK_STACK;
  const dz = CAL.ANK_Z - H[2], dy = y - H[1];
  const dx = -Math.sqrt(Math.max(1e-4, L_LEG * L_LEG - dy * dy - dz * dz));
  return [s, [H[0] + dx, y, CAL.ANK_Z]];
}));
const KNEE_POLE = Object.fromEntries(['left', 'right'].map(s => {
  const H = X0.hip(s), A = ANKLE[s];
  return [s, [(H[0] + A[0]) * 0.5, A[1], CAL.ANK_Z + 0.65]];
}));
const FOOT_ROT = [[[1, 0, 0], 14], [[0, 0, 1], CAL.TILT0 - 90]];

// Top (right) arm planted flat on mat: elbow points UP and FORWARD-UP (+Y, +Z) cleanly clear of torso
const rightPole = t => {
  const { X } = st(t), SR = X.shoulder('right');
  return [SR[0] + 0.05, SR[1] + 0.45, SR[2] + 0.45];
};

// Bottom (left) arm hugging low around front-right waist/ribs, palm resting snugly against torso
const FING_L = nrm([-0.82, -0.22, -0.53]);
const NORM_L = nrm([0.52, -0.05, -0.85]);

const P = build(DUR, {
  pelvis: t => r4(pelvisOf(pressOf(t))),
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => +(CAL.TILT0 + CAL.HIP_LIFT * pressOf(t)).toFixed(4)]] },
  chest: {
    waist: [
      [[0, 0, 1], t => +((CAL.LIFT - CAL.HIP_LIFT) * pressOf(t)).toFixed(4)],
      [[1, 0, 0], t => +(CAL.ROLL0 * (1 - pressOf(t)) + CAL.ROLL1 * pressOf(t)).toFixed(4)],
    ],
  },
  hands: {
    left: {
      mode: 'free', frame: 'chest', relax: 0,
      wrist: r4(CAL.WL_CHEST),
      finger: r4(FING_L),
      normal: r4(NORM_L),
      poleUp: r4(CAL.PL_CHEST),
    },
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: r4(CAL.HAND_R),
      finger: r4(nrm(CAL.FING_R)),
      normal: [0, -1, 0],
      pole: t => r4(rightPole(t)),
    },
  },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, {
    mode: 'free', frame: 'world',
    ankle: r4(ANKLE[s]),
    rot: FOOT_ROT,
    pole: r4(KNEE_POLE[s]),
  }])),
  constraints: [],
  solve: { vars: [], reg: {} },
}, { press: pressOf });

export default {
  id: 'h-side-lying-triceps-press',
  name: '侧卧单臂三头撑起',
  nameEn: 'Side-Lying Single-Arm Triceps Press',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: {
    fps: 30,
    head: perFrame(DUR, t => [0, +(-4 * pressOf(t)).toFixed(2), 0]),
    hands: {
      left: perFrame(DUR, () => mix({ relax: 0.55 })),
      right: perFrame(DUR, () => mix({ flat: 1 })),
    },
  },
  highlight: { groups: ['triceps'], side: 'right', pulseTrack: 'press', pulseBase: 0.3 },
  camera: {
    dir: [0.12, 0.36, 1.0],
    fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'pelvis', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle', 'leftToe', 'rightToe'],
    pad: 0.14,
    k: 0.94,
    drift: 0,
    at: 2.1,
    fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2.1,
  shadow: { joints: ['pelvis', 'waist', 'shoulderCenter', 'head', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ ...MAT, at: [-0.08, 0, 0.18] }],
  keyFrames: [0.1, 1.1, 2.1, 3.1],
  qa: {
    pins: [
      { c: 'handR', when: 'always' },
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
    ],
    straight: [],
    allowContact: [
      'thighL|thighR', 'shinL|shinR', 'footL|footR',
      'upperArmL|torso', 'forearmL|torso', 'handL|torso',
    ],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};

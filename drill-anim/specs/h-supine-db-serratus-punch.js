// h-supine-db-serratus-punch 仰卧哑铃单臂肩胛上推（Supine Dumbbell Single-Arm Serratus Punch） · antigravity/fitness-r14-anti
// Reuses h-db-floor-press supine hook-lying base (-X head, +Y ceiling, -Z body left, +Z body right).
// Right hand holds a single dumbbell straight above the right shoulder (neutral hammer grip, elbow locked >= 172 deg throughout);
// left arm rests relaxed beside the body with palm flat on the mat.
// Pure scapular protraction: right scapula + locked straight arm + dumbbell rise 38 mm (3.8 cm) vertically off the mat,
// hold 1.0 s at peak, then slowly return flush onto the mat. 2 identical reps / 8.0 s (240 frames, f239 == f0).
import { REST, UA, FA, r4 } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross } from './_fb4a-body.mjs';

const DUR = 8.0;
const D2R = Math.PI / 180;
const PITCH_DEG = 0; // flat neutral supine spine on mat (hips 0 deg + waist 0 deg)
const ELB = 175.0;   // working right elbow locked >= 172 deg throughout
const LIFT_M = 0.038; // 38 mm (3.8 cm) pure scapular protraction straight up along world +Y

// Two 4.0 s reps: 0.25 s flat -> 1.05 s protract up -> 1.00 s peak hold -> 1.40 s slow lower -> 0.30 s flat
const punchKeys = [
  [0.00, 0], [0.25, 0], [1.30, 1], [2.30, 1], [3.70, 0],
  [4.25, 0], [5.30, 1], [6.30, 1], [7.70, 0], [8.00, 0],
];

// V5 native right-hand grip frame (identical to h-db-side-bend / h-db-farmer-walk)
const PF_RIGHT = [
  [-0.98253144, 0.05483374, 0.17783482],
  [-0.06068526, -0.99777448, -0.02762938],
];
const GRIP = { cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006, dumbbell: false };

// World vertical [0, 1, 0] expressed in chest rest frame (compensates -5 deg supine chest pitch)
const upChest = [0, Math.sin(PITCH_DEG * D2R), Math.cos(PITCH_DEG * D2R)];
const SHIFT = r4(mul(upChest, LIFT_M));

// Right arm: straight vertical above right shoulder, neutral hammer grip (palm facing midline +X_chest, thumb toward head +Y_chest)
const S0 = REST.shoulder('right');
const a = nrm(upChest);
const flexRad = (180 - ELB) * D2R;
// Tiny 5 deg natural micro-flexion toward midline (+X_chest); elbow pole points laterally outward (-X_chest)
const F = nrm(add(a, [Math.sin(flexRad), 0, 0]));
const n0 = [1, 0, 0];
const n = nrm(sub(n0, mul(F, dot(n0, F))));
const xL = mul(F, -1);
const yL = mul(n, -1);
const zL = cross(xL, yL);
const R = v => add(add(mul(xL, v[0]), mul(yL, v[1])), mul(zL, v[2]));
const fingerR = r4(R(PF_RIGHT[0]));
const normalR = r4(R(PF_RIGHT[1]));

const E0 = add(S0, mul(a, UA));
const W0 = r4(add(E0, mul(F, FA)));
const POLE0 = r4(add(E0, mul(nrm([-1, -0.15, 0]), 0.35)));
const W1 = r4(add(W0, SHIFT));
const POLE1 = r4(add(POLE0, SHIFT));

export default {
  id: 'h-supine-db-serratus-punch',
  name: '仰卧哑铃单臂肩胛上推',
  nameEn: 'Supine Dumbbell Single-Arm Serratus Punch',
  sourceBatch: 'fitness-r14-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  solveShoulders: true,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: {
    scapulaShift: true,
    headFlexDeg: -11,
    grip: { side: 'right', ...GRIP },
  },
  timeline: {
    duration: DUR,
    tracks: { punch: punchKeys },
  },
  pose: {
    base: {
      pelvis: [0.0, 0.112, 0],
      hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], 0]] },
      chest: { waist: [[[0, 0, 1], 0]] },
      shoulders: {
        right: [0, 0, 0],
        left: [0, 0, 0],
      },
      hands: {
        right: {
          mode: 'free',
          frame: 'chest',
          relax: 0,
          wrist: W0,
          finger: fingerR,
          normal: normalR,
          poleUp: POLE0,
        },
        left: {
          mode: 'floor',
          at: [0.06, -0.25],
          finger: [0.99, -0.13],
          poleUp: [0.52, 1.22, -0.20],
        },
      },
      feet: {
        left: { mode: 'floor', at: [0.54, -0.115], heading: 90, pitch: 0, poleLow: [0.09, 0.65, 0.8] },
        right: { mode: 'floor', at: [0.54, 0.115], heading: 90, pitch: 0, poleLow: [-0.09, 0.65, 0.8] },
      },
      constraints: [],
      solve: { vars: [], reg: {} },
    },
    deltas: {
      punch: {
        shoulders: {
          right: SHIFT,
        },
        hands: {
          right: {
            wrist: W1,
            poleUp: POLE1,
          },
        },
      },
    },
  },
  highlight: { groups: ['serratus'], side: 'right', pulseTrack: 'punch', pulseBase: 0.30 },
  camera: {
    dir: [0.42, 0.34, 1.0],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'rightShoulder'],
    pad: 0.15, k: 0.90, drift: 0, at: 1.80, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 800, cx: 512, cy: 540 },
  stillAt: 1.80,
  props: [
    { type: 'mat', at: [0.05, 0, 0], size: [1.85, 0.86, 0.006] },
    { type: 'dumbbell', length: 0.30, plate: 0.040, attach: 'rightHand', offset: [GRIP.cx, GRIP.cy, -0.006], rot: [[[0, 1, 0], -90]] },
  ],
  keyFrames: [0.0, 0.90, 1.80, 7.9667],
  qa: {
    pins: [
      { c: 'footL', when: 'always' },
      { c: 'footR', when: 'always' },
      { c: 'handL', when: 'always' },
    ],
    straight: [
      { j: 'elbow.right', min: 172, when: 'always' },
    ],
    allowContact: [],
  },
};

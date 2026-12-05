// h-frog-rock 青蛙式前后摇 · anti/fix-r1 (revision of fitness-b8-anti)
// Prone forearm frog stretch: head -> -X, front -> -Y, body left -> +Z.
// Knees wide at ±0.35 m, shins parallel backward (+X), feet symmetrically everted (toes pointing outward ±Z,
// inner edges flat on mat), forearms planted ahead on mat with elbows ~78..99.5 deg (V5 pinch >= 0.82).
// Hips glide backward ~9.5 cm toward ankles -> hold -> glide forward to start (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { UA, FA, SH, ez, lerp, sg, bodyX, bisect, midJoint } from './_fb4a-body.mjs';

const DUR = 6.0;
const HIP_Y0 = 0.273, HIP_Y1 = 0.275;
const KNEE_X = 0.14, KNEE_Y = 0.056, KNEE_Z = 0.35;
const ANK_Y = 0.079;
const ANK_X = +(KNEE_X + Math.sqrt(SH * SH - (ANK_Y - KNEE_Y) ** 2)).toFixed(4);

const WRIST_X = -0.600;
const WRIST_Z = 0.160;
const ELB_Y_TARGET = 0.0535;
const POLE_L = [-0.36, -0.40, 0.185];
const W_L = [WRIST_X, 0.031, WRIST_Z];

function rockAt(t) {
  if (t < 0.30) return 0;
  if (t < 2.05) return ez((t - 0.30) / 1.75);
  if (t < 3.45) return 1;
  if (t < 5.70) return 1 - ez((t - 3.45) / 2.25);
  return 0;
}

const hipsZero = { up: [-1, 0, 0], front: [0, -1, 0], rot: [] };
const b0 = bodyX([0, 0, 0], hipsZero, []);
const hipDy = b0.hip('left')[1], hipDx = b0.hip('left')[0];

// Solve slight flat-back pitch so forearms stay dead flat on mat (+1..+2 mm) throughout the rock
function frogState(t) {
  const u = rockAt(t);
  const targetHipX = lerp(KNEE_X - 0.140, KNEE_X - 0.045, u);
  const targetHipY = lerp(HIP_Y0, HIP_Y1, u);
  const pel = [+(targetHipX - hipDx).toFixed(5), +(targetHipY - hipDy).toFixed(5), 0];
  const pitch = bisect(
    deg => {
      const h = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], deg]] };
      const S = bodyX(pel, h, [[[0, 0, 1], 0]]).shoulder('left');
      return midJoint(S, W_L, UA, FA, POLE_L)[1] - ELB_Y_TARGET;
    },
    -15,
    15,
  );
  return { pel, pitch: +pitch.toFixed(3) };
}

const frogHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WRIST_X, sy * WRIST_Z],
    finger: [-1, -sy * 0.05],
    pole: [-0.36, -0.40, sy * 0.185],
  };
};

// Exact L/R mirror symmetric Frog Pose turnout:
// shin (+Y rest) -> -X (forward toward knee), toes (+Z rest) -> ±Z (outward!), sole (-Y rest) -> +X (back),
// medial inner edge -> -Y (flat on mat).
const frogFoot = s => {
  const sy = sg(s);
  const rot = s === 'left'
    ? [[[0, 0, 1], 90], [[1, 0, 0], 6]]
    : [[[0, 1, 0], 180], [[0, 0, 1], 90], [[1, 0, 0], -6]];
  return {
    mode: 'free',
    frame: 'world',
    ankle: [ANK_X, ANK_Y, sy * KNEE_Z],
    rot,
    pole: [KNEE_X, -0.096, sy * 0.65],
  };
};

const P = build(DUR, {
  pelvis: t => frogState(t).pel,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => frogState(t).pitch]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: frogHand('left'), right: frogHand('right') },
  feet: { left: frogFoot('left'), right: frogFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { rock: rockAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-frog-rock',
  name: '青蛙式前后摇',
  nameEn: 'Frog Pose Rock-Back',
  sourceBatch: 'fitness-b8-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: -14 },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['adductors', 'glutes'], side: 'both', pulseTrack: 'rock', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.42, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.2,
  props: [{ type: 'mat', at: [-0.04, 0, 0], size: [1.75, 1.15, 0.006], yaw: 0 }],
  keyFrames: [0.0, 2.2, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};

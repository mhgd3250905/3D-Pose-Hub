// h-frog-rock 青蛙式前后摇 · antigravity/fitness-b8-anti
// Prone forearm frog stretch: head -> -X, front -> -Y, body left -> +Z. Knees wide at ±0.32 m, shins parallel backward (+X), inner feet flat on mat,
// forearms planted forward on mat. Hips glide level backward 11 cm toward ankles -> hold -> glide forward to start (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const HIP_Y0 = 0.256, HIP_Y1 = 0.267;
const KNEE_X = 0.14, KNEE_Y = 0.056, KNEE_Z = 0.34;
const ANK_X = +(KNEE_X + Math.sqrt(SH * SH - (0.060 - KNEE_Y) ** 2)).toFixed(4);

function rockAt(t) {
  let u = 0;
  if (t < 0.25) u = 0;
  else if (t < 2.00) u = ez((t - 0.25) / 1.75);
  else if (t < 3.45) u = 1;
  else if (t < 5.75) u = 1 - ez((t - 3.45) / 2.30);
  return u;
}

const hipsFixed = { up: [-1, 0, 0], front: [0, -1, 0], rot: [] };
const b0 = bodyX([0, 0, 0], hipsFixed, []);
const hipDy = b0.hip('left')[1], hipDx = b0.hip('left')[0];

function pelAt(t) {
  const u = rockAt(t);
  const targetHipX = lerp(KNEE_X - 0.145, KNEE_X - 0.060, u);
  const targetHipY = lerp(HIP_Y0, HIP_Y1, u);
  return [+(targetHipX - hipDx).toFixed(5), +(targetHipY - hipDy).toFixed(5), 0];
}

const frogHand = s => ({
  mode: 'floor',
  at: [-0.535, sg(s) * 0.16],
  finger: [-1, 0],
  pole: [-0.30, 0.062, sg(s) * 0.18],
});

const frogFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free', frame: 'world',
    ankle: [ANK_X, 0.060, sy * KNEE_Z],
    // Symmetric -82 deg X tilt turns toes up/forward equally on both legs before ±90 deg Y turnout
    rot: [[[1, 0, 0], -82], [[0, 1, 0], sy * 90]],
    pole: [KNEE_X, -0.085, sy * 0.65],
  };
};

const P = build(DUR, {
  pelvis: pelAt,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => +(-4.2 * rockAt(t)).toFixed(2)]] },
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
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['adductors', 'glutes'], side: 'both', pulseTrack: 'rock', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.42, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.2,
  props: [{ type: 'mat', at: [0.05, 0, 0], size: [1.55, 0.96, 0.006], yaw: 0 }],
  keyFrames: [0.0, 2.2, 3.0, 5.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};

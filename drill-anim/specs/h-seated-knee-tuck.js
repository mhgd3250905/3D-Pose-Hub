// h-seated-knee-tuck 后撑坐姿收腿 · antigravity/fitness-b5-anti
// Seated on mat, torso leaned back ~30 deg, both hands planted flat on mat behind hips.
// Legs hover above mat: straight-leg extension (knee ~175 deg) <-> pull knees into chest tuck (knee ~60 deg, chest curls slightly forward).
// Zero mat penetration, planted palms stationary (0 mm drift), 2 reps / 8 s (2-1-1 per rep).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, sg, add, mul, nrm, ez, reach, bodyX } from './_fb4a-body.mjs';

const DUR = 8.0;
const EXT_LEG = reach(TH, SH, 175);
// u: 0 = extended hover (knee ~175°), 1 = tucked knee-to-chest
const rep = t => {
  const lt = t % 4.0;
  if (lt < 0.4 || lt > 3.6) return 0;
  if (lt < 1.6) return ez((lt - 0.4) / 1.2);
  if (lt < 2.4) return 1;
  return 1 - ez((lt - 2.4) / 1.2);
};

// Keep glutes/torso cleanly above mat top (0.006 m) throughout recline & upright tuck
const pelAt = t => {
  const u = rep(t);
  return [0, +(0.162 + 0.036 * u).toFixed(5), +(0.04 + 0.02 * u).toFixed(5)];
};
// Negative X rotation reclines pelvis & torso backward toward -Z hands
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -36 + 14 * rep(t)]] });
const waistAt = t => [[[1, 0, 0], 4 + 14 * rep(t)]];

// Palms planted flat BEHIND pelvis (z = -0.12) on mat top (comfortable elbow bend 145..170°, zero reach clamp & 0 mm drift)
const HAND_X = 0.22, HAND_Z = -0.12;
const supportHand = s => ({
  mode: 'floor',
  at: [sg(s) * HAND_X, HAND_Z],
  finger: [sg(s) * 0.72, 0.69],
  poleUp: [sg(s) * 0.26, 0.45, -1.0],
});

// Feet hover cleanly off mat: exact EXT_LEG along straight line at u=0 (knee 175°), tuck keeps clear of chest (> +10 mm)
const footAnkle = (s, t) => {
  const u = rep(t);
  const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
  const H = X.hip(s);
  const extA = add(H, mul(nrm([sg(s) * 0.02, 0.14, 1.0]), EXT_LEG));
  const tuckA = [H[0] + sg(s) * 0.025, 0.23, H[2] + 0.40];
  return [
    +(extA[0] + (tuckA[0] - extA[0]) * u).toFixed(5),
    +(extA[1] + (tuckA[1] - extA[1]) * u).toFixed(5),
    +(extA[2] + (tuckA[2] - extA[2]) * u).toFixed(5),
  ];
};

const P = build(DUR, {
  pelvis: pelAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => -36 + 14 * rep(t)]] },
  chest: { waist: [[[1, 0, 0], t => 4 + 14 * rep(t)]] },
  hands: { left: supportHand('left'), right: supportHand('right') },
  feet: {
    left: {
      mode: 'free', frame: 'world',
      ankle: t => footAnkle('left', t),
      rot: [[[1, 0, 0], t => -55 + 30 * rep(t)]],
      pole: t => [0.12, +(0.45 + 0.35 * rep(t)).toFixed(4), +(0.52 - 0.12 * rep(t)).toFixed(4)],
    },
    right: {
      mode: 'free', frame: 'world',
      ankle: t => footAnkle('right', t),
      rot: [[[1, 0, 0], t => -55 + 30 * rep(t)]],
      pole: t => [-0.12, +(0.45 + 0.35 * rep(t)).toFixed(4), +(0.52 - 0.12 * rep(t)).toFixed(4)],
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { tuck: rep });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-seated-knee-tuck',
  name: '后撑坐姿收腿',
  nameEn: 'Seated Hands-Back Knee Tuck',
  sourceBatch: 'fitness-b5-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'tuck', pulseBase: 0.3 },
  camera: { dir: [1, 0.25, 0.35], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 1.0, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 740, cx: 512, cy: 520 },
  stillAt: 2.0,
  props: [{ type: 'mat', at: [0, 0, 0.25], size: [1.83, 0.61, 0.006], yaw: 90 }],
  keyFrames: [0.2, 1.0, 2.0, 3.0],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170, when: 'params.tuck<0.01' }, { j: 'knee.right', min: 170, when: 'params.tuck<0.01' }],
    allowContact: [],
  },
};

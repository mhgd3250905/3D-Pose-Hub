// h-sumo-shoulder-twist 马步压肩扭转 · antigravity/fitness-b9-anti
// Wide sumo stance facing +Z (+X body left, -X body right). Holding the squat steady, both hands brace the inner/upper thighs
// while pressing one shoulder forward & twisting torso (6.5 s / 195 frames, 0.50 s neutral hold straddling loop).
import { build } from '../lib/home-anim.mjs';
import { ez, bodyX, add, sub, mul, nrm, cross } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.5;
const FX = 0.33, TOE = 26;
const DEG = Math.PI / 180;

// Signed twist u in [-1, +1]: 0.50 s flat neutral at head & tail -> 1.00 s (30 frames) exact neutral across loop boundary
function twistU(t) {
  if (t < 0.50) return 0;
  if (t < 1.50) return ez((t - 0.50) / 1.00);
  if (t < 2.20) return 1;
  if (t < 3.10) return 1 - ez((t - 2.20) / 0.90);
  if (t < 3.40) return 0;
  if (t < 4.40) return -ez((t - 3.40) / 1.00);
  if (t < 5.10) return -1;
  if (t < 6.00) return -(1 - ez((t - 5.10) / 0.90));
  return 0;
}

const HIPS = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 25]] };
const chestAt = t => bodyX([0, 0.625, -0.01], HIPS, [
  [[0, 1, 0], +(-32 * twistU(t)).toFixed(3)],
  [[1, 0, 0], +(8 + 7 * Math.abs(twistU(t))).toFixed(3)],
]);

const kneeW = s => {
  const sg = s === 'left' ? 1 : -1;
  const h = (TOE + 26) * DEG;
  return [+(sg * (FX + 1.8 * Math.sin(h))).toFixed(4), 0.52, +(1.8 * Math.cos(h)).toFixed(4)];
};

const wristW = (s, t) => {
  const sg = s === 'left' ? 1 : -1;
  const u = twistU(t);
  const pressing = sg > 0 ? Math.max(0, u) : Math.max(0, -u);
  const pulling = sg > 0 ? Math.max(0, -u) : Math.max(0, u);
  const x = sg * (0.285 - 0.010 * pressing - 0.010 * pulling);
  const y = 0.515 - 0.015 * pressing + 0.008 * pulling;
  const z = 0.205 + 0.025 * pressing - 0.015 * pulling;
  return [x, y, z];
};

const hand = s => {
  const sg = s === 'left' ? 1 : -1;
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => wristW(s, t).map(v => +v.toFixed(4)),
    // Natural straighter braced arms (~150 deg) with back-outward pole to keep elbowPit & elbowTwist near 0
    finger: t => {
      const S = chestAt(t).shoulder(s), W = wristW(s, t);
      const d = nrm(sub(W, S));
      const f = nrm(add(mul(d, 0.85), [-sg * 0.12, -0.35, 0.28]));
      return f.map(v => +v.toFixed(4));
    },
    normal: t => nrm([-sg * 0.85, -0.35, 0.35]).map(v => +v.toFixed(4)),
    pole: t => {
      const S = chestAt(t).shoulder(s), W = wristW(s, t);
      const mid = mul(add(S, W), 0.5);
      return add(mid, [sg * 0.16, 0.06, -0.32]).map(v => +v.toFixed(4));
    },
  };
};

const P = build(DUR, {
  pelvis: [0, 0.625, -0.01],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 25]] },
  chest: {
    waist: [
      [[0, 1, 0], t => +(-32 * twistU(t)).toFixed(3)],
      [[1, 0, 0], t => +(8 + 7 * Math.abs(twistU(t))).toFixed(3)],
    ],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: TOE, pitch: 0, pole: kneeW('left'), thighTwist: -34, kneeTwist: -14 },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -TOE, pitch: 0, pole: kneeW('right'), thighTwist: 34, kneeTwist: 14 },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { twist: t => Math.abs(twistU(t)) });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-sumo-shoulder-twist',
  name: '马步压肩扭转',
  nameEn: 'Sumo Squat Shoulder Twist',
  sourceBatch: 'fitness-b9-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['obliques', 'adductors'], side: 'both', pulseTrack: 'twist', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.24, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.16, k: 0.9, drift: 0, at: 1.75, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 760, cx: 512, cy: 530 },
  stillAt: 1.75,
  props: [{ type: 'mat', at: [0, 0, 0.05], size: [0.61, 1.40, 0.006], yaw: 90 }],
  keyFrames: [0.0, 1.75, 3.25, 4.75],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};

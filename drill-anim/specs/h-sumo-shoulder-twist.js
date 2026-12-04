// h-sumo-shoulder-twist 马步压肩扭转 · antigravity/fitness-b9-anti
// Wide sumo stance facing +Z (+X body left, -X body right). Holding the squat steady, both hands brace the inner/upper thighs
// while pressing the left shoulder forward & twisting the torso right, returning center, then pressing the right shoulder forward & twisting left (6.0 s, f179 == f0).
import { build } from '../lib/home-anim.mjs';
import { ez } from './_fb4a-body.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';

const DUR = 6.0;
const FX = 0.33, TOE = 26;
const DEG = Math.PI / 180;

// Signed twist u in [-1, +1]: +1 = left shoulder drops forward / torso rotates toward body RIGHT (-X); -1 = right shoulder drops forward / torso rotates toward body LEFT (+X)
function twistU(t) {
  if (t < 0.25) return 0;
  if (t < 1.25) return ez((t - 0.25) / 1.00);
  if (t < 1.95) return 1;
  if (t < 2.85) return 1 - ez((t - 1.95) / 0.90);
  if (t < 3.15) return 0;
  if (t < 4.15) return -ez((t - 3.15) / 1.00);
  if (t < 4.85) return -1;
  if (t < 5.75) return -(1 - ez((t - 4.85) / 0.90));
  return 0;
}

const kneeW = s => {
  const sg = s === 'left' ? 1 : -1;
  const h = (TOE + 26) * DEG;
  return [+(sg * (FX + 1.8 * Math.sin(h))).toFixed(4), 0.52, +(1.8 * Math.cos(h)).toFixed(4)];
};

const hand = s => {
  const sg = s === 'left' ? 1 : -1;
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => {
      const u = twistU(t);
      const pressing = sg > 0 ? Math.max(0, u) : Math.max(0, -u);
      const pulling = sg > 0 ? Math.max(0, -u) : Math.max(0, u);
      const x = sg * (0.255 - 0.015 * pressing - 0.015 * pulling);
      const y = 0.605 - 0.032 * pressing + 0.015 * pulling;
      const z = 0.225 + 0.042 * pressing - 0.025 * pulling;
      return [+x.toFixed(4), +y.toFixed(4), +z.toFixed(4)];
    },
    finger: [-sg * 0.25, -0.82, 0.51],
    normal: [-sg * 0.72, -0.58, 0.38],
    pole: [sg * 0.48, 0.68, 0.26],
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
  camera: { dir: [0.35, 0.24, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.16, k: 0.9, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 760, cx: 512, cy: 530 },
  stillAt: 1.5,
  props: [{ type: 'mat', at: [0, 0, 0.05], size: [0.61, 1.40, 0.006], yaw: 90 }],
  keyFrames: [0.0, 1.5, 2.95, 4.5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [],
    allowContact: [],
  },
};

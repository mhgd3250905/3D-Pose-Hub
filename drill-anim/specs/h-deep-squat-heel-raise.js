// h-deep-squat-heel-raise 全蹲位提踵 · antigravity/fitness-b4
// Full deep squat (~34.5 cm hip height, arms extended forward, heels flat). Keeping hip Y height constant ("髋不起伏"),
// smoothly raise both heels onto the forefoot / balls of the feet (+28 deg pitch around toe contact), hold 2 s, lower slowly (2-2-2).
import { build, armWrist, armDir } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { sg } from './_fb4a-body.mjs';

const DUR = 7.0;
// Tempo 2-2-2: 0.4s flat -> 2.0s rise -> 2.0s top hold -> 2.0s lower -> 0.6s flat
const uOf = t => {
  if (t < 0.4 || t > 6.4) return 0;
  if (t < 2.4) return (1 - Math.cos(Math.PI * (t - 0.4) / 2.0)) / 2;
  if (t < 4.4) return 1;
  return 1 - (1 - Math.cos(Math.PI * (t - 4.4) / 2.0)) / 2;
};

const FX = 0.185;
// Exact toe-hinged heel rise using V5 sole/toe geometry (h-chair-step-up / h-stair-single-leg-full-range-calf-raise calibration)
// Wait: floor mode in engine handles pitch > 0 by pivoting on forefoot automatically! Let's use mode:'floor' with lift: 0!
const foot = s => ({
  mode: 'floor',
  at: [sg(s) * FX, 0.0],
  lift: 0,
  heading: sg(s) * 10,
  pitch: t => +(26 * uOf(t)).toFixed(3),
  pole: [sg(s) * 0.58, 0.50, 0.90],
});

const hand = s => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: armWrist(s, 96, 12, 0.46),
  finger: armDir(s, 96, 12),
  normal: [-sg(s), 0, 0],
  poleUp: [sg(s) * 0.40, 1.15, -0.15],
});

const P = build(DUR, {
  pelvis: [0, 0.345, -0.02], // strictly constant hip height & position ("髋不起伏")
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 35]] },
  chest: { waist: [[[1, 0, 0], -6]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { raise: uOf });

const relaxHand = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-deep-squat-heel-raise',
  name: '全蹲位提踵',
  nameEn: 'Deep Squat Heel Raise',
  sourceBatch: 'fitness-b4-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: relaxHand, right: relaxHand } },
  highlight: { groups: ['calves', 'quadriceps'], side: 'both', pulseTrack: 'raise', pulseBase: 0.3 },
  camera: { dir: [1, 0.08, 0.12], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1.0, drift: 0, at: 3.4, fitTimeline: true },
  frame: { mode: 'fit', width: 780, height: 760, cx: 512, cy: 520 },
  stillAt: 3.4,
  props: [],
  keyFrames: [0.2, 1.4, 3.4, 5.4],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    hipFlexMax: 155,
    allowContact: ['thighL|shinL', 'thighR|shinR', 'thighL|torso', 'thighR|torso'],
  },
};

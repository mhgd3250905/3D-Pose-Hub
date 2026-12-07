// h-sphinx 狮身人面式 · anti/fix-r1 (revision of fitness-b8-anti)
// Prone Sphinx pose: head -> -X, front -> -Y, body left -> +Z.
// Pelvis, thighs, knees, shins, and plantarflexed tops of feet rest flush and still on the mat;
// elbows stack directly under shoulders (~90..93 deg, V5 pinch >= 0.82), forearms locked flat on mat (±4.5 mm)
// while chest and gaze lift proudly upward through the breathing cycle (6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { FA, ez, lerp, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const PEL_POS = [0.22, 0.145, 0];
const hipsFixed = { up: [-1, 0, 0], front: [0, -1, 0], rot: [] };

// Breathing cycle: 0.35 s settled -> 2.0 s proud chest & gaze lift -> 1.25 s hold -> 2.05 s settle -> 0.35 s settled
function breathAt(t) {
  if (t < 0.35) return 0;
  if (t < 2.35) return ez((t - 0.35) / 2.0);
  if (t < 3.60) return 1;
  if (t < 5.65) return 1 - ez((t - 3.60) / 2.05);
  return 0;
}

const WAIST_LO = -30.5;
const WAIST_HI = -31.8;
const X_PEAK = bodyX(PEL_POS, hipsFixed, [[[0, 0, 1], WAIST_HI]]);
const S_PEAK = X_PEAK.shoulder('left');
// Place elbows under/slightly tucked behind shoulders (~80..83 deg, V5 pinch >= 0.83) with forearms flat on mat
const ELB_X = +(S_PEAK[0] + 0.065).toFixed(4);
const WRIST_X = +(ELB_X - FA).toFixed(4);
const WRIST_Z = 0.170;

const sphinxHand = s => {
  const sy = sg(s);
  return {
    mode: 'floor',
    at: [WRIST_X, sy * WRIST_Z],
    finger: [-1, -sy * 0.05],
    pole: [+(ELB_X + 0.06).toFixed(4), -0.40, sy * 0.195],
  };
};

// Prone straight legs (~172..175 deg, zero leg-length clamp) with plantarflexed insteps resting flat on mat
const sphinxFoot = s => {
  const sy = sg(s);
  return {
    mode: 'free',
    frame: 'hips',
    ankle: [sy * 0.095, 0.0995, 0.1195],
    rot: [[[0, 0, 1], 80]],
    poleLow: [sy * 0.095, 0.5, -0.6],
  };
};

const P = build(DUR, {
  pelvis: PEL_POS,
  hips: hipsFixed,
  chest: { waist: [[[0, 0, 1], t => +lerp(WAIST_LO, WAIST_HI, breathAt(t)).toFixed(3)]] },
  hands: { left: sphinxHand('left'), right: sphinxHand('right') },
  feet: { left: sphinxFoot('left'), right: sphinxFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { arch: breathAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const headLift = perFrame(DUR, t => [+lerp(-14, -26, breathAt(t)).toFixed(2), 0, 0]);

export default {
  id: 'h-sphinx',
  name: '狮身人面式',
  nameEn: 'Sphinx Pose',
  sourceBatch: 'fitness-b8-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: headLift, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['erectors', 'abs'], side: 'both', pulseTrack: 'arch', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.32, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.8,
  props: [{ type: 'mat', at: [0.42, 0, 0], size: [2.05, 0.72, 0.006], yaw: 0 }],
  keyFrames: [0.0, 2.2, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};

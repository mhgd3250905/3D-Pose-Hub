// h-forearm-plank-rock 前臂平板前后摆 · antigravity/fitness-b6-anti
// Forearm plank with elbows planted & toes pinned on mat; body shifts linearly forward (~9 cm past elbows), holds 1 s, shifts slightly behind elbows (~4 cm), returns (2-1-2-1, 6 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { ez, sg } from './_fb4a-body.mjs';
import { PLANK_TH, PLANK_ANK_X, FOOT_Z, plankRoot, plankHand } from './_fb6a-plank.mjs';

const DUR = 6.0;
// shiftX(t): < 0 shifts shoulders FORWARD toward -X (past elbows ~7.5 cm); > 0 pulls back behind elbows (~2.5 cm)
function shiftAt(t) {
  if (t < 0.2) return 0;
  if (t < 2.0) return -0.065 * ez((t - 0.2) / 1.8);
  if (t < 3.0) return -0.065;
  if (t < 5.0) return -0.065 + 0.090 * ez((t - 3.0) / 2.0);
  return 0.025 * (1 - ez((t - 5.0) / 1.0));
}

function rockAt(t) {
  const sh = shiftAt(t);
  const { P } = plankRoot(PLANK_TH, sh, 0);
  // Keep ankles within natural straight-leg reach as shoulder & hip shift over fixed toe ball
  const pitch = 66 - 105 * sh; // rock fwd (-0.065) -> pitch ~73°, rock back (+0.025) -> pitch ~63°
  return { P: [+(P[0]).toFixed(5), +(P[1]).toFixed(5), 0], pitch: +pitch.toFixed(2) };
}

const foot = s => ({
  mode: 'floor',
  at: t => [+(PLANK_ANK_X + 0.90 * shiftAt(t)).toFixed(4), sg(s) * FOOT_Z],
  heading: -90,
  pitch: t => rockAt(t).pitch,
  pole: [PLANK_ANK_X - 0.35, 0.30, sg(s) * FOOT_Z],
});

const P = build(DUR, {
  pelvis: t => rockAt(t).P,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PLANK_TH]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: plankHand('left'), right: plankHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { rock: t => -shiftAt(t) / 0.095 });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-forearm-plank-rock',
  name: '前臂平板前后摆',
  nameEn: 'Forearm Plank Body Saw',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'serratus', 'deltoids'], side: 'both', pulseTrack: 'rock', pulseBase: 0.35 },
  camera: { dir: [-0.45, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 0.85, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 680, cx: 512, cy: 530 },
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 2.5, 4.9, 5.8],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};

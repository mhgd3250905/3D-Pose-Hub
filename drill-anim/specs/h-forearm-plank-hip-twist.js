// h-forearm-plank-hip-twist 前臂平板左右转髋 · antigravity/fitness-b6-anti
// Forearm plank with feet close together; chest/shoulders/head/elbows remain squarely parallel to mat while pelvis twists +34 deg (right hip dips toward mat without touching) -> center -> -34 deg (left hip dips) -> center (1.5 s per phase = 6.0 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { ez, sg } from './_fb4a-body.mjs';
import { PLANK_TH, PLANK_ANK_X, plankRoot, plankHand } from './_fb6a-plank.mjs';

const DUR = 6.0;
const ROLL_MAX = 46; // deg around cranial X axis: unmistakable hip dip close above mat without touching!

// 0..1.5 twist right (+1) -> 1.5..3.0 center (0) -> 3.0..4.5 twist left (-1) -> 4.5..6.0 center (0)
function rollScore(t) {
  if (t < 1.5) return ez(t / 1.5);
  if (t < 3.0) return 1 - ez((t - 1.5) / 1.5);
  if (t < 4.5) return -ez((t - 3.0) / 1.5);
  return -(1 - ez((t - 4.5) / 1.5));
}

function twState(t) {
  const s = rollScore(t);
  const roll = ROLL_MAX * s;
  const { P } = plankRoot(PLANK_TH, 0, roll);
  return { P: [+(P[0]).toFixed(5), +(P[1]).toFixed(5), +(P[2]).toFixed(5)], roll: +roll.toFixed(3) };
}

const FZ_TOG = 0.056; // feet held neatly together with clean inner shin/ankle clearance
const foot = s => ({
  mode: 'floor',
  at: t => {
    const r = twState(t).roll * Math.PI / 180;
    // As pelvis rolls, feet roll slightly onto outer side edge staying together cleanly on mat
    return [PLANK_ANK_X, +(sg(s) * FZ_TOG + 0.025 * Math.sin(r)).toFixed(4)];
  },
  heading: -90,
  pitch: 64,
  roll: t => +(0.75 * twState(t).roll).toFixed(2),
  pole: [PLANK_ANK_X - 0.35, 0.30, sg(s) * FZ_TOG],
});

const P = build(DUR, {
  pelvis: t => twState(t).P,
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PLANK_TH], [[1, 0, 0], t => twState(t).roll]] },
  chest: { waist: [[[1, 0, 0], t => -twState(t).roll]] }, // shoulders, chest & head stay dead level facing mat!
  hands: { left: plankHand('left'), right: plankHand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { twist: t => Math.abs(rollScore(t)) });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-forearm-plank-hip-twist',
  name: '前臂平板左右转髋',
  nameEn: 'Forearm Plank Hip Dips',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['obliques', 'abs'], side: 'both', pulseTrack: 'twist', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.38, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.14, k: 0.9, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 680, cx: 512, cy: 530 },
  stillAt: 1.5,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.05, 1.5, 3.0, 4.5],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};

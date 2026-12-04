// h-sphinx 狮身人面式 · antigravity/fitness-b8-anti
// Prone Sphinx pose: head -> -X, front -> -Y, body left -> +Z. Pubis & straight legs + insteps rest cleanly on mat;
// parallel forearms planted ahead on mat, chest gently lifted via thoracic/lumbar extension (-26 -> -34 -> -26 deg breathing cycle, 6.0 s, f179==f0).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, FA, ez, lerp, reach, sg, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const LEG_R = reach(TH, SH, 175.5);
const hipsFixed = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -2]] };
const b0 = bodyX([0, 0, 0], hipsFixed, [[[0, 0, 1], -29]]);
const pelPos = [0.22, +(0.146 - b0.hip('left')[1]).toFixed(5), 0];
const X0 = bodyX(pelPos, hipsFixed, [[[0, 0, 1], -29]]);
const Hl0 = X0.hip('left'), Sl0 = X0.shoulder('left');

const ANK_Y = 0.064, FOOT_Z = 0.11;
const ANK_X = +(Hl0[0] + Math.sqrt(LEG_R * LEG_R - (ANK_Y - Hl0[1]) ** 2)).toFixed(5);
// Forearms flat on mat (+1..+4 mm) directly under shoulders (~90..98 deg elbow bend)
const ELB_X = +(Sl0[0] - 0.025).toFixed(4);
const WRIST_X = +(ELB_X - FA).toFixed(4);

function breathAt(t) {
  if (t < 0.25) return 0;
  if (t < 2.20) return ez((t - 0.25) / 1.95);
  if (t < 3.45) return 1;
  if (t < 5.75) return 1 - ez((t - 3.45) / 2.30);
  return 0;
}

const sphinxHand = s => ({
  mode: 'floor',
  at: [WRIST_X, sg(s) * 0.16],
  finger: [-1, 0],
  pole: [ELB_X, 0.072, sg(s) * 0.16],
});

const sphinxFoot = s => ({
  mode: 'free', frame: 'world',
  ankle: [ANK_X, ANK_Y, sg(s) * FOOT_Z],
  rot: [[[0, 1, 0], -90], [[0, 0, 1], -80]],
  pole: [+(0.5 * (Hl0[0] + ANK_X)).toFixed(4), 0.14, sg(s) * FOOT_Z],
});

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: [[[0, 0, 1], t => +lerp(-29, -31.5, breathAt(t)).toFixed(2)]] },
  hands: { left: sphinxHand('left'), right: sphinxHand('right') },
  feet: { left: sphinxFoot('left'), right: sphinxFoot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { arch: breathAt });

const handFlat = perFrame(DUR, () => SHAPES.flat);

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
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['erectors', 'abs'], side: 'both', pulseTrack: 'arch', pulseBase: 0.35 },
  camera: { dir: [-0.55, 0.32, 0.95], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 740, cx: 512, cy: 520 },
  stillAt: 2.8,
  props: [{ type: 'mat', at: [0.35, 0, 0], size: [1.83, 0.64, 0.006], yaw: 0 }],
  keyFrames: [0.0, 2.2, 3.0, 5.95],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};

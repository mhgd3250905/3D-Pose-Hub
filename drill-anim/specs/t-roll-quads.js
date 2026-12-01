// t-roll-quads 泡沫轴滚压大腿前侧 (foam roller quads and front of the hips) · foam roller r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-quads.md.
// Face down on the forearms (elbows under the shoulders, forearms flat), the foam roller across the mat under both thighs, legs long and
// together, feet off the mat, belly and glutes braced so the lower back stays flat. Pulling and pushing with the forearms, the body slides
// slowly so the roller travels from just above the knees (not onto the kneecaps) up to the front of the hips, and back. 12 s loop =
// 2 slow passes: top of the thighs 0-0.4 s, roll down to above the knees 0.4-3.0 s, pause, back up 3.4-5.6 s, pause.
// Built on h-forearm-plank (elbows pinned on the mat by 'mid' constraints, frame: head -X, body faces the floor, body left +Z). The legs
// keep their rest orientation to the pelvis (straight, in line), so the front-of-thigh skin point d below the hip is rigid with the hips
// frame: a 'point' constraint holds it on the roller top (height) and over the roller (x). Solver: px, py, h0 (body pitch).
import { build, keys } from '../lib/home-anim.mjs';
import { MAT, TOP, thighPoint, roller, STATUS } from '../lib/foam-roller-r1.mjs';
const DUR = 12, EZ = 0.165, RX = 0.63, D_TOP = 0.06, D_KNEE = 0.30;
const d = keys([[0, D_TOP], [0.4, D_TOP], [3.0, D_KNEE], [3.4, D_KNEE], [5.6, D_TOP], [6.0, D_TOP], [6.4, D_TOP], [9.0, D_KNEE], [9.4, D_KNEE], [11.6, D_TOP]], DUR);
const floorHand = (z, side) => ({ mode: 'floor', at: [-0.215, z * 0.82], finger: [-1, -Math.sign(z) * 0.1], poleUp: [side === 'right' ? -0.2 : 0.2, 0.95, 0.1] });
// straight legs at their rest place in the hips frame, ankles pointed (feet off the mat)
const foot = s => ({ mode: 'free', frame: 'hips', ankle: [s === 'left' ? 0.0828 : -0.0828, 0.09, -0.0208], rot: [[[1, 0, 0], 40]], poleLow: [s === 'left' ? 0.05 : -0.05, 0.5, 1.0] });
const P = build(DUR, {
  pelvis: [0.42, 0.27, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -4]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(-EZ, 'right'), left: floorHand(EZ, 'left') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    { type: 'mid', limb: 'rightArm', at: [0.0, MAT + 0.05, -EZ], weight: 1 }, { type: 'mid', limb: 'leftArm', at: [0.0, MAT + 0.05, EZ], weight: 1 },
    // front of the left thigh (the right one is its mirror) on the roller top, over the roller
    { type: 'point', frame: 'hips', at: t => thighPoint('left', d(t), 'front').map(x => +x.toFixed(5)), axis: [0, 1, 0], value: TOP, weight: 8 },
    { type: 'point', frame: 'hips', at: t => thighPoint('left', d(t), 'front').map(x => +x.toFixed(5)), axis: [1, 0, 0], value: RX, weight: 4 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { roll: t => (d(t) - D_TOP) / (D_KNEE - D_TOP) });
export default {
  id: 't-roll-quads', name: '泡沫轴滚压大腿前侧', nameEn: 'Foam Roller Quads',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'hip-flexors'], side: 'both', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [-0.3, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'leftKnee'], pad: 0.12, k: 0.7, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 530 },
  stillAt: 3.0,
  shadow: { joints: ['rightElbow', 'leftElbow', 'pelvis', 'shoulderCenter'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.5, 0, 0], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], jointPins: [{ j: 'leftElbow' }, { j: 'rightElbow' }],
    straight: [{ j: 'knee.right', min: 170 }, { j: 'knee.left', min: 170 }],
    allowContact: ['upperArmR|torso', 'upperArmL|torso', 'forearmL|forearmR', 'handL|handR', 'thighL|thighR'] },
  foamRoller: { ...STATUS },
};

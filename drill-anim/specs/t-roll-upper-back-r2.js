// Contact revision r2. Seat the 6 mm mat on the floor so both planted soles and the foam roller meet its top.
// t-roll-upper-back 泡沫轴滚压上背 (foam roller upper back) · foam roller r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-upper-back.md.
// Lying back with the foam roller across the mat under the upper back, knees bent, feet flat hip-width, hips lifted off the mat so the
// trunk is about level, hands behind the head supporting it (elbows forward). Pushing with the legs, the body slides slowly so the roller
// travels from the middle of the back (just below the shoulder blades, never down onto the lower back) up to the tops of the shoulder
// blades, and back. 12 s loop = 2 slow passes: mid back 0-0.4 s, roll up 0.4-3.0 s, pause, back down 3.4-5.6 s, pause.
// Frame of h-bridge-march: head -X, chest up (+Y), body left -Z. The midline back-skin point at rest height yb (drill-anim/lib/
// foam-roller-r1.mjs backPoint, chest frame) is held on the roller top and over the roller; the pelvis height keeps the trunk about level;
// the feet stay planted (the knees bend more as the body slides toward the feet). Hands rest on the back of the head (palmAt on the V5
// back-of-head contacts, chest frame: the head moves rigidly with the chest here). Solver: px, py, h0 (trunk pitch).
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
import { MAT, TOP, backPoint, roller, STATUS } from '../lib/foam-roller-r1.mjs';
import { CONTACT } from '../lib/neck-relief-r1.mjs';
const DUR = 12, RX = -0.25, FX = RX + 0.907, FZ = 0.11, Y_MID = 1.16, Y_TOP = 1.36, HIP_Y = 0.25;
const yb = keys([[0, Y_MID], [0.4, Y_MID], [3.0, Y_TOP], [3.4, Y_TOP], [5.6, Y_MID], [6.0, Y_MID], [6.4, Y_MID], [9.0, Y_TOP], [9.4, Y_TOP], [11.6, Y_MID]], DUR);
const bp = t => backPoint(yb(t)).map(x => +x.toFixed(5));
// palm joint 3 cm off the back-of-head surface (t-foam-roller-tspine round 3 calibration: hand-to-head gap 3-7 mm)
const hand = s => { const c = CONTACT[s === 'left' ? 'backL' : 'backR'], n = c.n, off = 0.03;
  return { mode: 'free', frame: 'chest', palmAt: r4(c.p.map((x, i) => x + n[i] * off)), finger: r4(c.f), normal: r4(n.map(x => -x)), poleUp: [sg(s) * 0.25, 1.55, 0.35] }; };
const foot = s => ({ mode: 'floor', at: [FX, -sg(s) * FZ], heading: 90, pitch: 0, lift: MAT });
const P = build(DUR, {
  pelvis: [RX + 0.344, HIP_Y, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [
    // +13 mm: the midline sits in the groove between the back muscles, so a midline point on the roller top let the muscles on either
    // side press 10-16 mm into the roller (round 1)
    { type: 'point', at: bp, axis: [0, 1, 0], value: TOP + 0.013, weight: 8 },
    { type: 'point', at: bp, axis: [1, 0, 0], value: RX, weight: 4 },
    { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: HIP_Y, weight: 2 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { roll: t => (yb(t) - Y_MID) / (Y_TOP - Y_MID) });
export default {
  id: 't-roll-upper-back', name: '泡沫轴滚压上背', nameEn: 'Foam Roller Upper Back',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['scapular', 'erectors'], side: 'both', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [0.2, 0.3, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'shoulderCenter', 'head', 'leftAnkle', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.2, MAT, 0], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: ['upperArmL|torso', 'upperArmR|torso'] },
  foamRoller: { ...STATUS },
};

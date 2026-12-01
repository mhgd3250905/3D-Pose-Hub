// Contact revision r2. Seat the mat on the floor and set the elbow and wrist heights for forearm support during the full roll.
// t-roll-lateral-thigh 泡沫轴滚压大腿外侧 (foam roller outer thigh, IT-band line) · foam roller r1 (2026-12-01), backlog, not in any App.
// Standard: tools/neck-relief-r1/standards/t-roll-lateral-thigh.md.
// Lying on the LEFT side, propped on the left forearm (elbow under the shoulder, forearm flat pointing forward, bottom shoulder pressed
// down away from the ear), the roller across the mat under the outside of the left thigh, bottom leg straight, top leg crossed over in front
// with its foot flat on the mat in front of the bottom thigh (takes some weight, helps push), top hand resting on the top hip. The body slides slowly so the roller travels from just below the hip bone down to just above the outside of the knee (not
// onto the knee joint), and back. One side shown; the app mirrors for the other. Stronger users can stack the top leg on the bottom
// one for more pressure (text cue). 12 s loop = 2 slow passes: top 0-0.4 s, roll down 0.4-3.0 s, pause, back 3.4-5.6 s, pause.
// Frame of t-forearm-side-plank: body up (cranial) -> +X tilted by the hip roll about +Z, body front -> +Z, body left -> down. The left
// elbow stays on its mat point (mid constraint); the bottom leg keeps its rest orientation to the pelvis, so the outer-thigh skin point d
// below the hip touches the roller top (legs placed by drill-anim/lib/foam-roller-r1.mjs legsSideLying, not carried by the pelvis). Solver: px, py, h0 (body incline).
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { MAT, legsSideLying, roller, STATUS } from '../lib/foam-roller-r1.mjs';
const DUR = 12, D_TOP = 0.06, D_KNEE = 0.34, RX = -0.66;
const EY = 0.0620, WY = 0.0282, EZ = -0.014, FAL = 0.228;   // t-forearm-side-plank: elbow / wrist heights on the mat, elbow z, forearm length
const d = keys([[0, D_TOP], [0.4, D_TOP], [3.0, D_KNEE], [3.4, D_KNEE], [5.6, D_TOP], [6.0, D_TOP], [6.4, D_TOP], [9.0, D_KNEE], [9.4, D_KNEE], [11.6, D_TOP]], DUR);
// round 2: legs placed independently of the trunk (drill-anim/lib/foam-roller-r1.mjs legsSideLying); the bottom hip joint is held where
// the outside of the thigh d below it touches the roller top
const L = t => legsSideLying(RX, d(t));
const ft = side => ({ ...L(0)[side], ankle: t => r4(L(t)[side].ankle), pole: t => r4(L(t)[side].pole) });
const P = build(DUR, {
  pelvis: [-0.45, 0.25, 0],
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], 8]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  // bottom shoulder pressed down (away from the ear): chest frame -Y on the left scapula (V5 v5.scapulaShift)
  shoulders: { left: [0, -0.015, 0] },
  hands: {
    left: { mode: 'free', frame: 'world', wrist: [0, WY + MAT, EZ + FAL], finger: [0, 0, 1], normal: [0, -1, 0], pole: [0, -0.6, -0.4] },
    // top hand on the side of the waist above the hip (palm joint off the trunk). On the hip itself (y 0.97) the crossed-over top thigh
// moved into the palm by up to 18 mm as the hip flexed (round 3), fingers toward the knee
    right: { mode: 'free', frame: 'hips', palmAt: [-0.150, 1.04, 0.02], finger: [0, -1, 0.1], normal: [1, 0, 0], poleUp: [-0.45, 1.2, -0.25] },
  },
  // round 3: the top foot is planted on the mat in front of the bottom thigh (the common, supported version); round 2 stacked the top
  // leg on an estimated hip position and its knee folded to ~135 deg
  feet: { left: ft('left'), right: { mode: 'floor', at: [-0.87, 0.25], heading: -60, pitch: 0, lift: MAT, pole: [-0.6, 0.9, 0.7] } },
  constraints: [
    { type: 'mid', limb: 'leftArm', at: [0, EY + MAT, EZ], weight: 1 },
    { type: 'joint', joint: 'leftHip', axis: [1, 0, 0], value: t => +L(t).hipL[0].toFixed(4), weight: 6 },
    { type: 'joint', joint: 'leftHip', axis: [0, 1, 0], value: t => +L(t).hipL[1].toFixed(4), weight: 6 },
  ],
  solve: { vars: ['px', 'py', 'h0'], reg: { px: 0.3, py: 0.3, h0: 0.01 }, iters: 80 },
}, { roll: t => (d(t) - D_TOP) / (D_KNEE - D_TOP) });
export default {
  id: 't-roll-lateral-thigh', name: '泡沫轴滚压大腿外侧', nameEn: 'Foam Roller Outer Thigh',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['quadriceps', 'hip-abductors'], side: 'left', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [0.18, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'leftKnee'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['leftElbow', 'leftPalm', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [-0.4, MAT, 0.05], size: [1.83, 0.61, MAT] }, roller([RX, MAT + 0.075, 0.03], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }], jointPins: [{ j: 'leftElbow' }], straight: [{ j: 'knee.left', min: 170 }],
    allowContact: ['thighL|thighR', 'shinL|shinR', 'handR|torso', 'forearmR|torso'] },
  foamRoller: { ...STATUS },
};

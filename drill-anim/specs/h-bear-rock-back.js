// h-bear-rock-back 熊式悬膝前后摇 (Bear Hold Rock Back) · fitness-b12 (2026-12-04, sandbox draft, Hark).
// Base = h-bear-plank-r4 / h-bear-shoulder-tap (files unchanged, set-up copied): hands under the shoulders, toes tucked, knees HOVER
// 4 cm over their kneeling height for the whole loop (knee mid-pins fixed). The shoulders slide 15 cm back behind the hands (and
// 3 cm lower so the arms stay straight) and the hips sit back toward the heels around the fixed knees, hold, then slide forward
// until the shoulders are again over the hands. Hands and feet never move. Head +X, face down (-Y), body right = +Z.
// Loop 5 s: 0.5 s still, 1.5 s back, 1.0 s hold, 1.5 s forward, 0.5 s still.
import { build, keys, track } from './_home-armfix-r1.mjs';
const rock = keys([[0, 0], [0.5, 0], [2.0, 1], [3.0, 1], [4.5, 0]], 5);
const DUR = 5, TILT = 10.278, KY = 0.105;
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const P = build(DUR, {
  pelvis: [-0.391929828141, 0.4375, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], TILT]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(0.19), left: floorHand(-0.19) },
  feet: {
    left: { mode: 'floor', at: [-0.875, -0.0857], heading: 90, pitch: 62, lift: 0.002, pole: [-0.515, 0.0407, -0.0857] },
    right: { mode: 'floor', at: [-0.875, 0.0771], heading: 90, pitch: 62, lift: 0.002, pole: [-0.515, 0.0407, 0.0771] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: [-0.5101, KY, -0.0857], weight: 1 },
    { type: 'mid', limb: 'rightLeg', at: [-0.51, KY, 0.0771], weight: 1 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(-0.15 * rock(t)).toFixed(5), weight: 0.8 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: t => +(0.535 - 0.03 * rock(t)).toFixed(5), weight: 0.8 },
  ],
  solve: { vars: ['px', 'py', 'c0'], reg: { px: 1, py: 1, c0: 0.01 }, iters: 40 },
});
const spec = {
  id: 'h-bear-rock-back', name: '熊式悬膝前后摇', nameEn: 'Bear Hold Rock Back',
  modelProfile: 'training-human-v2plus-hands-native', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 }, v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  alignClavicles: false,
  timeline: { duration: DUR, tracks: { ...P.tracks, rock: track(DUR, rock) } },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['abs', 'quadriceps', 'deltoids'], side: 'both', pulseTrack: 'rock', pulseBase: 0.3 },
  camera: { dir: [0.35, 0.25, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 0.9, drift: 0, at: 2.5 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 0.2,
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 1.25, 2.5, 3.75],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee', axes: 'xyz' }, { j: 'rightKnee', axes: 'xyz' }],
    straight: [{ j: 'elbow.right', min: 170, when: 'always' }, { j: 'elbow.left', min: 170, when: 'always' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
  reviewed: false, releaseEligible: false, qaStatus: 'fitness-b12-sandbox-draft',
};
export default spec;

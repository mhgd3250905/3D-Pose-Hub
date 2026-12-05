// h-bear-to-pike 熊式到折刀往返 (Bear Hold to Pike) · fitness-b13 (2026-12-04, sandbox draft, Hark).
// Base = h-bear-plank-r4 / h-bear-foot-lift (files unchanged, set-up copied): hands under the shoulders, toes tucked, knees HOVER
// over their kneeling height. Press the floor away, straighten both knees and send the hips up and back into an inverted-V pike
// (shoulders travel back behind the hands, arms stay straight, heels sink: the feet roll about the fixed toe contact, pitch 62 -> 40
// as h-plank-to-down-dog), hold 1 s, bend the knees and lower back into the bear hold. Hands and toes stay where they are.
// Head +X, face down (-Y), body right = +Z. Loop 6 s: 0.5 bear, 2.0 up, 1.0 hold, 2.0 down, 0.5 bear.
import { build, keys, track } from './_home-armfix-r1.mjs';
const DUR = 6, TILT = 10.278, KY = 0.105, TOE = 0.17;
const d = keys([[0, 0], [0.5, 0], [2.5, 1], [3.5, 1], [5.5, 0]], DUR);
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const PITCH = t => 62 - 22 * d(t);
// the tucked toes point +X (toward the hands): toe joint = ankle + TOE*cos(pitch) along +X, kept fixed while the heel sinks
const ankleX = t => +(-0.875 + TOE * (Math.cos(62 * Math.PI / 180) - Math.cos(PITCH(t) * Math.PI / 180))).toFixed(4);
const foot = z => ({ mode: 'floor', at: t => [ankleX(t), z], heading: 90, pitch: t => +PITCH(t).toFixed(3), lift: 0.002, pole: [-0.515, 0.0407, z] });
const P = build(DUR, {
  pelvis: t => [+(-0.391929828141 - 0.03 * d(t)).toFixed(4), +(0.4375 + 0.44 * d(t)).toFixed(4), -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], t => +(TILT - 64 * d(t)).toFixed(3)]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(0.19), left: floorHand(-0.19) },
  feet: { left: foot(-0.0857), right: foot(0.0771) },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: [-0.5101, KY, -0.0857], weight: t => +((1 - d(t)) ** 2).toFixed(4) },
    { type: 'mid', limb: 'rightLeg', at: [-0.51, KY, 0.0771], weight: t => +((1 - d(t)) ** 2).toFixed(4) },
    { type: 'reach', limb: 'leftLeg', angle: 178, weight: t => +(6 * d(t) ** 2).toFixed(4) },
    { type: 'reach', limb: 'rightLeg', angle: 178, weight: t => +(6 * d(t) ** 2).toFixed(4) },
    { type: 'reach', limb: 'leftArm', angle: 178.5, weight: 4 },
    { type: 'reach', limb: 'rightArm', angle: 178.5, weight: 4 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: t => +(-0.16 * d(t)).toFixed(4), weight: 0.8 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: t => +(0.535 - 0.08 * d(t)).toFixed(4), weight: t => +(0.8 * (1 - d(t))).toFixed(4) },
  ],
  solve: { vars: ['px', 'py', 'c0'], reg: { px: 1, py: 1, c0: 0.01 }, iters: 40 },
}, { pike: d });
const spec = {
  id: 'h-bear-to-pike', name: '熊式到折刀往返', nameEn: 'Bear Hold to Pike',
  modelProfile: 'training-human-v2plus-hands-native', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 }, v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  alignClavicles: false,
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'hamstrings', 'abs'], side: 'both', pulseTrack: 'pike', pulseBase: 0.3 },
  camera: { dir: [0.25, 0.2, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 0.9, drift: 0, at: 3.0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 0.2,
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 1.5, 3.0, 4.5],
  qa: {
    pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'elbow.right', min: 170, when: 'always' }, { j: 'elbow.left', min: 170, when: 'always' }],
    allowContact: ['thighL|shinL', 'thighR|shinR'],
  },
  reviewed: false, releaseEligible: false, qaStatus: 'fitness-b13-sandbox-draft',
};
export default spec;

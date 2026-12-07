// h-bear-shoulder-tap 熊式支撑交替触肩 (Bear Plank Shoulder Tap) · fitness-b10 (2026-12-04, sandbox draft, Hark).
// Base = h-bear-plank-r4 (file unchanged): hands under the shoulders, toes tucked, flat back; the knees are held HOVER (4 cm) over
// their kneeling height for the whole loop (no set-down). Then the right hand lifts and taps the LEFT shoulder, returns to its
// floor print; the left hand taps the right shoulder. Pelvis / chest / shoulders are solved as in r4 (knee mid-pins + shoulders
// pinned over the hands) and stay still - the hips do not sway. Tap hand geometry (palmAt on top of the opposite shoulder, finger,
// normal, poleUp, arc, touch) follows rotator-cuff-A (straight-arm plank tap, file unchanged); the difference is the bear base.
// Head points +X, face down (-Y), body right = +Z, body left = -Z.
// Loop 5 s: per side 0.45 s still, 0.75 s up, 0.55 s on the shoulder, 0.75 s back down (left side from 2.5 s).
import { build, keys, track } from './_home-armfix-r1.mjs';
const DUR = 5, TILT = 10.278, KY = 0.105;
const floorHand = z => ({ mode: 'floor', at: [0.0, z], finger: [1, 0], poleUp: [Math.sign(z) * -0.24, 0.95, 0.18] });
const tap = t0 => keys([[0, 0], [t0 + 0.45, 0], [t0 + 1.2, 1], [t0 + 1.75, 1], [t0 + 2.5, 0]], DUR);
const tapR = tap(0), tapL = tap(2.5);
const P = build(DUR, {
  pelvis: [-0.391929828141, 0.4375, -0.0041],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], TILT]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { right: floorHand(0.19), left: floorHand(-0.19) },
  feet: {
    left: { mode: 'floor', at: [-0.875, -0.0857], heading: 90, pitch: 62, pole: [-0.515, 0.0407, -0.0857] },
    right: { mode: 'floor', at: [-0.875, 0.0771], heading: 90, pitch: 62, pole: [-0.515, 0.0407, 0.0771] },
  },
  constraints: [
    { type: 'mid', limb: 'leftLeg', at: [-0.5101, KY, -0.0857], weight: 1 },
    { type: 'mid', limb: 'rightLeg', at: [-0.51, KY, 0.0771], weight: 1 },
    { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0.0, weight: 0.8 },
    { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: 0.535, weight: 0.8 },
  ],
  solve: { vars: ['px', 'py', 'c0'], reg: { px: 1, py: 1, c0: 0.01 }, iters: 40 },
});
// body right = +Z: the right hand plants at +Z and taps the LEFT shoulder (rest +X side), and vice versa
const tapHand = (s, z) => ({ plant: floorHand(z),
  free: { mode: 'free', frame: 'chest', palmAt: [s * 0.2, 1.443, -0.015], finger: [s * 0.35, 0.25, -0.9], normal: [-s * 0.1, -0.95, -0.3], poleUp: [-s * 0.10, 1.12, 0.40] },
  w: 0, arc: 0.10, arcDir: [0.98, -0.2, 0], touch: { clear: 0.0015, from: 0.7 } });
P.base.hands = { right: tapHand(1, 0.19), left: tapHand(-1, -0.19) };
const tracks = { ...P.tracks, tapR: track(DUR, tapR), tapL: track(DUR, tapL) };
const deltas = { ...P.deltas, tapR: { hands: { right: { w: 1 } } }, tapL: { hands: { left: { w: 1 } } } };
const spec = {
  id: 'h-bear-shoulder-tap', name: '熊式支撑交替触肩', nameEn: 'Bear Plank Shoulder Tap',
  modelProfile: 'training-human-v2plus-hands-native', runtimeModel: { profile: 'training-human-v3-armfix', version: '0.1.0-r2' },
  nativeHands: { twistShare: 1 }, v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  alignClavicles: false,
  timeline: { duration: DUR, tracks },
  pose: { base: P.base, deltas },
  highlight: { groups: ['abs', 'obliques', 'deltoids'], side: 'both', pulseAt: [1.5, 4.0], pulseWidth: 0.5, pulseBase: 0.3 },
  camera: { dir: [0.6, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'shoulderCenter'], pad: 0.14, k: 0.9, drift: 0, at: 1.5 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 540 },
  stillAt: 0.2,
  props: [{ type: 'mat', at: [-0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.2, 1.5, 2.7, 4.0],
  qa: {
    pins: [{ c: 'handR', when: 'locked.right' }, { c: 'handL', when: 'locked.left' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    jointPins: [{ j: 'leftKnee', axes: 'xyz' }, { j: 'rightKnee', axes: 'xyz' }],
    straight: [{ j: 'elbow.right', min: 170, when: 'locked.right' }, { j: 'elbow.left', min: 170, when: 'locked.left' }],
    touch: [{ side: 'right', when: 'params.tapR>0.999' }, { side: 'left', when: 'params.tapL>0.999' }],
    allowContact: ['thighL|shinL', 'thighR|shinR', 'handR|upperArmL', 'handL|upperArmR', 'handR|torso', 'handL|torso', 'forearmR|torso', 'forearmL|torso'],
  },
  reviewed: false, releaseEligible: false, qaStatus: 'fitness-b10-sandbox-draft',
};
export default spec;

import { build, keys } from './_home-armfix-r1.mjs';

const duration = 10;
const turn = keys([[0, 0], [2, 1], [8, 1]], duration);
const rightJambFace = -0.3371;
const leftJambFace = 0.525;
const openingHeight = 2.040;
const jambWidth = 0.128;
const jambDepth = 0.212;
// The wall prop extends behind this front edge by jambDepth.
const jambFrontZ = -0.190;
const frameColour = '#918477';

const doorframe = [
  { type: 'wall', at: [rightJambFace - jambWidth / 2, 0, jambFrontZ],
    size: [jambWidth, openingHeight, jambDepth], base: frameColour },
  { type: 'wall', at: [leftJambFace + jambWidth / 2, 0, jambFrontZ],
    size: [jambWidth, openingHeight, jambDepth], base: frameColour },
  { type: 'wall', at: [(rightJambFace + leftJambFace) / 2, openingHeight, jambFrontZ],
    size: [leftJambFace - rightJambFace + 2 * jambWidth, 0.117, jambDepth], base: frameColour },
];

// Pin the right wrist in world space. The small tilt puts the dorsal hand,
// including the metacarpals, next to the jamb while the forearm clears its lip.
const workingHand = {
  mode: 'free', frame: 'world', relax: 0,
  wrist: [-0.318, 1.035, -0.173],
  finger: [.045, -.86, -.51], normal: [1, 0, 0],
  pole: [-.46, 1.24, -.09], elbowTwist: t => 88 - 10 * turn(t),
};
const freeHand = {
  mode: 'free', frame: 'chest', relax: 0.16,
  wrist: [0.232, 0.893, 0.009],
  finger: [0.06, -1, 0.11], normal: [-1, 0, 0],
  poleUp: [0.22, 1.12, -0.08], elbowTwist: -16,
};
const motion = build(duration, {
  pelvis: [0, 0.943, 0.032],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { body: [[[0, 1, 0], time => 32 * turn(time)]] },
  hands: { left: freeHand, right: workingHand },
  feet: {
    left: { mode: 'floor', at: [0.128, 0.061], heading: 5, pole: [0.137, 0.53, 0.66] },
    right: { mode: 'floor', at: [-0.128, -0.021], heading: -5, pole: [-0.138, 0.53, 0.60] },
  },
}, { turn });

const fit = ['head', 'rightPalm', 'leftPalm', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'];
export default {
  id: 'h-doorframe-behind-back-rotation-r2', revisionOf: 'h-doorframe-behind-back-rotation', alignBendPlanes: true,
  name: '门框背手转体',
  nameEn: 'Doorframe Back-Hand Turn',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: doorframe,
  highlight: { groups: ['chest', 'deltoids'], side: 'right', pulseTrack: 'turn', pulseBase: 0.3 },
  camera: { dir: [0.52, 0.24, -1], fit, pad: 0.19, fitTimeline: true, at: 4.5 },
  frame: { mode: 'fit', width: 860, height: 880, cx: 516, cy: 515 },
  stillAt: 4.5, keyFrames: [0, 1, 4.5, 9],
  qa: {
    pins: ['footL', 'footR', 'handR'].map(c => ({ c, when: 'always' })),
    jointPins: [{ j: 'pelvis' }],
    allowContact: ['handR|doorframe', 'footL|floor', 'footR|floor'],
  },
};

import { add, armDir, armWrist, build, FA, keys, mul, norm, REST, sub, UA } from './_home-armfix-r1.mjs';

const duration = 8;
const pull = keys([
  [0, 0], [0.45, 0], [1.72, 1], [2.18, 1], [3.64, 0],
  [4.45, 0], [5.72, 1], [6.18, 1], [7.64, 0],
], duration);
const pelvis = [0, 0.5034, 0.065];
const shoulder = add(pelvis, sub(REST.shoulder('right'), REST.pelvis));
const elbowPole = [-0.39, 0.60, -0.12];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const wrist = t => add(shoulder, [
  -0.045 - 0.028 * pull(t),
  0.433 - 0.441 * pull(t),
  0.186 + 0.040 * pull(t),
]);

// Follow the forearm with the fist as the elbow travels toward the ribs.
function finger(t) {
  const reach = sub(wrist(t), shoulder);
  const length = Math.hypot(...reach);
  const direction = norm(reach);
  const pole = sub(elbowPole, shoulder);
  const bend = norm(sub(pole, mul(direction, dot(direction, pole))));
  const along = (UA * UA - FA * FA + length * length) / (2 * length);
  const elbow = add(shoulder, add(mul(direction, along), mul(bend, Math.sqrt(Math.max(0, UA * UA - along * along)))));
  return norm(sub(wrist(t), elbow));
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  hands: {
    right: { mode: 'free', frame: 'world', wrist, finger, normal: [1, 0, 0], pole: elbowPole, elbowTwist: 27, relax: 0 },
    left: { mode: 'free', frame: 'chest', wrist: armWrist('left', 12, 18, 0.421),
      finger: armDir('left', 14, 16), normal: [-1, 0, 0], poleUp: [0.55, 0.98, -0.23] },
  },
  feet: {
    right: { mode: 'floor', at: [-0.12, 0.47], heading: -3, pitch: 0 },
    left: { mode: 'free', frame: 'world', ankle: [0.09, 0.0515, -0.36], rot: [[[1, 0, 0], 154.8]],
      pole: [0.085, 0, 0.40] },
  },
  constraints: [{ type: 'mid', limb: 'leftLeg', at: [0.087, 0.0465, 0.0496], axes: [0, 1, 0], weight: 3 }],
  solve: { vars: ['py'], reg: { py: 0.1 } },
}, { pull });

const anchor = [-0.414, 1.755, 0.939];
const grip = { side: 'right', dumbbell: false, cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };
const bandEnd = z => ({ bone: 'rightHand', offset: [grip.cx, grip.cy, z] });
const band = (from, to, r, colour) => ({ type: 'band', from, to, r, sag: 0, colour });
const panel = (at, size, base) => ({ type: 'wall', at, size, yaw: 180, base });

export default {
  id: 'h-half-kneeling-single-arm-band-pulldown',
  name: '半跪单臂屈肘弹力带下拉',
  nameEn: 'Half-Kneeling Single-Arm Band Pulldown',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  alignBendPlanes: true, v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { grip },
  pose: { base: motion.base, deltas: motion.deltas },
  timeline: { duration, tracks: motion.tracks },
  highlight: { groups: ['lats', 'biceps'], side: 'right', pulseTrack: 'pull', pulseBase: 0.3 },
  camera: { dir: [-1, 0.17, -0.16], fit: ['head', 'pelvis', 'leftKnee', 'leftToe', 'rightToe', 'rightPalm', 'rightElbow'],
    pad: 0.26, k: 0.92, at: 1.91, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 780, cx: 516, cy: 541 },
  props: [
    { type: 'mat', at: [0, 0, 0.06], size: [0.60, 1.27, 0.006] },
    // The separate strap exits the seam on the closed door's upper hinge side.
    panel([0.035, 0, 0.969], [0.86, 2.04, 0.055], '#b69a7d'),
    panel([-0.448, 0, 0.953], [0.064, 2.09, 0.075], '#554f4a'),
    panel([0.518, 0, 0.953], [0.064, 2.09, 0.075], '#554f4a'),
    panel([0.035, 2.043, 0.953], [1.03, 0.047, 0.075], '#554f4a'),
    panel([0.387, 0.955, 0.947], [0.04, 0.058, 0.021], '#504944'),
    band([-0.413, 1.755, 0.980], anchor, 0.013, '#28252b'),
    band(anchor, bandEnd(-0.066), 0.008, '#bb4b36'),
    band(bandEnd(-0.066), bandEnd(0.032), 0.0145, '#a53c2c'),
  ],
  stillAt: 1.91, keyFrames: [0, 0.45, 1.05, 1.91, 2.18, 2.87, 3.64, 5.05, 5.91, 7.64, 8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], jointPins: [{ j: 'leftKnee' }], allowContact: [] },
};


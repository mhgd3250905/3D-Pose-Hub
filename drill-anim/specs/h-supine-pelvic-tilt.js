// h-supine-pelvic-tilt 仰卧下背贴垫（骨盆后倾）(Supine Posterior Pelvic Tilt) · fitness-r14 (2026-12-06, sandbox draft, Hark).
// Supine base from h-supine-bent-knee-fallout (fitness-b16, file unchanged): pelvis ~0.12 m, body along X (head -X), belly up,
// knees bent, both feet flat on the mat, both palms flat on the mat beside the hips. No fallout here: both feet stay put.
// One rep 6 s: the pelvis rolls back (posterior tilt, TILT deg about the left-right axis) so the lower back flattens toward the
// mat and the pubic bone curls up a little; the waist bends the same amount the other way so the chest and head stay down;
// the buttocks stay on the mat (no bridge). Hold 3 s, release to neutral.
import { build, keys, r4 } from './_home-armfix-r1.mjs';
const DUR = 6, FX = 0.50, FZ = 0.11, TILT = 10, PY = 0.121, WK = 1.08, PL = 0.0175;
const w = keys([[0, 0], [0.5, 0], [1.5, 1], [4.5, 1], [5.5, 0]], DUR);
const axisZ = [0, 0, 1];
const foot = s => ({ mode: 'floor', at: [FX, (s === 'left' ? -1 : 1) * FZ], floor: 0.006, heading: 90, pitch: 0, roll: 0,
  pole: [0.27, 0.99, (s === 'left' ? -1 : 1) * 0.12] });
const controls = build(DUR, {
  pelvis: [0, t => +(PY + PL * w(t)).toFixed(5), 0], hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[axisZ, t => +(TILT * w(t)).toFixed(4)]] },
  chest: { waist: [[axisZ, t => +(2.0 - WK * TILT * w(t)).toFixed(4)]] },
  hands: {
    left: { mode: 'fingertips', at: [0.057, -0.265], finger: [1, 0, -0.05], normal: [0, -1, 0], floor: 0, clear: 0.0185,
      relax: 0, poleUp: [0.35, 1.1, -0.1], elbowTwist: 45, upperArmTwist: 30 },
    right: { mode: 'fingertips', at: [0.057, 0.265], finger: [1, 0, 0.05], normal: [0, -1, 0], floor: 0, clear: 0.0178,
      relax: 0, poleUp: [-0.35, 1.1, -0.1], elbowTwist: -30, upperArmTwist: -30 },
  },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { tilt: w });
export default {
  id: 'h-supine-pelvic-tilt', name: '仰卧下背贴垫', nameEn: 'Supine Pelvic Tilt',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic',
    handPose: { left: 'palm-floor', right: 'palm-floor' } },
  timeline: { duration: DUR, tracks: controls.tracks }, pose: { base: controls.base, deltas: controls.deltas },
  highlight: { groups: ['abs', 'glutes'], side: 'both', pulseTrack: 'tilt', pulseBase: 0.25 },
  camera: { dir: [0.15, 0.25, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.12, k: 1, drift: 0, at: 3, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 525 },
  props: [{ type: 'mat', at: [0.01, 0, 0], size: [1.65, 0.78, 0.006] }],
  keyFrames: [0.25, 1.5, 3, 5.75], stillAt: 3,
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: [] },
};

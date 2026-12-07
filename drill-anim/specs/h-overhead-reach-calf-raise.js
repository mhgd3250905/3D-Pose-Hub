// h-overhead-reach-calf-raise 双臂上举提踵 (Overhead Reach Calf Raise) · fitness-b15 (2026-12-04, sandbox draft, Hark).
// Standing set-up from b14 h-standing-y-raise (narrow stance, file unchanged). Straight arms rise through the front to overhead
// (b14 overhead-reach arm: chest-frame 172 deg flexion, 8 deg out, palms facing), hold there; rise onto the balls of the feet
// (foot pitches 30 deg about the ball, as h-calf-raise: ankle slides forward 0.18(1-cos)), pause, lower slowly; twice; lower arms.
// Knees long (solver keeps 176 deg). Facing +Z, head +Y, body left = +X.
// Loop 11 s: 0.3 rest, 1.2 arms up, 2 x (1.2 rise, 1.0 hold, 1.4 lower, 0.4 rest), 1.2 arms down, 0.2 rest.
import { build, keys, armWrist, armDir, sg, r4, lerp, norm } from '../lib/home-anim.mjs';
const DUR = 11, FX = 0.11, TH = 30, TOE = 0.18;
const a = keys([[0, 0], [0.3, 0], [1.5, 1], [9.6, 1], [10.8, 0]], DUR);
const p = keys([[0, 0], [1.6, 0], [2.8, 1], [3.8, 1], [5.2, 0], [5.6, 0], [6.8, 1], [7.8, 1], [9.2, 0]], DUR);
const th = t => TH * p(t) * Math.PI / 180;
const az = t => TOE * (1 - Math.cos(th(t)));
const phi = t => 10 + 162 * a(t);
const psi = t => 14 - 6 * a(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => r4(norm(lerp([-sg(s), 0, 0], [-sg(s), 0, 0.0001], a(t)))),
  poleUp: t => r4(lerp([sg(s) * 0.35, 1.1, -0.2], [sg(s) * 0.6, 0.2, -1.0], a(t))) });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 + az(t) + 0.012 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: t => r4([FX, az(t)]), heading: 6, pitch: t => TH * p(t), poleLow: [0.3, 0.45, 1] },
    right: { mode: 'floor', at: t => r4([-FX, az(t)]), heading: -6, pitch: t => TH * p(t), poleLow: [-0.3, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 176, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 176, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { up: p });
export default {
  id: 'h-overhead-reach-calf-raise', name: '双臂上举提踵', nameEn: 'Overhead Reach Calf Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['calves', 'deltoids'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 },
  camera: { dir: [1, 0.12, 0.35], fit: ['head', 'leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 3.3, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.3,
  props: [],
  keyFrames: [0.1, 1.5, 3.3, 9.0],
  qa: { pins: [], jointPins: [{ j: 'leftToe', axes: 'xz' }, { j: 'rightToe', axes: 'xz' }], straight: [{ j: 'knee.left', min: 166 }, { j: 'knee.right', min: 166 }], allowContact: [] },
};

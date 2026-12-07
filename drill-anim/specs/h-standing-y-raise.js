// h-standing-y-raise 站姿 Y 字上举 (Standing Y Raise) · fitness-b14 (2026-12-04, sandbox draft, Hark).
// Standing set-up from the h-horse-stance base at its standing phase (b13/b14, file unchanged), feet narrowed to hip width, toes
// out 6 deg, knees soft-straight 176 deg. Both straight arms rise from the sides through the front to a Y overhead (about 30 deg
// out from vertical, palms facing in), hold, lower; twice. Trunk tall, no lean back.
// Facing +Z, head +Y, body left = +X. Loop 8 s: 0.4 rest, 2 x (1.2 up, 0.8 hold, 1.2 down, 0.4 rest), 0.4 rest.
import { build, keys, armWrist, armDir, sg, r4, lerp, norm } from '../lib/home-anim.mjs';
const DUR = 8, FX = 0.11;
const u = keys([[0, 0], [0.4, 0], [1.6, 1], [2.4, 1], [3.6, 0], [4.0, 0], [5.2, 1], [6.0, 1], [7.2, 0]], DUR);
const phi = t => 10 + 147 * u(t);
const psi = t => 14 + 22 * u(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => r4(norm(lerp([-sg(s), 0, 0], [-sg(s), 0, 0.0001], u(t)))),
  poleUp: t => r4(lerp([sg(s) * 0.35, 1.1, -0.2], [sg(s) * 0.6, 0.2, -1.0], u(t))) });
const P = build(DUR, {
  pelvis: [0, 0.95, 0.01],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 2]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 6, pitch: 0, poleLow: [0.3, 0.45, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -6, pitch: 0, poleLow: [-0.3, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 176, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: 176, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { raise: u });
export default {
  id: 'h-standing-y-raise', name: '站姿 Y 字上举', nameEn: 'Standing Y Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'raise', pulseBase: 0.3 },
  camera: { dir: [0.45, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 2.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 2.0,
  props: [],
  keyFrames: [0.2, 1.0, 2.0, 3.0],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};

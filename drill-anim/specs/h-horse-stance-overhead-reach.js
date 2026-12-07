// h-horse-stance-overhead-reach 马步双臂上举 (Horse Stance Overhead Reach) · fitness-b14 (2026-12-04, sandbox draft, Hark).
// Base = h-horse-stance (b1, file unchanged, set-up copied; same as b13 h-horse-stance-arm-opener): feet about twice shoulder width,
// toes out 20 deg, knees over the toes. Sit down with both straight arms rising forward to shoulder height; keep the squat and lift
// both straight arms overhead (palms facing in, shoulder width), hold, lower back to the front raise; twice; stand. The trunk does
// not lean back: the forward lean eases from 12 to 6 deg while the arms are up. Overhead arm = b13 side-bend overhead arm.
// Facing +Z, head +Y, body left = +X. Loop 11 s: 0.4 stand, 1.6 down, 0.4 settle, 2 x (1.0 up, 0.8 hold, 1.0 down, 0.4 rest),
// 1.6 up, 0.6 stand.
import { build, keys, armWrist, armDir, sg, r4, lerp, norm } from '../lib/home-anim.mjs';
const DUR = 11, FX = 0.34;
const p = keys([[0, 0], [0.4, 0], [2.0, 1], [8.8, 1], [10.4, 0]], DUR);
const op = keys([[0, 0], [2.4, 0], [3.4, 1], [4.2, 1], [5.2, 0], [5.6, 0], [6.6, 1], [7.4, 1], [8.4, 0]], DUR);
const knee = t => 177 - 93 * p(t);
const lean = t => 2 + 10 * p(t) - 6 * op(t);
const armW = t => 10 + 78 * p(t) + lean(t);
const phi = t => armW(t) + (172 - armW(t)) * op(t);
const psi = t => 6 + 8 * (1 - p(t)) + (8 - 6) * op(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => r4(norm(lerp([-sg(s), 0, 0], [-sg(s), 0, 0.0001], op(t)))),
  poleUp: t => r4(lerp([sg(s) * 0.35, 1.1, -0.2], [sg(s) * 0.6, 0.2, -1.0], op(t))) });
const P = build(DUR, {
  pelvis: t => r4([0, 0.95, 0.01 - 0.05 * p(t)]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], -2]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0.0], heading: 20, pitch: 0, poleLow: [0.75, 0.45, 1] },
    right: { mode: 'floor', at: [-FX, 0.0], heading: -20, pitch: 0, poleLow: [-0.75, 0.45, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: knee, weight: 10 }, { type: 'reach', limb: 'rightLeg', angle: knee, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { reach: op });
export default {
  id: 'h-horse-stance-overhead-reach', name: '马步双臂上举', nameEn: 'Horse Stance Overhead Reach',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'quadriceps', 'adductors'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  camera: { dir: [0.6, 0.2, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.12, k: 1, drift: 0, at: 3.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.8,
  props: [],
  keyFrames: [0.2, 2.2, 3.8, 9.8],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: [] },
};

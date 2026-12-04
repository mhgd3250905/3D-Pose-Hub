// h-chair-seated-overhead-reach 坐椅双臂上举 (Chair-Seated Overhead Reach) · fitness-b14 (2026-12-04, sandbox draft, Hark).
// Seated set-up copied from o-seated-sidebend-r3 (file unchanged): pelvis on the seat, chair 0.39 m, feet flat hip width, back tall.
// Arms hang beside the chair, rise forward to shoulder height (palms in), then lift straight overhead (palms facing in, shoulder
// width), hold, lower back to the front raise; twice; lower. Trunk stays upright (no lean back). Overhead arm = b13 side-bend /
// b14 h-horse-stance-overhead-reach. Base = b14 h-chair-seated-arm-opener.
// Facing +Z, head +Y, body left = +X. Loop 9 s: 0.3 rest, 1.0 raise, 0.3 settle, 2 x (1.0 up, 0.8 hold, 1.0 down, 0.4 rest),
// 0.8 lower, 0.2 rest.
import { build, keys, armWrist, armDir, sg, r4, lerp, norm } from '../lib/home-anim.mjs';
const DUR = 9;
const p = keys([[0, 0], [0.3, 0], [1.3, 1], [8.0, 1], [8.8, 0]], DUR);
const op = keys([[0, 0], [1.6, 0], [2.6, 1], [3.4, 1], [4.4, 0], [4.8, 0], [5.8, 1], [6.6, 1], [7.6, 0]], DUR);
const armW = t => 15 + 73 * p(t);
const phi = t => armW(t) + (172 - armW(t)) * op(t);
const psi = t => 6 + 19 * (1 - p(t)) + 2 * op(t);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => r4(norm(lerp([-sg(s), 0, 0], [-sg(s), 0, 0.0001], op(t)))),
  poleUp: t => r4(lerp([sg(s) * 0.35, 1.1, -0.2], [sg(s) * 0.6, 0.2, -1.0], op(t))) });
const P = build(DUR, {
  pelvis: [0, 0.52, 0.02], hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: { mode: 'floor', at: [0.14, 0.36], heading: 4, pitch: 0, pole: [0.14, 0.7, 1] }, right: { mode: 'floor', at: [-0.14, 0.36], heading: -4, pitch: 0, pole: [-0.14, 0.7, 1] } },
  constraints: [], solve: { vars: [], reg: {} },
}, { reach: op });
export default {
  id: 'h-chair-seated-overhead-reach', name: '坐椅双臂上举', nameEn: 'Chair-Seated Overhead Reach',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'reach', pulseBase: 0.3 },
  camera: { dir: [0.6, 0.2, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.9, drift: 0, at: 2.8, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 2.8,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.1, 1.4, 2.9, 8.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};

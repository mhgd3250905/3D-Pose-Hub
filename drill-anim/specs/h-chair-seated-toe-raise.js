// h-chair-seated-toe-raise 坐椅勾脚尖 (Chair-Seated Toe Raise) · fitness-b16 (2026-12-04, sandbox draft, Hark).
// Seated set-up = b15 h-chair-seated-hinge-reach (b14 chair-seated base, files unchanged): pelvis on the seat, chair 0.39 m, back tall,
// arms hanging relaxed beside the chair (straight elbows), feet flat about hip width. Both feet pull the toes up toward the shins
// about 30 deg, the heels stay planted (each foot pivots about its heel: the ankle point moves back as the foot tips); hold; lower.
// Twice. Facing +Z, head +Y, body left = +X. Loop 7 s: 0.3 rest, 2 x (1.0 up, 0.8 hold, 1.0 down, 0.4 rest), 0.3 rest.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 7, TOE = 30, HZ = 0.05, HY = 0.07;
const u = keys([[0, 0], [0.3, 0], [1.3, 1], [2.1, 1], [3.1, 0], [3.5, 0], [4.5, 1], [5.3, 1], [6.3, 0]], DUR);
const th = t => TOE * u(t) * Math.PI / 180;
// ankle z so the heel edge stays fixed while the toes rise (ankle 50 mm ahead of / 70 mm above the heel contact)
const az = t => +(0.36 + (HZ * Math.cos(th(t)) - HY * Math.sin(th(t)) - HZ)).toFixed(4);
const hand = s => ({ mode: 'free', frame: 'chest', wrist: r4(armWrist(s, 15, 25, 0.4842, 0)),
  finger: r4(armDir(s, 15, 25)), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const foot = s => ({ mode: 'floor', at: t => [sg(s) * 0.14, az(t)], heading: sg(s) * 4, pitch: t => +(-TOE * u(t)).toFixed(3), pole: [sg(s) * 0.14, 0.7, 1] });
const P = build(DUR, {
  pelvis: [0, 0.52, 0.02], hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 0]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { toe: u });
export default {
  id: 'h-chair-seated-toe-raise', name: '坐椅勾脚尖', nameEn: 'Chair-Seated Toe Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['tibialis'], side: 'both', pulseTrack: 'toe', pulseBase: 0.3 },
  camera: { dir: [1, 0.12, 0.45], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.9, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 1.7,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.1, 0.8, 1.7, 2.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};

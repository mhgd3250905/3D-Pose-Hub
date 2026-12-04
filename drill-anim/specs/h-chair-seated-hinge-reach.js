// h-chair-seated-hinge-reach 坐椅前倾直臂前伸 (Chair-Seated Hip Hinge Reach) · fitness-b15 (2026-12-04, sandbox draft, Hark).
// Seated set-up = b14 h-chair-seated-overhead-reach (o-seated-sidebend-r3 base, files unchanged): pelvis on the seat, chair 0.39 m,
// feet flat. The pelvis tips about the hip joints (root compensated, thighs stay on the seat). Arms rise forward to shoulder height (palms in); then hinge at the hips with a flat back about 30 deg forward while
// the straight arms stay level and reach forward; hold; return tall; twice; lower arms. No rounding: waist stays 0.
// Facing +Z, head +Y, body left = +X. Loop 9 s: 0.3 rest, 1.0 raise, 0.3 settle, 2 x (1.0 hinge, 0.8 hold, 1.0 up, 0.4 rest),
// 0.8 lower, 0.2 rest.
import { build, keys, armWrist, armDir, sg, r4 } from '../lib/home-anim.mjs';
const DUR = 9, LEAN = 30;
const p = keys([[0, 0], [0.3, 0], [1.3, 1], [8.0, 1], [8.8, 0]], DUR);
const h = keys([[0, 0], [1.6, 0], [2.6, 1], [3.4, 1], [4.4, 0], [4.8, 0], [5.8, 1], [6.6, 1], [7.6, 0]], DUR);
const lean = t => LEAN * h(t);
// Pelvis root moves so the hip joints stay put on the seat while the pelvis tips (hip joint 48 mm below, 5 mm behind the root).
const HY = -0.048, HZ = -0.005, rad = t => lean(t) * Math.PI / 180;
const pel = t => r4([0, 0.52 - 0.0034 * h(t) - (HY * Math.cos(rad(t)) - HZ * Math.sin(rad(t)) - HY), 0.02 - (HY * Math.sin(rad(t)) + HZ * Math.cos(rad(t)) - HZ)]);
const phi = t => 15 + 73 * p(t) + lean(t);
const psi = t => 6 + 19 * (1 - p(t));
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: [-sg(s), 0, 0], poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const P = build(DUR, {
  pelvis: pel, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: { mode: 'floor', at: [0.14, 0.36], heading: 4, pitch: 0, pole: [0.14, 0.7, 1] }, right: { mode: 'floor', at: [-0.14, 0.36], heading: -4, pitch: 0, pole: [-0.14, 0.7, 1] } },
  constraints: [], solve: { vars: [], reg: {} },
}, { hinge: h });
export default {
  id: 'h-chair-seated-hinge-reach', name: '坐椅前倾直臂前伸', nameEn: 'Chair-Seated Hip Hinge Reach',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['erectors', 'deltoids'], side: 'both', pulseTrack: 'hinge', pulseBase: 0.3 },
  camera: { dir: [1, 0.2, 0.3], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.9, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.0,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.1, 1.4, 3.0, 8.5],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};

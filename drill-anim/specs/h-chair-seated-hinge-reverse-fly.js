// h-chair-seated-hinge-reverse-fly 坐椅前倾直臂后展 (Chair-Seated Hinged Reverse Fly, bodyweight) · fitness-b15 (2026-12-04,
// sandbox draft, Hark). Seated set-up and hip-joint-compensated hinge = b15 h-chair-seated-hinge-reach (files unchanged): flat back
// hinges about 35 deg forward, arms hang straight down outside the knees (palms in); squeeze the shoulder blades and lift both
// straight arms out to the sides to just below shoulder level (palms turn down), hold, lower; twice; sit tall. Neck in line.
// Facing +Z, head +Y, body left = +X. Loop 10 s: 0.3 rest, 1.2 hinge, 0.3 settle, 2 x (1.0 open, 0.8 hold, 1.0 close, 0.4 rest),
// 1.2 sit up, 0.4 rest.
import { build, keys, armWrist, armDir, sg, r4, norm } from '../lib/home-anim.mjs';
const DUR = 10, LEAN = 35, A0 = 25, A1 = 80;
const h = keys([[0, 0], [0.3, 0], [1.5, 1], [8.4, 1], [9.6, 0]], DUR);
const op = keys([[0, 0], [1.8, 0], [2.8, 1], [3.6, 1], [4.6, 0], [5.0, 0], [6.0, 1], [6.8, 1], [7.8, 0]], DUR);
const lean = t => LEAN * h(t), L = t => lean(t) * Math.PI / 180;
const HY = -0.048, HZ = -0.005;
const pel = t => r4([0, 0.52 - 0.0040 * h(t) - (HY * Math.cos(L(t)) - HZ * Math.sin(L(t)) - HY), 0.02 - (HY * Math.sin(L(t)) + HZ * Math.cos(L(t)) - HZ)]);
const phi = t => 5 + lean(t);
const psi = t => A0 + (A1 - A0) * op(t);
// palm normal = medial tangent of the fly arc (palms in at the bottom, down at the top)
const nrm = (s, t) => { const a = psi(t) * Math.PI / 180, f = phi(t) * Math.PI / 180;
  return r4(norm([-sg(s) * Math.cos(a), -Math.sin(a) * Math.cos(f), Math.sin(a) * Math.sin(f)])); };
const hand = s => ({ mode: 'free', frame: 'chest', wrist: t => r4(armWrist(s, phi(t), psi(t), 0.4842, 0)),
  finger: t => r4(armDir(s, phi(t), psi(t))), normal: t => nrm(s, t), poleUp: [sg(s) * 0.35, 1.1, -0.2] });
const P = build(DUR, {
  pelvis: pel, hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: { mode: 'floor', at: [0.14, 0.36], heading: 4, pitch: 0, pole: [0.14, 0.7, 1] }, right: { mode: 'floor', at: [-0.14, 0.36], heading: -4, pitch: 0, pole: [-0.14, 0.7, 1] } },
  constraints: [], solve: { vars: [], reg: {} },
}, { fly: op });
export default {
  id: 'h-chair-seated-hinge-reverse-fly', name: '坐椅前倾直臂后展', nameEn: 'Chair-Seated Hinged Reverse Fly',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'trapezius'], side: 'both', pulseTrack: 'fly', pulseBase: 0.3 },
  camera: { dir: [0.5, 0.45, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.14, k: 0.9, drift: 0, at: 3.2, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 3.2,
  props: [{ type: 'chair', at: [0, 0, -0.03], yaw: 0, height: 0.3893762758292162, width: 0.44, depth: 0.42 }],
  keyFrames: [0.1, 1.7, 3.2, 9.0],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [], allowContact: [] },
};

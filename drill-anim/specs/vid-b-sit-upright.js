// vid-b-sit-upright 久坐坐姿·坐正（正确示范） (video clip library r2, 2026-12-01; tools/vid-library-r2). Not a training action:
// the RIGHT half of the B pair vid-b-sit-slouch-{wrong,right}. The WRONG half (vid-b-sit-slouch.js) is this file + ONE constant
// 'slouch' track, so both halves share feet, hands, chair, breathing, timing and camera; only the set point of the pelvis / spine /
// shoulders / head differs.
// Pose: sitting on the office chair (same chair, seat and feet as o-seated-catcow), pelvis upright (sitting on the sit bones, slight
// anterior tilt), lumbar curve kept, chest open, ears over the shoulders, palms resting on the thighs. Motion = one calm breath per
// 6 s loop (pelvis 2 mm, chest 1.5 deg, shoulders 5 mm, head 1 deg); every term is a whole-period cosine -> frame 180 == frame 0.
// Frame: head +Y, front +Z, body left +X.
import { build, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
export const DUR = 6;
const TAU = 2 * Math.PI;
export const inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;      // 0 at the loop start, 1 at mid-loop
export const hand = sg => ({ mode: 'free', frame: 'world', palmAt: [sg * 0.12, 0.61, 0.27], wrist: [sg * 0.12, 0.63, 0.21], finger: [0, -0.35, 1],
  normal: [0, -1, 0.05], pole: [sg * 0.55, 0.8, -0.2] });
const P = build(DUR, {
  pelvis: t => r4([0, 0.57 + 0.002 * inhale(t), 0.04]),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 5]] },
  chest: { waist: [[[1, 0, 0], t => +(-4 - 1.5 * inhale(t)).toFixed(3)]] },
  shoulders: { shift: t => r4([0, 0.005 * inhale(t), -0.004]) },
  hands: { left: hand(1), right: hand(-1) },
  feet: {
    left: { mode: 'floor', at: [0.13, 0.43], heading: 6, pitch: 0 },
    right: { mode: 'floor', at: [-0.13, 0.43], heading: -6, pitch: 0 },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { breath: inhale });
export const HEAD0 = 0;                                             // head flex (deg, + = chin down) of the upright set point
export default {
  id: 'vid-b-sit-upright', name: '久坐坐姿·坐正（正确示范）', nameEn: 'Desk Sitting - Upright (right)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(HEAD0 - 1 * inhale(t)).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, () => mix({ relax: 1 })), right: perFrame(DUR, () => mix({ relax: 1 })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'breath', pulseBase: 0.3 },
  camera: { dir: [1, 0.1, 0], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.16, k: 1, drift: 0, at: 0 },
  frame: { mode: 'fit', width: 560, height: 700, cx: 512, cy: 540 },
  stillAt: 0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'officeChair', at: [0, 0, 0.06], yaw: 0, seatY: 0.43 }],
  keyFrames: [0, 3],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handL|thighL', 'handR|thighR'] },
  vid: { library: 'vid-library-r2', pair: 'vid-b-sit-slouch', half: 'right', status: 'draft-sample', reviewed: false, releaseEligible: false },
};

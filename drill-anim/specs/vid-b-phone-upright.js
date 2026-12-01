// vid-b-phone-upright 坐着看手机·抬到眼前（正确示范） (video clip library r4, 2026-12-01; tools/vid-library-r4). Not a training action:
// the RIGHT half of the B pair vid-b-phone-neck-{wrong,right}. The WRONG half (vid-b-phone-neck.js) is this file + ONE constant 'neck'
// track, so chair, feet, breathing, thumb taps, timing and camera are identical; only the set point differs.
// No phone model yet (P1 prop gap, tools/vid-library-r2/PLAN.md): an EMPTY-HAND phone gesture - both hands together in front of the face
// as if holding a phone (palms toward the face, fingers up, 9 cm apart), the right thumb taps 3 times per loop.
// Pose: sitting on the office chair (chair, seat, feet and pelvis of vid-b-sit-upright), pelvis upright, chest open, ears over the
// shoulders, eyes level; the "phone" raised to eye level (palms ~1.10 m high, 30 cm in front). One calm breath per 6 s loop; every term
// is a whole-period wave / wrapping key -> frame 180 == frame 0. Frame: head +Y, front +Z, body left +X.
import { build, keys, r4 } from '../lib/home-anim.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
export const DUR = 6;
const TAU = 2 * Math.PI;
export const inhale = t => (1 - Math.cos(TAU * t / DUR)) / 2;
export const tap = keys([[0, 0], [0.8, 0], [1.0, 1], [1.3, 0], [2.4, 0], [2.6, 1], [2.9, 0], [3.9, 0], [4.1, 1], [4.4, 0]], DUR);
export const HANDS = {
  up: sg => ({ palmAt: [sg * 0.045, 1.10, 0.30], finger: [-sg * 0.25, 1, 0.12], normal: [-sg * 0.45, 0.1, -1], pole: [sg * 0.32, 0.72, 0.12] }),
  low: sg => ({ palmAt: [sg * 0.05, 0.80, 0.37], finger: [-sg * 0.2, 0.45, 1], normal: [-sg * 0.4, 1, -0.45], pole: [sg * 0.38, 0.72, 0.05] }),
};
const hand = sg => ({ mode: 'free', frame: 'world', ...HANDS.up(sg) });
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
const grip = mix({ relax: 0.5, hook: 0.5 });
export const gripAt = (side, t) => { const g = grip.slice(); if (side === 'right') { g[16] = +(g[16] + 22 * tap(t)).toFixed(2); g[18] = +(g[18] + 14 * tap(t)).toFixed(2); } return g; };
export const HEAD0 = 0;                                              // head flex (deg, + = chin down) of the upright set point
export default {
  id: 'vid-b-phone-upright', name: '坐着看手机·抬到眼前（正确示范）', nameEn: 'Phone at Eye Level, Seated (right)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(HEAD0 - 1 * inhale(t)).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, t => gripAt('left', t)), right: perFrame(DUR, t => gripAt('right', t)) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'breath', pulseBase: 0.3 },
  camera: { dir: [1, 0.1, 0], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.16, k: 1, drift: 0, at: 0 },
  frame: { mode: 'fit', width: 560, height: 700, cx: 512, cy: 540 },
  stillAt: 0,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'officeChair', at: [0, 0, 0.06], yaw: 0, seatY: 0.43 }],
  keyFrames: [0, 3],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }], allowContact: ['handL|handR'] },
  vid: { library: 'vid-library-r4', pair: 'vid-b-phone-neck', half: 'right', status: 'draft-sample', reviewed: false, releaseEligible: false },
};

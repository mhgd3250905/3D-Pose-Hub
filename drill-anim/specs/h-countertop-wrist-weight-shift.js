import {build, keys} from './_home-armfix-r1.mjs';

export const duration = 8;
export const tabletop = 0.86;
// Use the existing backless prop builder for a wide, hip-height worktop.
export const table = {
  type: 'chair', at: [0, 0, 0.530], yaw: 180, height: tabletop,
  width: 0.88, depth: 0.52, back: 0, colour: '#5a4f46', padColour: '#858075',
};

const shift = keys([[0, 0], [0.5, 0], [1.9, 1], [2.4, 1], [3.8, 0],
  [4.2, 0], [5.6, -1], [6.1, -1], [7.5, 0]], duration);
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [sign * 0.188, 0.890, 0.303],
  finger: [sign * 0.05, 0, 1], normal: [0, -1, 0], relax: 0,
  pole: [sign * 0.45, 0.96, -0.045],
});
const foot = sign => ({
  mode: 'floor', at: [sign * 0.185, -0.335], heading: sign * 5, pitch: 0,
  pole: [sign * 0.20, 0.50, 0.70],
});
const motion = build(duration, {
  pelvis: t => [0.088 * shift(t), 0.920, -0.163],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 29]] },
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: ['left', 'right'].map(side => ({ type: 'reach', limb: side + 'Arm', angle: 171, weight: 1 })),
  solve: { vars: ['py'], reg: { py: 320 }, iters: 25 },
}, { effort: t => Math.abs(shift(t)) });

export default {
  id: 'h-countertop-wrist-weight-shift',
  name: '扶稳台直臂左右移重', nameEn: 'Countertop Straight-Arm Weight Shift',
  sourceBatch: 'full-body-gaps-r2-batch2', fps: 30, size: 1080, alignClavicles: false, props: [table],
  highlight: { groups: ['forearms'], pulseTrack: 'effort', pulseBase: 0.42 },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  camera: { dir: [1, 0.26, 0.46], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis'],
    pad: 0.18, at: 1.95, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 850, cx: 512, cy: 518 }, stillAt: 1.95,
  keyFrames: [0, 0.5, 1.2, 1.9, 2.4, 3.8, 4.2, 4.9, 5.6, 6.1, 7.5, 8],
  qa: { pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })), allowContact: [] },
};

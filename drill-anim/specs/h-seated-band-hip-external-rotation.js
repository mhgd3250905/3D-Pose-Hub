import { build, keys, leg, restPtW, rotAbout, add, sub, mul, norm } from './_home-armfix-r1.mjs';

const duration = 8;
const effort = keys([[0, 0], [0.35, 0], [1.5, 1], [2.05, 1], [3.65, 0],
  [4.35, 0], [5.5, 1], [6.05, 1], [7.65, 0]], duration);
const hips = { up: [0, 1, 0], front: [0, 0, 1] };
const pelvis = [0, 0.602, -0.061];
const resting = leg('right', 88, 90, [[[0, 1, 0], -8]]);
const h = restPtW(hips, pelvis, resting.hip);
const k = restPtW(hips, pelvis, resting.knee);
const a = restPtW(hips, pelvis, resting.ankle);
const axis = norm(sub(k, h));
const angle = t => 22 * effort(t);
const ankle = t => rotAbout(a, k, axis, angle(t));
// The pole lies in the hip–knee–ankle plane, on the far side of the knee.
const pole = t => add(k, mul(sub(k, mul(add(h, ankle(t)), 0.5)), 2));
const thighHand = (side, wrist, pole) => ({
  mode: 'free', frame: 'world', wrist, finger: [0, -0.20, 1], normal: [0, -1, 0],
  pole, elbowTwist: side === 'right' ? -42 : 42, relax: 1,
});
const motion = build(duration, {
  pelvis, hips,
  hands: {
    left: thighHand('left', [0.141183, 0.648188, 0.185592], [0.41, 0.83, 0.09]),
    right: thighHand('right', [-0.127480, 0.676878, 0.188259], [-0.39, 0.83, 0.08]),
  },
  feet: {
    left: { mode: 'floor', at: [0.23, 0.335], heading: 8, pitch: 0, pole: [0.285, 0.85, 0.73] },
    right: { mode: 'free', frame: 'world', ankle, pole, thighTwist: angle,
      rot: [[[0, 1, 0], -8], [[1, 0, 0], -4], [axis, angle]] },
  },
  constraints: [], solve: { vars: [] },
}, { effort });

const chair = { type: 'chair', at: [0, 0, -0.076], width: 0.47, depth: 0.45, height: 0.452,
  colour: '#60584c', padColour: '#837565' };
const anchor = [-0.675, 0.213, a[2] + 0.018];
const props = [
  chair,
  { type: 'bandPost', at: [-0.710, 0, anchor[2]], height: 0.24, r: 0.031, tieY: anchor[1] },
  { type: 'anchor', name: 'lateral-low-anchor', at: anchor },
  { type: 'ankleStrap', side: 'right', name: 'working-ankle-cuff', toward: 'lateral-low-anchor',
    up: 0.117, width: 0.042, gap: 0.001 },
  { type: 'band', from: 'lateral-low-anchor', to: 'working-ankle-cuff', r: 0.0055, sag: 0, colour: '#b94d38' },
];

export default {
  id: 'h-seated-band-hip-external-rotation', name: '坐椅弹力带髋外旋',
  nameEn: 'Seated Resistance Band Hip External Rotation', sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false,
  v5: { groundShadow: false },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-abductors', 'glute-max'], side: 'right', pulseTrack: 'effort', pulseBase: 0.25 },
  camera: { dir: [-0.46, 0.36, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.25, at: 1.85, drift: 0, fitTimeline: true },
  stillAt: 1.85, keyFrames: [0, 0.35, 0.95, 1.85, 2.85, 3.65, 5.85, 7.65, 8],
  frame: { mode: 'fit', width: 880, height: 850, cx: 512, cy: 516 },
  props,
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: ['handL|thighL', 'handR|thighR'] },
};

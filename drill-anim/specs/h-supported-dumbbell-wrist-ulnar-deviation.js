import { build, keys, rot } from './_home-armfix-r1.mjs';

const duration = 8;
const effort = keys([[0, 0], [0.35, 0], [1.70, 1], [2.1, 1], [3.7, 0],
  [4.35, 0], [5.7, 1], [6.1, 1], [7.7, 0]], duration);
const side = [1, 0, 0];
const bend = t => 22 * effort(t);
const workHand = {
  mode: 'free', frame: 'world', wrist: [-0.212, 0.705, 0.445],
  finger: t => rot([0, -0.04, 1], side, bend(t)),
  normal: t => rot([1, -0.08, 0], side, bend(t)),
  pole: [-0.228, 0.456, 0.167], elbowTwist: 34, relax: 0,
};
const motion = build(duration, {
  pelvis: [0, 0.592, -0.047],
  hips: { up: [0, 1, 0], front: [0, 0, 1] },
  chest: { body: [[[1, 0, 0], 27]] },
  hands: {
    right: workHand,
    left: { mode: 'free', frame: 'world', wrist: [0.152456, 0.648851, 0.223819], finger: [0.01, -0.28, 1],
      normal: [0, -1, 0], pole: [0.427, 0.81, 0.04], elbowTwist: 42, relax: 1 },
  },
  feet: {
    left: { mode: 'floor', at: [0.18, 0.357], heading: 7, pitch: 0, pole: [0.195, 0.79, 0.70] },
    right: { mode: 'floor', at: [-0.174, 0.360], heading: -5, pitch: 0, pole: [-0.190, 0.79, 0.70] },
  },
  constraints: [], solve: { vars: [] },
}, { effort });

const chair = { type: 'chair', at: [0, 0, -0.082], width: 0.48, depth: 0.46, height: 0.446,
  colour: '#5d5147', padColour: '#8a7868' };
const tabletop = { type: 'wall', at: [-0.247, 0.6335, 0.400], size: [0.48, 0.038, 0.244],
  base: '#9b846a', rimK: 0.12 };
const tableLegs = [-0.451, -0.024].flatMap(x => [0.203, 0.385].map(z =>
  ({ type: 'wall', at: [x, 0, z], size: [0.029, 0.6335, 0.029], base: '#6f5b49', rimK: 0 })));

export default {
  id: 'h-supported-dumbbell-wrist-ulnar-deviation', name: '前臂支撑轻哑铃腕尺偏',
  nameEn: 'Supported Offset-Dumbbell Wrist Ulnar Deviation', sourceBatch: 'full-body-gaps-r3',
  fps: 30, size: 1080, alignClavicles: false,
  v5: { groundShadow: false, grip: { side: 'right', dumbbell: true } },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['forearms'], side: 'right', pulseTrack: 'effort', pulseBase: 0.35 },
  camera: { dir: [-0.93, 0.38, 0.65], fit: ['head', 'pelvis', 'rightElbow', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.18, at: 1.9, drift: 0, fitTimeline: true },
  stillAt: 1.9, keyFrames: [0, 0.35, 1.05, 1.9, 2.9, 3.7, 5.9, 7.7, 8],
  frame: { mode: 'fit', width: 880, height: 850, cx: 512, cy: 516 },
  props: [chair, tabletop, ...tableLegs],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['handL|thighL'] },
};

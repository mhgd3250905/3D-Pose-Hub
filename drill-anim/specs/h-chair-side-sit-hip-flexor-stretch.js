import { build, keys } from './_home-armfix-r1.mjs';

const DURATION = 6;
const opening = keys([[0, 0], [0.4, 0], [1.7, 1], [4.3, 1], [5.6, 0], [6, 0]], DURATION);
const chair = { type: 'chair', at: [-0.233, 0, -0.035], yaw: 90, height: 0.4385, width: 0.44, depth: 0.42, back: 0.42 };
const backrestTop = chair.height + 0.93 * chair.back;
const backrestX = chair.at[0] - chair.depth / 2 + 0.027;
const pose = build(DURATION, {
  pelvis: t => [0.008, 0.568, -0.039 + 0.046 * opening(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], -10]] },
  chest: {
    waist: [[[0, 0, 1], 10], [[1, 0, 0], t => 1.5 - opening(t)]],
  },
  hands: {
    left: {
      mode: 'free', frame: 'world', wrist: t => [0.257, 0.611, 0.083 + 0.046 * opening(t)],
      finger: [0, -0.96, 0.28], normal: [-1, 0, 0], pole: [0.4, 0.82, 0.03], relax: 1,
    },
    right: {
      mode: 'free', frame: 'world', palmAt: [backrestX, backrestTop + 0.00007, -0.087],
      finger: [0, -0.035, -1], normal: [0, -1, 0.035], pole: [-0.27, 1.01, 0.27], relax: 0,
    },
  },
  feet: {
    left: { mode: 'floor', at: [0.133, -0.514], heading: -3, pitch: 64, pole: [0.12, 0.13, -0.17] },
    right: { mode: 'floor', at: [-0.106, 0.396], heading: -3, pole: [-0.114, 0.51, 0.42] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { stretch: opening });

export default {
  id: 'h-chair-side-sit-hip-flexor-stretch',
  name: '侧坐椅边胯前拉伸',
  nameEn: 'Side-Seated Hip Flexor Stretch',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  alignClavicles: false,
  timeline: { duration: DURATION, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: ['hip-flexors'], side: 'left', pulseTrack: 'stretch', pulseBase: 0.4 },
  camera: {
    dir: [1, 0.15, 0.48],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.18, k: 1, drift: 0, at: 2.5, fitTimeline: true,
  },
  props: [chair],
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  stillAt: 2.5,
  keyFrames: [0, 1.05, 2.5, 4.95],
  qa: {
    pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'handR', when: 'always' }],
    allowContact: ['pelvis|chair-seat', 'thighR|chair-seat', 'handR|chair-backrest', 'toeL|floor'],
  },
};

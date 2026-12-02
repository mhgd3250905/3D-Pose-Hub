// Supine 90/90 hamstring stretch. The hands support the thigh while the knee opens.
import { build, keys, TH, SH } from './_home-armfix-r1.mjs';

const duration = 8;
const stretch = keys([[0, 0], [0.6, 0], [2.5, 1], [5.5, 1], [7.4, 0]], duration);
const radians = Math.PI / 180;
const thighFlexion = 104;
const hip = [-0.04759, 0.10647, -0.08154];
const knee = [hip[0] - TH * Math.cos(thighFlexion * radians),
  hip[1] + TH * Math.sin(thighFlexion * radians), hip[2]];
const shinAngle = t => (thighFlexion - (85 - 68 * stretch(t))) * radians;
const ankle = t => [knee[0] - SH * Math.cos(shinAngle(t)),
  knee[1] + SH * Math.sin(shinAngle(t)), knee[2]];
const palms = side => ({
  mode: 'free', frame: 'world',
  palmAt: [0.004, 0.360, side === 'left' ? -0.031 : -0.138],
  finger: [-0.7, 0.65, side === 'left' ? -0.35 : 0.35],
  normal: [0.45, -0.1, side === 'left' ? -0.89 : 0.89],
  pole: [0.22, 0.19, side === 'left' ? 0.26 : -0.35],
});
const animation = build(duration, {
  pelvis: [0, 0.111, 0],
  hips: { up: [1, 0, 0], front: [0, 1, 0] },
  hands: { left: palms('left'), right: palms('right') },
  feet: {
    left: { mode: 'floor', at: [-0.50, 0.10], heading: -90, pole: [-0.32, 0.60, 0.11] },
    right: { mode: 'free', frame: 'world', ankle, pole: knee,
      rot: [[[0, 1, 0], 90], [[0, 0, 1], t => 90 - shinAngle(t) / radians]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { stretch });

export default {
  id: 'h-supine-active-hamstring-stretch', name: '仰卧抱腿伸膝拉伸', nameEn: 'Supine Active Hamstring Stretch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: animation.tracks }, pose: { base: animation.base, deltas: animation.deltas },
  highlight: { groups: ['hamstrings'], side: 'right', pulseTrack: 'stretch', pulseBase: 0.35 },
  camera: { dir: [0.17, 0.38, -1], fit: ['head', 'leftToe', 'rightToe', 'rightKnee', 'rightAnkle', 'pelvis', 'leftPalm', 'rightPalm'], pad: 0.14, k: 1, drift: 0, at: 4 },
  props: [
    { type: 'mat', at: [0.02, 0, 0], size: [1.85, 0.72, 0.006] },
    { type: 'mat', at: [0.67, 0.019, 0], size: [0.22, 0.24, 0.019] },
  ],
  frame: { mode: 'fit', width: 840, cx: 512, cy: 520 }, stillAt: 4, keyFrames: [0, 1.55, 4, 6.45],
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: ['handL|thighR', 'handR|thighR'] },
};

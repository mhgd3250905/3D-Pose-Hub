import { build, DEG, keys, SH, TH } from './_home-armfix-r1.mjs';

const duration = 8;
const effort = keys([[0, 0], [0.55, 0], [2.20, 1], [4.15, 1], [7.35, 0]], duration);
const hip = [-0.04759, 0.10347, -0.08154];
const angle = t => (-0.9 + 75.9 * effort(t)) * DEG;
const kneeBend = 4 * DEG;
const knee = t => [hip[0] - TH * Math.cos(angle(t)), hip[1] + TH * Math.sin(angle(t)), hip[2]];
function ankle(t) {
  const [x, y, z] = knee(t);
  const shin = angle(t) - kneeBend;
  return [x - SH * Math.cos(shin), y + SH * Math.sin(shin), z];
}
function restingHand(sign) {
  return {
    mode: 'free', frame: 'world', wrist: [-0.055, 0.032, sign * 0.286],
    finger: [-0.98, 0, sign * 0.20], normal: [0, -1, 0], pole: [0.17, 0.036, sign * 0.40],
  };
}

const motion = build(duration, {
  pelvis: [0, 0.108, 0],
  hips: { up: [1, 0, 0], front: [0, 1, 0] },
  hands: { left: restingHand(1), right: restingHand(-1) },
  feet: {
    left: { mode: 'floor', at: [-0.870, 0.093], heading: -90, pitch: -82, pole: [-0.47, 0.95, 0.09] },
    right: { mode: 'free', frame: 'world', ankle, pole: knee,
      rot: [[[0, 1, 0], -90], [[0, 0, 1], t => -84 - angle(t) / DEG]] },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort });

export default {
  id: 'h-supine-active-straight-leg-raise',
  name: '仰卧主动直腿上抬',
  nameEn: 'Supine Active Straight-Leg Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['hip-flexors'], side: 'right', pulseTrack: 'effort', pulseBase: 0.25 },
  camera: { dir: [-0.20, 0.41, -1], fit: ['head', 'pelvis', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.17, k: 1, at: 3, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 },
  props: [],
  stillAt: 3, keyFrames: [0, 0.55, 1.45, 2.20, 3, 4.15, 5.75, 7.35, 8],
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: [] },
};

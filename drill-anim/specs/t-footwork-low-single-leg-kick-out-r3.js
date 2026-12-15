import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const duration = 8;
const kick = keys([
  [0, 0], [0.55, 0], [1.65, 1], [2.15, 1], [3.30, 0],
  [4.55, 0], [5.65, 1], [6.15, 1], [7.30, 0],
], duration);

const roll = {"left":[[0,-64.2],[21,-64.4],[42,-67.4],[51,-67.8],[70,-67.6],[90,-64.8],[98,-64.2],[139,-64.2],[165,-67.6],[184,-67.8],[193,-67.3],[214,-64.4],[240,-64.2]],"right":[[0,63.3],[21,63.5],[42,66.3],[51,66.8],[70,66.6],[90,63.9],[98,63.3],[139,63.4],[165,66.6],[184,66.8],[193,66.3],[214,63.5],[240,63.3]]};
function balanceArm(side) {
  const sign = sg(side);
  const flexion = t => 84 + 6 * kick(t);
  const abduction = side === 'left' ? 30 : 22;
  return {
    mode: 'free', frame: 'chest',
    elbowTwist: keys(roll[side].map(([frame, angle]) => [frame / 30, angle]), duration),
    wrist: t => armWrist(side, flexion(t), abduction, 0.450),
    finger: t => armDir(side, flexion(t), abduction),
    normal: [-sign, 0, 0], poleUp: [sign * 0.55, 1.06, -0.33],
  };
}

const motion = build(duration, {
  // Start and stay in a low stance on the left leg. The small weight shift counters the forward kick.
  pelvis: t => [0.120 + 0.006 * kick(t), 0.666, -0.166 - 0.008 * kick(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 32], [[0, 0, 1], -4]] },
  chest: { waist: [[[1, 0, 0], -7]] },
  hands: { left: balanceArm('left'), right: balanceArm('right') },
  feet: {
    left: { mode: 'floor', at: [0.120, 0], heading: 7, pitch: 0, pole: [0.071, 0.58, 0.88] },
    right: { mode: 'floor', at: t => [-0.078 - 0.009 * kick(t), 0.194 + 0.246 * kick(t)],
      heading: -9, pitch: t => -8 - 20 * kick(t), lift: t => 0.155 - 0.110 * kick(t),
      pole: [-0.17, 0.62, 1.03] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { kick });

export default {
  id: 't-footwork-low-single-leg-kick-out-r3', revisionOf: 't-footwork-low-single-leg-kick-out', alignBendPlanes: true, v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  name: '低位单腿前伸收腿',
  nameEn: 'Low Single-Leg Footwork Kick-Out',
  modelProfile: 'training-human-v2plus',
  fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-abductors'], side: 'left', pulseTrack: 'kick', pulseBase: 0.3 },
  camera: { dir: [-1.12, 0.23, 0.74], fit: ['head', 'pelvis', 'rightPalm', 'leftPalm', 'leftToe', 'rightToe'],
    pad: 0.15, k: 1, at: 1.82, drift: 0 },
  frame: { mode: 'fit', width: 760, cx: 512, cy: 526 },
  props: [],
  keyFrames: [0, 0.55, 1.05, 1.82, 2.72, 3.30, 4.55, 5.82, 7.30, 8],
  stillAt: 1.82,
  qa: { pins: [{ c: 'footL', when: 'always' }], allowContact: [] },
};


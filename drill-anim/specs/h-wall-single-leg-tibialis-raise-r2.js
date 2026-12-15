import { armDir, armWrist, build, DEG, keys, sg } from './_home-armfix-r1.mjs';

const duration = 8;
const lift = keys([
  [0, 0], [0.48, 0], [1.55, 1], [2.12, 1], [3.68, 0], [4.48, 0],
  [5.55, 1], [6.12, 1], [7.68, 0],
], duration);
const footPitch = t => 21 * lift(t);
const heelDepth = -0.045;
const heelBelowAnkle = -0.0815;
const advance = t => {
  const angle = footPitch(t) * DEG;
  return heelDepth * Math.cos(angle) - heelBelowAnkle * Math.sin(angle) - heelDepth;
};
const balanceHand = side => ({
  mode: 'free', frame: 'chest',
  wrist: armWrist(side, 8, 15, 0.465), finger: armDir(side, 8, 15),
  elbowTwist: -39.645 * sg(side), normal: [-sg(side), 0, 0.10], poleUp: [sg(side) * 0.46, 1.03, -0.40],
});

const motion = build(duration, {
  pelvis: [0.046, 0.932, 0.177],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -.5]] },
  hands: { left: balanceHand('left'), right: balanceHand('right') },
  feet: {
    left: { mode: 'floor', at: t => [0.112, 0.320 - advance(t)], heading: 0,
      pitch: t => -footPitch(t), pole: [0.146, 0.52, 0.84] },
    right: { mode: 'free', frame: 'world', ankle: [-0.118, 0.237, 0.224],
      rot: [[[1, 0, 0], 12]], pole: [-0.107, 0.55, 0.69] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 168 }],
  solve: { vars: ['py'], reg: { py: 0.1 } },
}, { lift });

export default {
  id: 'h-wall-single-leg-tibialis-raise-r2', revisionOf: 'h-wall-single-leg-tibialis-raise', alignBendPlanes: true, name: '靠墙单腿抬脚尖', nameEn: 'Wall Single-Leg Tibialis Raise',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['tibialis'], side: 'left', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [1, 0.15, 0.56], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.17, k: 1, at: 1.85, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 515 },
  props: [{ type: 'wall', at: [0.00, 0, 0.0615], yaw: 0, size: [0.86, 1.80, 0.12] }],
  stillAt: 1.85, keyFrames: [0, 0.48, 1.08, 1.55, 2.12, 2.95, 3.68, 4.48, 5.55, 6.12, 7.68, 8],
  qa: { pins: [], allowContact: [] },
};

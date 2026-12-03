import { armDir, armWrist, build, DEG, keys, sg } from './_home-armfix-r1.mjs';

const duration = 7.5;
const raise = keys([[0, 0], [0.5, 0], [1.7, 1], [3.7, 1], [6.7, 0]], duration);
const footDegrees = 23;
const ankleZ = 0.418;
const heelAtRest = { y: -0.083, z: -0.055 };
const wallFace = 0.0031;

function ankleDepth(time) {
  const angle = footDegrees * DEG * raise(time);
  const heelZ = heelAtRest.z * Math.cos(angle) - heelAtRest.y * Math.sin(angle);
  return ankleZ + heelAtRest.z - heelZ;
}

function relaxedHand(side) {
  return {
    mode: 'free', frame: 'chest',
    wrist: armWrist(side, 8, 12, 0.465),
    finger: armDir(side, 8, 12),
    normal: [-sg(side), 0, 0.10],
    poleUp: [sg(side) * 0.44, 1.04, -0.40],
  };
}

const motion = build(duration, {
  pelvis: [0.052, 0.909, 0.164],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], -8]] },
  hands: { left: relaxedHand('left'), right: relaxedHand('right') },
  feet: {
    left: {
      mode: 'floor', at: t => [0.129, ankleDepth(t)],
      heading: 0, pitch: t => -footDegrees * raise(t), pole: [0.147, 0.54, 0.85],
    },
    right: {
      mode: 'floor', at: [-0.154, 0.275],
      heading: 2, pitch: 46, pole: [-0.135, 0.53, 0.78],
    },
  },
}, { raise });

export default {
  id: 'h-wall-single-leg-tibialis-long-hold',
  name: '靠墙单腿抬脚尖长停',
  nameEn: 'Wall Single-Leg Tibialis Hold',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 17 },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['tibialis'], side: 'left', pulseTrack: 'raise', pulseBase: 0.25 },
  camera: {
    dir: [1, 0.13, 0.66],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.17, k: 1, at: 2.7, drift: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 930, cx: 515, cy: 515 },
  props: [{ type: 'wall', at: [0.0, 0, wallFace], yaw: 0, size: [0.94, 1.82, 0.12] }],
  stillAt: 2.7,
  keyFrames: [0, 0.5, 1.1, 1.7, 2.7, 3.7, 5.2, 6.7, 7.5],
  qa: { pins: [], allowContact: [] },
};

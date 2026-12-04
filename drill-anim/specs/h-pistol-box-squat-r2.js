// Right-leg demonstration. Keep the free heel high enough to read clearly from the main side view.
import {
  build, keys, add, sub, rot, norm, armWrist, armDir, REST,
} from './_home-armfix-r1.mjs';

const DURATION = 5;
const depth = keys([[0, 0], [3, 1], [4, 1], [5, 0]], DURATION);
const pitchAxis = [1, 0, 0];
const hipPitch = t => 5 + 25 * depth(t);
const pelvis = t => {
  const d = depth(t);
  return [-0.126, 0.947 - 0.312 * d, 0.025 - 0.179 * d];
};
const freeHip = t => add(pelvis(t), rot(sub(REST.hip('left'), REST.pelvis), pitchAxis, hipPitch(t)));
const freeAnkle = t => {
  const [hx, hy, hz] = freeHip(t);
  const y = 0.227 + 0.071 * depth(t);
  const x = hx + 0.047;
  const length = 0.826;
  return [x, y, hz + Math.sqrt(length ** 2 - (y - hy) ** 2 - (x - hx) ** 2)];
};
const reach = side => ({
  mode: 'free',
  frame: 'chest',
  wrist: t => armWrist(side, 61 + 30 * depth(t), 12, 0.447),
  finger: t => norm(armDir(side, 61 + 30 * depth(t), 12)),
  normal: [0, -1, 0],
  poleUp: [side === 'left' ? 0.45 : -0.45, 1.12, -0.04],
});
const pose = build(DURATION, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, hipPitch]] },
  chest: { waist: [[pitchAxis, t => -2 - 6 * depth(t)]] },
  hands: { left: reach('left'), right: reach('right') },
  feet: {
    left: {
      mode: 'free', frame: 'world', ankle: freeAnkle,
      rot: [[pitchAxis, t => -13 - 6 * depth(t)]],
      pole: [-0.028, 0.88, 0.74],
    },
    right: {
      mode: 'floor', at: [-0.147, 0.052], heading: -1,
      pole: t => {
        const d = depth(t);
        return [0.15 - 0.19 * d - 0.08 * Math.sin(Math.PI * d), 0.54, 0.9];
      },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { load: depth });

export default {
  id: 'h-pistol-box-squat',
  name: '单腿坐椅站起',
  nameEn: 'Single-Leg Box Squat to Chair',
  modelProfile: 'training-human-v3-armfix',
  alignClavicles: false,
  fps: 30,
  timeline: { duration: DURATION, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-abductors'], side: 'right', pulseTrack: 'load', pulseBase: 0.37 },
  camera: {
    dir: [1, 0.055, 0.045],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.215, k: 1, drift: 0, at: 3, fitTimeline: true,
  },
  props: [{ type: 'chair', at: [-0.13, 0, -0.317], yaw: 0, height: 0.47868, width: 0.46, depth: 0.43 }],
  stillAt: 3,
  keyFrames: [0, 1.5, 3, 4.5],
};

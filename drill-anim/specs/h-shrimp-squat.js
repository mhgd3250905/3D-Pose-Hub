// Right-leg demonstration. The left hand follows the left instep throughout.
import {
  build, keys, add, sub, mul, norm, rot, REST, TH, SH, armWrist, armDir,
} from './_home-armfix-r1.mjs';

const DURATION = 4;
const depth = keys([[0, 0], [3, 1], [4, 0]], DURATION);
const pitchAxis = [1, 0, 0];
const turnAxis = [0, 1, 0];
const hipPitch = t => 4 + 22 * depth(t);
const pelvis = t => {
  const d = depth(t);
  return [-0.162, 0.947 - 0.447 * d, 0.032 - 0.084 * d];
};
const freeHip = t => add(pelvis(t), rot(sub(REST.hip('left'), REST.pelvis), pitchAxis, hipPitch(t)));
const freeKnee = t => {
  const d = depth(t);
  return add(freeHip(t), mul(norm([0.14 + 0.10 * d, -1, -0.19 + 0.18 * d]), TH));
};
const freeAnkle = t => {
  const d = depth(t);
  return add(freeKnee(t), mul(norm([0.12 + 0.035 * d, 1, -0.36 + 0.03 * d]), SH));
};
const footPitch = t => -75 - 5 * depth(t);
const footVector = (t, offset) => rot(offset, pitchAxis, footPitch(t));
const gripCenter = t => add(freeAnkle(t), footVector(t, [0.011, -0.004, 0.089]));
const gripFinger = t => footVector(t, rot(norm([-1, 0, 0.13]), turnAxis, -5));
const gripNormal = t => footVector(t, [0, -1, 0]);
const gripWrist = t => sub(gripCenter(t), add(mul(gripFinger(t), 0.085), mul(gripNormal(t), 0.038)));

const pose = build(DURATION, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, hipPitch]] },
  chest: { waist: [[pitchAxis, t => -3 - 8 * depth(t)], [turnAxis, t => 3 + 15 * depth(t)]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', wrist: gripWrist, finger: gripFinger, normal: gripNormal,
      pole: t => [0.45, pelvis(t)[1] + 0.04, pelvis(t)[2] - 0.27],
    },
    right: {
      mode: 'free', frame: 'chest',
      wrist: t => armWrist('right', 60 + 24 * depth(t), 11, 0.46),
      finger: t => armDir('right', 60 + 24 * depth(t), 11),
      normal: [0, -1, 0],
      poleUp: [-0.46, 1.13, -0.03],
    },
  },
  feet: {
    left: {
      mode: 'free', frame: 'world', ankle: freeAnkle, rot: [[pitchAxis, footPitch]],
      pole: freeKnee,
    },
    right: {
      mode: 'floor', at: [-0.164, 0.035], heading: -1,
      pole: t => {
        const d = depth(t);
        return [0.195 - 0.265 * d - 0.125 * Math.sin(Math.PI * d), 0.52, 0.9];
      },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { load: depth });

export default {
  id: 'h-shrimp-squat',
  name: '虾式单腿蹲',
  nameEn: 'Shrimp Squat',
  modelProfile: 'training-human-v3-armfix',
  alignClavicles: false,
  fps: 30,
  timeline: { duration: DURATION, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'right', pulseTrack: 'load', pulseBase: 0.37 },
  camera: {
    dir: [1, 0.15, 0.36],
    fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.17, k: 1, drift: 0, at: 3, fitTimeline: true,
  },
  v5: { grip: { side: 'left', dumbbell: false, r: 0.031, cy: -0.038 } },
  stillAt: 3,
  keyFrames: [0, 1.5, 3, 3.5],
};

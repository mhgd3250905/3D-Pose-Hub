import { armWrist, build, DEG, leg, sg } from './_home-armfix-r1.mjs';

const duration = 6;
const period = 2;
const neutralHip = -12;
const lowerFlex = 5;
const upperFlex = 40;
const rockerAmplitude = 12;
const hipFlexion = 13;
const kneeFlexion = 4;
const rollingRadius = 0.22;
const rock = time => -rockerAmplitude * Math.cos(time / period * 2 * Math.PI);
const rockPhase = time => (1 - Math.cos(time / period * 2 * Math.PI)) / 2;
const worldX = [1, 0, 0];

// Heel and knee follow the pelvis through each roll with the same hollow shape.
function foot(side) {
  const { ankle } = leg(side, hipFlexion, kneeFlexion);
  return {
    mode: 'free', frame: 'hips', ankle,
    rot: [[worldX, -hipFlexion + kneeFlexion]],
    poleLow: [sg(side) * 0.085, 0.535, 0.55],
  };
}

// Reach from the shoulder toward both ears with palms turned slightly inward.
function hand(side) {
  const s = sg(side);
  return {
    mode: 'free', frame: 'chest',
    wrist: armWrist(side, 167, 3, 0.484),
    finger: [0, 1, 0.21],
    normal: [-s * 0.55, -0.17, 0.84],
    poleUp: [s * 0.54, 1.64, 0.32],
    upperArmTwist: -s * 35, relax: 0.17,
  };
}

// Visible lower-back contour correction from the mat-contact mesh.
const lumbarOffsetMm = [
  10.901, 10.953, 11.098, 11.192, 11.183, 11.184, 11.203, 11.249, 11.33, 11.456, 11.636,
  11.78, 11.3, 10.82, 10.364, 9.966, 9.631, 9.365, 9.166, 9.03, 8.954,
  8.929, 8.948, 8.998, 9.071, 9.154, 9.238, 9.314, 9.374, 9.413, 9.426,
];
function matHeight(time) {
  const cycleFrame = time / period * 60;
  const cycle = cycleFrame % 60;
  const phase = cycle <= 30 ? cycle : 60 - cycle;
  const from = Math.floor(phase);
  const to = Math.min(from + 1, lumbarOffsetMm.length - 1);
  const blend = phase - from;
  const offset = lumbarOffsetMm[from] + (lumbarOffsetMm[to] - lumbarOffsetMm[from]) * blend;
  return 0.145 - offset / 1000;
}

const controls = build(duration, {
  pelvis: time => [0, matHeight(time), rollingRadius * rock(time) * DEG],
  hips: { up: [0, 0, -1], front: [0, 1, 0], rot: [[worldX, time => neutralHip + rock(time)]] },
  chest: { body: [[worldX, lowerFlex]], waist: [[worldX, upperFlex]] },
  feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') },
}, { rock: rockPhase });

export default {
  id: 't-hollow-rock',
  name: '空心体摇摆', nameEn: 'Hollow Body Rock',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false },
  timeline: { duration, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: {
    dir: [1, 0.30, 0.20], fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee',
      'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.13, k: 1, at: 0.5, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 930, height: 780, cx: 512, cy: 550 },
  props: [{ type: 'mat', at: [0, 0, 0], yaw: 90, size: [2.20, 0.70, 0.006] }],
  highlight: { groups: ['abs'], side: 'both', pulseTrack: 'rock', pulseBase: 0.24 },
  keyFrames: [0, 0.4, 0.65, 1, 1.5, 2, 3, 4, 5],
  stillAt: 0,
  qa: {
    pins: [],
    hollowRock: { planeY: 0, cycleSeconds: period, fullRepetitions: 3 },
  },
};


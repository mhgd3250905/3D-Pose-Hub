import { armWrist, build, DEG, leg, sg } from './_home-armfix-r1.mjs';

const duration = 6;
const period = 2;
const neutralRockPitch = -12;
const rockerAmplitude = 12;
const hipFlexion = 13;
const kneeFlexion = 4;
const rollingRadius = 0.22;
const rock = time => -rockerAmplitude * Math.cos(time / period * 2 * Math.PI);
const rockPhase = time => (1 - Math.cos(time / period * 2 * Math.PI)) / 2;
const worldX = [1, 0, 0];
// Each column is the shoulder-low position, mid-rock and shoulder-high position.
// Match the change in support under the pelvis and lumbar spine while the chest curls up.
const pelvisRoll = [-20, -17, -16];
const lumbarRoll = [7, 8, 9];
const thoracicCurl = [39, 43, 47];
const pelvisHeight = [0.12682, 0.12265, 0.12186];

function throughMidpoint([start, middle, end], time) {
  const u = rockPhase(time);
  const linear = start + (end - start) * u;
  return linear + 4 * u * (1 - u) * (middle - (start + end) / 2);
}

const hipPitch = time => throughMidpoint(pelvisRoll, time);
const lumbarPitch = time => throughMidpoint(lumbarRoll, time);
const chestPitch = time => throughMidpoint(thoracicCurl, time);
const thighPitch = time => hipFlexion + hipPitch(time) - neutralRockPitch - rock(time);

// Trade heel height for shoulder height while the pelvis stays tucked.
function foot(side) {
  return {
    mode: 'free', frame: 'hips',
    ankle: time => leg(side, thighPitch(time), kneeFlexion).ankle,
    rot: [[worldX, time => -thighPitch(time) + kneeFlexion]],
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

const controls = build(duration, {
  pelvis: time => [0, throughMidpoint(pelvisHeight, time), rollingRadius * rock(time) * DEG],
  hips: { up: [0, 0, -1], front: [0, 1, 0], rot: [[worldX, hipPitch]] },
  chest: {
    body: [[worldX, time => lumbarPitch(time) - hipPitch(time)]],
    waist: [[worldX, time => chestPitch(time) - lumbarPitch(time)]],
  },
  feet: { left: foot('left'), right: foot('right') },
  hands: { left: hand('left'), right: hand('right') },
}, { rock: rockPhase });

export default {
  id: 't-hollow-rock',
  name: '空心体摇摆', nameEn: 'Hollow Body Rock',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { groundShadow: false, segmentedSpine: true, segmentedSpineAnchor: 'rig' },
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

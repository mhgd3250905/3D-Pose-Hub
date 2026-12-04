import { armDir, armWrist, build, DEG, keys, REST, rot, SH, sg, sub, TH } from './_home-armfix-r1.mjs';

const duration = 5;
const supportX = -0.105;
const pitchAxis = [1, 0, 0];
const hinge = keys([[0, 0], [1, 1], [2, 0]], duration);
const rise = keys([[0, 0], [2, 0], [3, 1]], duration);
const pitch = t => 19 * rise(t);
const hipsPitch = t => 8 * hinge(t);

// The two distal sole landmarks come from the V5 outsole. Rotate the support
// foot about its forefoot and keep the lowest of the three landmarks at floor
// height throughout the roll. Positive foot pitch raises the heel.
const forefoot = [0, -0.0823, 0.2254];
const sole = [[0, -0.0838, -0.045], [0, -0.0838, 0.219], forefoot];
function supportAnkle(t) {
  const angle = pitch(t);
  const contactY = Math.min(...sole.map(point => rot(point, pitchAxis, angle)[1]));
  return [supportX, 0.0006 - contactY, 0.145 - rot(forefoot, pitchAxis, angle)[2]];
}

// Keep the torso centered over the support leg. During the hinge the pelvis
// shifts back against the forward motion of the torso. At the top it travels
// forward toward the fixed forefoot. Knee flexion stays positive throughout.
function pelvis(t) {
  const ankle = supportAnkle(t);
  const flexion = (11 + 8 * hinge(t) - 4 * rise(t)) * DEG;
  const hipOffset = rot(sub(REST.hip('right'), REST.pelvis), pitchAxis, hipsPitch(t));
  const z = ankle[2] + 0.075 - 0.155 * hinge(t) + 0.070 * rise(t);
  const dx = hipOffset[0];
  const dz = z + hipOffset[2] - ankle[2];
  const lengthSquared = TH ** 2 + SH ** 2 + 2 * TH * SH * Math.cos(flexion);
  return [supportX, ankle[1] - hipOffset[1] + Math.sqrt(lengthSquared - dx ** 2 - dz ** 2), z];
}

function arm(side) {
  const angle = t => 4 - 49 * hinge(t) + 164 * rise(t);
  return {
    mode: 'free', frame: 'chest', relax: 0.8,
    wrist: t => armWrist(side, angle(t), 12, 0.473),
    finger: t => armDir(side, angle(t), 12),
    normal: [-sg(side), 0, 0], poleUp: [sg(side) * 0.50, 1.08, 0.05],
  };
}

const motion = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[pitchAxis, hipsPitch]] },
  chest: { waist: [[pitchAxis, t => 16 * hinge(t)]] },
  hands: { left: arm('left'), right: arm('right') },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: supportAnkle,
      rot: [[pitchAxis, pitch]], pole: t => [supportX - 0.025, 0.56, supportAnkle(t)[2] + 0.65] },
    left: { mode: 'free', frame: 'world',
      ankle: t => [0.075, supportAnkle(t)[1] + 0.14 + 0.065 * hinge(t),
        supportAnkle(t)[2] - 0.16 - 0.28 * hinge(t)],
      rot: [[[0, 1, 0], 7], [pitchAxis, 7]], pole: [0.075, 0.52, 0.68] },
  },
  constraints: [], solve: { vars: [] },
}, { hinge, rise });

export default {
  id: 'h-flyer-calf-raise', name: '单腿前倾举臂提踵',
  nameEn: 'Single-Leg Hinge to Overhead Calf Raise', sourceBatch: 'fitness-b2',
  fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { groundShadow: false },
  timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['calves'], side: 'right', pulseTrack: 'rise', pulseBase: 0.28 },
  camera: { dir: [-1, 0.11, 0.15], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe',
    'rightToe', 'leftKnee', 'rightKnee'], pad: 0.23, at: 3, k: 1, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, height: 900, cx: 512, cy: 512 },
  stillAt: 3, keyFrames: [0, 1, 2, 3, 4.25, 5], props: [],
  qa: { pins: [], allowContact: [] },
};

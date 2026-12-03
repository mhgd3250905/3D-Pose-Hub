import { armDir, armWrist, build, leg, sg } from './_home-armfix-r1.mjs';

const duration = 6;
// Keep the pelvis tucked as the chest curls off the mat.
const hipPitch = -17.25;
const lowerSpinePitch = 7.25;
const upperSpinePitch = 40;
const pelvisY = 0.12245;
const axisX = [1, 0, 0];
// Near-horizontal forward reach, with the fingers and palms clear of the mat.
const reachAngle = upperSpinePitch + 2;
const sideSpread = 13;
const pulse = time => Math.cos(2 * Math.PI * time / 2);
const thighAngle = (side, time) => hipPitch + 12 + sg(side) * 14 * pulse(time);
const feet = side => ({
  mode: 'free', frame: 'hips',
  ankle: time => {
    const { ankle } = leg(side, thighAngle(side, time), 3);
    ankle[0] += sg(side) * 0.024;
    return ankle;
  },
  rot: [[axisX, time => -thighAngle(side,time) + 8]],
  poleLow: [sg(side) * 0.117, 0.57, 0.52],
});
const hand = side => ({
  mode: 'free', frame: 'chest',
  wrist: armWrist(side, reachAngle, sideSpread, 0.477),
  finger: armDir(side, reachAngle, sideSpread),
  normal: [-sg(side), 0, 0.22],
  poleUp: [sg(side) * 0.44, 1.162, 0.25],
});
const motion = build(duration, {
  pelvis: [0, pelvisY, 0],
  hips: { up: [0, 0, -1], front: [0, 1, 0], rot: [[axisX, hipPitch]] },
  chest: { body: [[axisX, lowerSpinePitch - hipPitch]], waist: [[axisX, upperSpinePitch - lowerSpinePitch]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: feet('left'), right: feet('right') },
}, { effort: time => 0.78 + 0.22 * pulse(time) ** 2 });

export default {
  id: 't-hollow-flutter-kick',
  name: '空心体剪刀腿',
  nameEn: 'Hollow Body Flutter Kicks',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: 12, scapulaShift: true, groundShadow: false, segmentedSpine: true, segmentedSpineAnchor: 'rig' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'effort', pulseBase: 0.4 },
  camera: {
    dir: [1, 0.38, 0.44],
    fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'],
    pad: 0.16, k: 1, at: 1, drift: 0, orbitDegrees: 0, frontSweepDegrees: 0, fitTimeline: true,
  },
  frame: { mode: 'fit', width: 900, height: 820, cx: 512, cy: 550 },
  props: [{ type: 'mat', at: [0, 0, 0.05], size: [2.0, 0.76, 0.006], yaw: 90 }],
  stillAt: 1,
  keyFrames: [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 6],
  qa: { pins: [], straight: [{j:'knee.left',min:168},{j:'knee.right',min:168}], allowContact: [] },
};

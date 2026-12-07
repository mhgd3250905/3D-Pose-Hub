import { build, FA, keys, REST, restPtW, UA } from './_home-armfix-r1.mjs';

const duration = 6;
const reach = keys([[0, 0], [2, 1], [3, 1], [5, 0]], duration);
const pelvis = [0.405, 0.176, 0];
const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -16.4]] };
const floorNormal = [0, -1, 0];
const towelThickness = 0.007;

// Fix the left elbow outside the shoulder and the wrist just inward of it.
// Resolve the remaining depth from the fixed upper/forearm segment lengths.
const leftShoulder = restPtW(hips, pelvis, REST.shoulder('left'));
const elbowY = 0.052;
const elbowOut = 0.048;
const supportElbow = [leftShoulder[0] + Math.sqrt(UA ** 2 - (leftShoulder[1] - elbowY) ** 2 - elbowOut ** 2),
  elbowY, leftShoulder[2] + elbowOut];
const wristY = 0.0304;
const wristIn = 0.023;
const supportWrist = [supportElbow[0] - Math.sqrt(FA ** 2 - (elbowY - wristY) ** 2 - wristIn ** 2),
  wristY, supportElbow[2] - wristIn];
const motion = build(duration, {
  pelvis, hips,
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: supportWrist, pole: supportElbow,
      finger: [-0.99, 0, -0.035], normal: floorNormal },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: time => [-0.171 - 0.206 * reach(time), 0.0365, -0.186],
      pole: [-0.012, 0.115, -0.325], finger: [-1, 0, 0], normal: floorNormal },
  },
  feet: {
    left: { mode: 'floor', at: [1.2201, 0.096], heading: -90, pitch: 62, pole: [0.830, 0.057, 0.099] },
    right: { mode: 'floor', at: [1.2201, -0.096], heading: -90, pitch: 62, pole: [0.830, 0.057, -0.099] },
  },
}, { reach });

const fit = ['head', 'pelvis', 'leftElbow', 'rightElbow', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe'];
export default {
  id: 'h-kneeling-forearm-plank-towel-reach',
  name: '跪姿前臂撑滑巾前伸',
  nameEn: 'Kneeling Forearm Plank Towel Reach',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{
    type: 'mat', name: 'reach-towel', required: true, size: [0.208, 0.138, towelThickness],
    follow: [{ bone: 'rightHand' }], offset: [-0.082, 0, 0.005], fixY: towelThickness + 0.0001,
    colour: '#729bb4', edgeColour: '#a2c0d0',
  }],
  highlight: { groups: ['abs', 'obliques'], side: 'both', pulseTrack: 'reach', pulseBase: 0.35 },
  camera: { dir: [-0.57, 0.31, -1], fit, pad: 0.16, fitTimeline: true, at: 2.5 },
  frame: { mode: 'fit', width: 900, height: 715, cx: 509, cy: 526 },
  stillAt: 2.5, keyFrames: [0, 1, 2.5, 4],
  qa: {
    pins: ['handL', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    jointPins: ['leftKnee', 'rightKnee', 'leftElbow', 'pelvis', 'shoulderCenter'].map(j => ({ j })),
    allowContact: ['kneeL|floor', 'kneeR|floor', 'forearmL|floor', 'handL|floor', 'footL|floor', 'footR|floor', 'handR|towel', 'towel|floor'],
  },
};

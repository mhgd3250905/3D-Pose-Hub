import { build, keys } from '../lib/home-anim.mjs';

const duration = 6;
const topHeight = 0.84615;
const bottomHeight = 0.548;
const pelvisX = 0.025;
const pelvisDepth = 0.650;
const rearAnkleTop = 0.455;
const rearAnkleBottom = 0.274;
const rearAnkleDepth = 0.0290;
const rearShoePitch = 82;
const descent = keys([[0, 0], [3, 1], [4, 1]], duration);
const height = time => topHeight + (bottomHeight - topHeight) * descent(time);

function closeHand(side) {
  const sign = side === 'left' ? 1 : -1;
  return {
    mode: 'free', frame: 'chest',
    wrist: [sign * 0.0345, 1.235, 0.239],
    finger: [0, 1, 0], normal: [-sign, 0, 0], relax: 0,
    poleUp: [sign * 0.39, 1.12, 0.12],
  };
}

const motion = build(duration, {
  pelvis: time => [pelvisX, height(time), pelvisDepth],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 8]] },
  chest: { waist: [[[1, 0, 0], -3]] },
  hands: { left: closeHand('left'), right: closeHand('right') },
  feet: {
    left: {
      mode: 'floor', at: [pelvisX + 0.081543, 1.0486], heading: 0, pitch: 0,
      pole: time => [pelvisX + 0.081543, height(time) - 0.34, 1.36],
    },
    // The laces face the wall, the toe box clears it, and the ankle
    // changes only its height during the descent and rise.
    right: {
      mode: 'free', frame: 'world',
      ankle: time => [-0.112, rearAnkleTop + (rearAnkleBottom - rearAnkleTop) * descent(time), rearAnkleDepth],
      rot: [[[1, 0, 0], rearShoePitch], [[0, 1, 0], 180]],
      pole: [-0.089, 0.03, 0.57],
    },
  },
}, { descent });

const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee'];
export default {
  id: 'h-wall-rear-foot-split-squat', name: '后脚背抵墙分腿蹲', nameEn: 'Rear Foot Wall Split Squat',
  sourceBatch: 'fitness-r14-wallsplit', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'wall', at: [-0.10, 0, 0], yaw: 0, size: [0.96, 1.36, 0.065], base: '#adbdc7', rimK: 0 }],
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  highlight: { groups: ['quadriceps', 'glute-max'], side: 'left', pulseTrack: 'descent', pulseBase: 0.46 },
  camera: { dir: [-1, 0.19, 0.52], fit, pad: 0.15, fitTimeline: true, at: 3.5 },
  frame: { mode: 'fit', width: 860, height: 880, cx: 520, cy: 520 },
  stillAt: 3.5, keyFrames: [0, 1.5, 3.5, 5],
  qa: {
    pins: [{ c: 'footL', when: 'always' }],
    jointPins: [{ j: 'rightAnkle', axes: 'xz' }],
    allowContact: ['footR|wall', 'footL|floor'],
  },
};

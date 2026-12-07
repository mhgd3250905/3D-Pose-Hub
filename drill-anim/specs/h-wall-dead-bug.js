import { build, keys } from '../lib/home-anim.mjs';
import { DEG } from '../lib/ss-geo.mjs';

const duration = 8;
const pelvisY = 0.11085;
const pelvisPitch = 24;
const wallX = -0.8897;
const wristY = 0.258;
const wristX = -0.8597;
const thighLength = 0.409740;
const shinLength = 0.416773;
// Armfix-r2 hip offsets rotated with the pelvis before building the sagittal leg arcs.
const hipAlong = 0.0475906;
const hipUp = -0.0045324;
const hipX = hipAlong * Math.cos(pelvisPitch * DEG) - hipUp * Math.sin(pelvisPitch * DEG);
const hipY = pelvisY + hipAlong * Math.sin(pelvisPitch * DEG) + hipUp * Math.cos(pelvisPitch * DEG);
const hipHalfWidth = 0.081543;
const leftReach = keys([[0, 0], [1.5, 1], [2.5, 1], [4, 0]], duration);
const rightReach = keys([[0, 0], [4, 0], [5.5, 1], [6.5, 1]], duration);
const sideSign = side => side === 'left' ? -1 : 1;

// Local +Z of the wall faces +X. Each palm pins to a single world point
// with fingers up, a shallow upward forearm, and a soft elbow.
const hand = side => {
  const sign = sideSign(side);
  return {
    mode: 'free', frame: 'world', wrist: [wristX - (side === 'right' ? 0.0006 : 0), wristY, sign * 0.204],
    finger: [0, 1, 0], normal: [-1, 0, 0], relax: 0,
    pole: [-0.61, 0.13, sign * 0.36],
    upperArmTwist: sign * 60,
  };
};

function foot(side, reach) {
  const z = sideSign(side) * hipHalfWidth;
  const thigh = time => (90 - 78.55 * reach(time)) * DEG;
  const shank = time => thigh(time) - (90 - 76 * reach(time)) * DEG;
  return {
    mode: 'free', frame: 'world',
    ankle: time => [
      hipX + thighLength * Math.cos(thigh(time)) + shinLength * Math.cos(shank(time)),
      hipY + thighLength * Math.sin(thigh(time)) + shinLength * Math.sin(shank(time)), z,
    ],
    pole: time => [hipX + thighLength * Math.cos(thigh(time)), hipY + thighLength * Math.sin(thigh(time)), z],
    rot: [[[1, 0, 0], -8], [[0, 1, 0], 90]],
  };
}

const motion = build(duration, {
  pelvis: [0, pelvisY, 0],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], pelvisPitch]] },
  chest: { body: [[[0, 0, 1], -10]], waist: [[[0, 0, 1], -21]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left', leftReach), right: foot('right', rightReach) },
});

const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee'];
export default {
  id: 'h-wall-dead-bug', name: '推墙死虫', nameEn: 'Wall Press Dead Bug',
  sourceBatch: 'fitness-r14-walldb', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [
    { type: 'mat', at: [0.082, 0, 0], size: [1.93, 0.76, 0.006], colour: '#b7c9d2', edgeColour: '#94aab8' },
    { type: 'wall', at: [wallX, 0, 0], yaw: 90, size: [0.82, 0.63, 0.055], base: '#768c9c', rimK: 0 },
  ],
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest', headFlexDeg: -20 },
  highlight: { groups: ['abs', 'obliques'], side: 'both' },
  camera: { dir: [0.31, 0.37, 1], fit, pad: 0.16, fitTimeline: true, at: 2 },
  frame: { mode: 'fit', width: 850, height: 790, cx: 520, cy: 535 },
  stillAt: 2, keyFrames: [0, 2, 4, 6],
  qa: {
    jointPins: [{ j: 'leftPalm' }, { j: 'rightPalm' }],
    straight: [{ j: 'elbow.left', min: 170 }, { j: 'elbow.right', min: 170 }],
    allowContact: ['lowerBack|mat', 'pelvis|mat', 'upperBack|mat', 'handL|wall', 'handR|wall'],
  },
};

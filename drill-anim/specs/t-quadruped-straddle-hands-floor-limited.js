import supportedFold from './t-standing-straddle-hands-floor.js';
import { build, keys, sg } from '../lib/home-anim.mjs';

const duration = 5.5;
const settle = keys([
  [0, 0], [0.23, 0], [1.50, 1], [3.50, 1],
  [3.78, 0.56], [4.18, 1], [4.46, 0.83], [5.18, 0],
], duration);
const base = supportedFold.pose.base;

function hand(side) {
  return {
    mode: 'floor',
    at: [sg(side) * 0.191, 0.493],
    finger: [sg(side) * 0.045, 1],
    pole: [sg(side) * 0.51, 0.45, 0.30],
  };
}

function foot(side) {
  const sign = sg(side);
  return {
    mode: 'floor',
    at: [sign * 0.795, -0.099],
    heading: sign * 7,
    pitch: 0,
    // The inside edge of each shoe is the low side of this mirrored roll.
    roll: sign * 50,
    floor: 0.002,
    // Keep the kneecap facing forward without rotating the planted shoe.
    thighTwist: -sign * 80,
    kneeTwist: -sign * 80,
    pole: [sign * 0.42, 0.98, -0.21],
  };
}

// All four contacts stay fixed. A small forward weight shift lowers the
// pelvis while the original limb-reach constraints keep knees and arms long.
const motion = build(duration, {
  pelvis: t => [0, 0.510, -0.048 + 0.067 * settle(t)],
  hips: { ...base.hips, rot: [[[1, 0, 0], 83]] },
  chest: { waist: [[[1, 0, 0], t => 1 + 1.5 * settle(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: base.constraints,
  solve: base.solve,
}, { settle });

export default {
  id: 't-quadruped-straddle-hands-floor-limited',
  name: '四点撑地横向压胯受限示范',
  nameEn: 'Limited-Range Four-Point Middle Split',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'both', pulseTrack: 'settle', pulseBase: 0.3 },
  camera: {
    ...supportedFold.camera,
    dir: [0.48, 0.63, 1],
    fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'leftKnee', 'rightKnee', 'leftAnkle', 'rightAnkle'],
    at: 2.55,
  },
  frame: supportedFold.frame,
  props: [],
  stillAt: 2.55,
  keyFrames: [0, 0.90, 1.50, 2.55, 3.50, 3.78, 4.18, 5.34],
  qa: supportedFold.qa,
};

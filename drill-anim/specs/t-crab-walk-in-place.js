import { build } from '../lib/home-anim.mjs';
import { crawlStride, duration, floorPalm, sideSign } from './_fitness-b3-crawl.mjs';

const gait = crawlStride(0.133, 0.036);
function hand(side) {
  const sign = sideSign(side);
  return {
    ...floorPalm({
      at: time => [-0.363 + gait.handTravel(side, time), sign * 0.202],
      pole: time => [-0.57 + gait.advance(time), 0.24, sign * 0.27 + gait.lateral(time)],
      direction: [1, sign * 0.14],
      lift: 0.052,
      weight: time => gait.handLift(side, time),
    }),
    upperArmTwist: -60 * sign,
  };
}
function foot(side) {
  const sign = sideSign(side);
  return {
    mode: 'floor', at: time => [0.545 + gait.footTravel(side, time), sign * 0.118],
    heading: 90, pitch: 0,
    lift: time => 0.043 * gait.footLift(side, time),
    pole: time => [0.27 + gait.advance(time), 0.63, sign * 0.100 + gait.lateral(time)],
  };
}
const motion = build(duration, {
  pelvis: time => [gait.advance(time), 0.264, gait.lateral(time)],
  hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -38]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
});
const fit = ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'];
export default {
  id: 't-crab-walk-in-place', name: '螃蟹步前后小走', nameEn: 'Crab Walk Forward-Back',
  sourceBatch: 'fitness-b3', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'mat', at: [0.12, 0, 0], size: [1.95, 0.78, 0.006] }],
  highlight: { groups: ['triceps', 'deltoids', 'glute-max', 'hamstrings'], side: 'both' },
  camera: { dir: [-0.17, 0.34, 1], fit, pad: 0.13, fitTimeline: true, at: 1.5 },
  frame: { mode: 'fit', width: 850, height: 790, cx: 520, cy: 535 },
  stillAt: 1.5, keyFrames: [0.5, 1.5, 2.5, 3.5],
  qa: { allowContact: [] },
};

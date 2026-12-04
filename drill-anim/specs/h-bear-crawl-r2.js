import { build } from '../lib/home-anim.mjs';
import { crawlStride, duration, floorPalm, sideSign } from './_fitness-b3-crawl.mjs';

const gait = crawlStride(0.135, 0.036);
const pelvisX = -0.413;
function hand(side) {
  const sign = sideSign(side);
  return floorPalm({
    at: time => [gait.handTravel(side, time), sign * 0.201],
    pole: time => [-0.30 + gait.advance(time), 0.17, sign * 0.26 + gait.lateral(time)],
    direction: [1, sign * 0.10],
    lift: 0.057,
    weight: time => gait.handLift(side, time),
  });
}
function foot(side) {
  const sign = sideSign(side);
  return {
    mode: 'floor', at: time => [-0.871 + gait.footTravel(side, time), sign * 0.104],
    heading: 90, pitch: 58,
    lift: time => 0.039 * gait.footLift(side, time),
    pole: time => [pelvisX + gait.advance(time) - 0.07, 0.025, sign * 0.095 + gait.lateral(time)],
  };
}
const motion = build(duration, {
  pelvis: time => [pelvisX + gait.advance(time), 0.506, gait.lateral(time)],
  hips: { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -1.35]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
});
const fit = ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'];
export default {
  id: 'h-bear-crawl', name: '熊爬前后往返', nameEn: 'Bear Crawl Forward-Back',
  sourceBatch: 'fitness-b3', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: [{ type: 'mat', at: [-0.33, 0, 0], size: [1.95, 0.78, 0.006], colour: '#b7c9d2', edgeColour: '#94aab8' }],
  highlight: { groups: ['abs', 'deltoids', 'quadriceps'], side: 'both' },
  v5: { headFlexDeg: -5.35 },
  camera: { dir: [0.08, 0.16, 1], fit, pad: 0.13, fitTimeline: true, at: 1.5 },
  frame: { mode: 'fit', width: 850, height: 790, cx: 520, cy: 535 },
  stillAt: 1.5, keyFrames: [0.5, 1.5, 2.5, 3.5],
  qa: { allowContact: [] },
};

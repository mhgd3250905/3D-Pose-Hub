import { floorPushup } from './_floor-pushup-r1.mjs';
import { build, keys } from '../lib/home-anim.mjs';

const spec = floorPushup({
  id: 'h-hindu-pushup', name: '印度式俯卧撑', nameEn: 'Hindu Push-Up',
  view: [-0.22, 0.23, 1],
});

// Props and both supporting wrists/toes stay in place. The hips rise behind
// the hands at the start and travel down while the shoulders scoop forward.
// At the low-hip endpoint the upper trunk extends, then the hips lead back up.
// One deliberate eight-second repetition makes the two paths easy to see.
const phases = [
  // seconds, left hip height, lower trunk pitch, additional waist extension
  [0.00, 0.766, 36,   0],
  [0.65, 0.766, 36,   0],
  [1.55, 0.55,  33,   0],
  [2.45, 0.38,  18,   0],
  [3.15, 0.24,   0,  -4],
  [4.15, 0.16, -35.25, -27],
  [4.80, 0.16, -35.25, -27],
  [5.28, 0.282, -14, -15],
  [5.75, 0.43,   2, -12],
  [6.90, 0.68,  26,  -2],
  [7.55, 0.766, 36,   0],
];
const signal = column => keys(phases.map(p => [p[0], p[column]]), 8);
const hipHeight = signal(1);
const trunk = signal(2);
const extension = signal(3);
const b = spec.pose.base;
const foot = sign => ({ mode: 'floor', at: [1.10, sign * 0.10], heading: -90, pitch: 65 });
const motion = build(8, {
  ...b, pelvis: [0.57, 0.70, 0],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0,0,1], trunk]] },
  chest: { waist: [[[0,0,1], extension]] },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [
    { type: 'reach', limb: 'leftLeg', angle: 174, weight: 5 },
    { type: 'reach', limb: 'rightLeg', angle: 174, weight: 5 },
    { type: 'joint', joint: 'leftHip', axis: [0,1,0], value: hipHeight, weight: 7 },
  ],
  solve: { vars: ['px','py'], reg: { px: 1, py: 1 }, iters: 80 },
}, { sweep: keys([[0,0], [0.65,0], [2.45,1], [3.15,0.9], [4.15,0.2], [7.55,0]],8) });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;
spec.highlight.pulseTrack = 'sweep';
spec.qa.straight = ['left','right'].map(side => ({ j: 'knee.' + side, min: 165 }));
spec.keyFrames = [0.3, 1.55, 2.45, 3.15, 4.45, 5.75, 6.9];
spec.stillAt = 4.45;
spec.camera.at = 2.45;
export default spec;

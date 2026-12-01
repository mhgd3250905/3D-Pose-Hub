import original from './t-standing-straddle-hands-floor.js';
import { build, keys, sg } from '../lib/home-anim.mjs';

const duration = 5.5;
const effort = keys([
  [0, 0], [0.23, 0], [1.50, 1], [3.50, 1],
  [3.78, 0.52], [4.18, 1], [4.43, 0.84], [5.15, 0],
], duration);

const base = original.pose.base;
const ankleX = 0.345;
const hands = side => ({
  ...base.hands[side],
  at: [sg(side) * 0.204, 0.22],
});
const feet = side => ({
  ...base.feet[side],
  at: [sg(side) * ankleX, 0],
  floor: 0.002,
});

const motion = build(duration, {
  pelvis: t => [0, 0.817, -0.085 - 0.082 * effort(t)],
  hips: { ...base.hips, rot: [[[1, 0, 0], 129]] },
  chest: { waist: [[[1, 0, 0], t => 23 + 4 * effort(t)]] },
  hands: { left: hands('left'), right: hands('right') },
  feet: { left: feet('left'), right: feet('right') },
  // Both elbows soften slightly as weight settles; wrists and soles stay pinned.
  constraints: base.constraints.map(c => c.limb.endsWith('Arm')
    ? { ...c, angle: t => 174 - 4 * effort(t) }
    : c),
  solve: base.solve,
}, { effort });

export default {
  id: 't-standing-straddle-hands-floor-limited',
  name: '站姿小分腿撑地受限示范',
  nameEn: 'Limited-Range Standing Straddle Fold',
  modelProfile: 'training-human-v3-armfix',
  fps: 30,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  highlight: { groups: [], side: 'both', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { ...original.camera, dir: [0.66, 0.34, 1], at: 2.55 },
  frame: original.frame,
  props: [],
  stillAt: 2.55,
  keyFrames: [0, 0.90, 1.50, 2.55, 3.50, 3.78, 4.18, 5.34],
  qa: original.qa,
};

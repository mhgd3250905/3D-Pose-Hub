import source from './h-wall-split-arm-slide.js';
import { CAL, L1, U1, shoulderW, slide } from './h-wall-split-arm-slide.js';
import { add, build, lerp, mul, norm, sub } from './_home-armfix-r1.mjs';

const duration = source.timeline.duration;
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

function hand(side, start, end, finger, palmDepth, twist, bendDirection = finger) {
  const shoulder = shoulderW(side);
  const direction = norm(bendDirection);
  const nearExtension = lerp(shoulder.slice(0, 2), end, 0.9963);
  const wrist = t => [...lerp(start, nearExtension, slide(t)), CAL.WZ - palmDepth];
  // Bend toward the wall so the forearm follows the direction of the fingers.
  const pole = t => {
    const reach = norm(sub(wrist(t), shoulder));
    return add(shoulder, sub(mul(reach, dot(direction, reach)), direction));
  };
  return { mode: 'free', frame: 'world', relax: 0, wrist, finger, normal: [0, 0, 1], pole, elbowTwist: t => lerp(twist[0], twist[1], slide(t)) };
}

const motion = build(duration, {
  ...source.pose.base,
  hands: {
    left: hand('left', CAL.L0, L1, [0.75, -0.65, 0], 0.0302, [72, 69.1], [0.84, -0.54, 0]),
    right: hand('right', CAL.U0, U1, [-0.2, 1, 0], 0.0292, [-67.2, -75.6]),
  },
}, { slide });

export default {
  ...source,
  id: 'h-wall-split-arm-slide-r2',
  revisionOf: source.id,
  alignBendPlanes: true,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
};

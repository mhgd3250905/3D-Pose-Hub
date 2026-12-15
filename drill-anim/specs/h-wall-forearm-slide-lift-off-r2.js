import source from './h-wall-forearm-slide-lift-off.js';
import { build, keys, DEG, FA, UA, add, norm, REST, sub } from './_home-armfix-r1.mjs';

const duration = 6;
const slide = keys([[0, 0], [0.4, 0], [1.95, 1], [4.05, 1], [5.65, 0]], duration);
const release = keys([[0, 0], [2.03, 0], [2.63, 1], [3.3, 1], [3.9, 0]], duration);
const pelvis = [0, 0.95, 0];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function hand(side) {
  const sign = side === 'left' ? 1 : -1;
  const shoulder = add(pelvis, sub(REST.shoulder(side), REST.pelvis));
  const elbow = t => {
    // Solve on the shoulder sphere. The lift-off arcs upward slightly while
    // the torso stays vertical and the forearm keeps its slide orientation.
    const depth = 0.221 - 0.022 * release(t);
    const radius = Math.sqrt(UA ** 2 - (depth - shoulder[2]) ** 2);
    const height = -0.096 + 0.191 * slide(t) + 0.015 * release(t);
    return [shoulder[0] + sign * Math.sqrt(radius ** 2 - height ** 2), shoulder[1] + height, depth];
  };
  const dx = -sign * 0.019;
  const dz = 0.010;
  const forearm = [dx, Math.sqrt(FA ** 2 - dx ** 2 - dz ** 2), dz];
  const wrist = t => add(elbow(t), forearm);
  const direction = norm(forearm);
  const bendNormal = t => norm(cross(sub(elbow(t), shoulder), direction));
  const startNormal = bendNormal(0);
  // Counter the rotation of the bend plane so the wrist stays untwisted.
  const elbowTwist = t => {
    const current = bendNormal(t);
    const turn = Math.atan2(dot(direction, cross(startNormal, current)), dot(startNormal, current));
    return sign * 71.8 - turn / DEG;
  };
  return {
    mode: 'free', frame: 'world', relax: 0, wrist, pole: elbow,
    finger: direction,
    normal: [0, 0, 1], elbowTwist, upperArmTwist: -6.7 * sign,
  };
}

const motion = build(duration, {
  pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
  feet: source.pose.base.feet,
  hands: { left: hand('left'), right: hand('right') },
}, { slide, release });

export default {
  ...source,
  id: 'h-wall-forearm-slide-lift-off-r2',
  revisionOf: source.id,
  alignBendPlanes: true,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  props: source.props.map(wall => ({ ...wall, at: [0, 0, 0.2657] })),
  keyFrames: [0, 0.4, 1.2, 1.95, 2.63, 2.95, 3.9, 4.05, 4.8, 5.65, duration],
};





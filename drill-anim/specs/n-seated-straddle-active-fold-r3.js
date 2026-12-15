import original from './n-seated-straddle-active-fold-r2.js';
const s=structuredClone(original);
s.id='n-seated-straddle-active-fold-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { build, keys, armWrist, REST, r4, sg, norm, add, sub, mul } from '../lib/home-anim.mjs';
import { UA, FA } from '../lib/ss-geo.mjs';

const duration = 5.5;
const fold = keys([[0, 0], [0.25, 0], [1.65, 1], [3.65, 1], [5.1, 0]], duration);
const dot = (a, b) => a.reduce((sum, item, index) => sum + item * b[index], 0);

function hand(side) {
  const sign = sg(side);
  const shoulder = REST.shoulder(side);
  const poleUp = [sign * 0.44, 1.02, -0.14];
  // Lift relative to the chest as it tips so the reach reads as suspended in world space.
  const wrist = t => r4(armWrist(side, 88 + 26 * fold(t), 8, 0.418 + 0.025 * fold(t), 0.038));
  const finger = t => {
    const target = wrist(t);
    const shoulderToWrist = sub(target, shoulder);
    const distance = Math.hypot(...shoulderToWrist);
    const axis = norm(shoulderToWrist);
    const along = (UA * UA - FA * FA + distance * distance) / (2 * distance);
    const height = Math.sqrt(UA * UA - along * along);
    const towardPole = sub(poleUp, shoulder);
    const bend = norm(sub(towardPole, mul(axis, dot(towardPole, axis))));
    const elbow = add(shoulder, add(mul(axis, along), mul(bend, height)));
    return r4(norm(sub(target, elbow)));
  };
  return { mode: 'free', frame: 'chest', wrist, finger, normal: [-sign,0,0], poleUp, relax: 0.4, elbowTwist: t => -sign * (41.8 + 10.3 * fold(t) - 4.4 * fold(t) * (1 - fold(t))) };
}

function foot(side) {
  const sign = sg(side);
  return {
    mode: 'free', frame: 'world', ankle: [sign * 0.6807, 0.065, 0.5495],
    rot: [[[1, 0, 0], -78], [[0, 1, 0], sign * 53]],
    pole: [sign * 0.25, 0.9, 0.3],
  };
}

const motion = build(duration, {
  // Counter the rearward motion of the hip sockets as the pelvis tips forward.
  pelvis: t => [0, 0.156 - 0.011 * fold(t), -0.008 + 0.020 * fold(t)],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 6 + 26 * fold(t)]] },
  chest: { waist: [[[1, 0, 0], t => 4 + 5 * fold(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { fold });

s.pose={base:motion.base,deltas:motion.deltas};
s.timeline.tracks=motion.tracks;
s.props=[{type:'mat',at:[0,0,.28],size:[1.82,1.12,.006]}];
export default s;

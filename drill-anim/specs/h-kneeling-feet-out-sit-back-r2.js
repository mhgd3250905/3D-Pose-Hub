// Keep both repetitions and crossed arms. The V6 kneecap and upper shin
// need more room than the old 37-40 mm knee height allowed.
import prior, { uOf } from './h-kneeling-feet-out-sit-back.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, sg, add, sub, restToWorld } from './_fb3h-body.mjs';

const spec = structuredClone(prior);
spec.id = 'h-kneeling-feet-out-sit-back-r2';
const rad = Math.PI / 180, spread = 10, halfWidth = 0.15;
const ankleY = 0.1153, horizontal = Math.sqrt(SH ** 2 - (ankleY - 0.0564) ** 2);
const out = horizontal * Math.sin(spread * rad);
const ankle = side => [0.05 - horizontal * Math.cos(spread * rad), ankleY, -sg(side) * (halfWidth + out)];
const hipOffset = halfWidth - REST.hip('left')[0];
const sagittal = Math.sqrt(TH ** 2 - hipOffset ** 2);

// Fix the ankles in space. The small knee-height correction follows the skin
// as the patella turns. Solve X from the shin length to keep the pole exact.
function state(side, t) {
  const u = uOf(t), phi = 51 * rad * u, A = ankle(side);
  const y = 0.0564 - 0.0057 * u * u;
  const K = [A[0] + Math.sqrt(SH ** 2 - (A[1] - y) ** 2 - out ** 2), y, -sg(side) * halfWidth];
  const H = add(K, [-sagittal * Math.sin(phi), sagittal * Math.cos(phi), sg(side) * hipOffset]);
  const hips = { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], -8 * u]] };
  return {
    pelvis: sub(H, restToWorld(hips, sub(REST.hip(side), REST.pelvis))),
    pole: K.map((v, i) => 3 * v - (A[i] + H[i])),
  };
}

// Cubic fits of the rotations about each bone after IK. Align the front of
// the thigh with the knee bend plane and share the remaining rotation with
// the shin so the instep can stay planted throughout the descent.
const thigh = u => 11.152 + u * (6.600 + u * (-3.698 + u * 12.769));
const shin = u => -0.007 + u * (-8.014 + u * (2.476 - u * 8.036));
const foot = side => ({
  mode: 'free', frame: 'world', ankle: ankle(side),
  rot: [[[1, 0, 0], 157.9], [[0, 1, 0], 90 - sg(side) * spread]],
  pole: t => state(side, t).pole,
  thighTwist: t => sg(side) * thigh(uOf(t)),
  kneeTwist: t => sg(side) * shin(uOf(t)),
});

const { hands } = spec.pose.base;
// Offset the crossed palms slightly in both height and depth. With the
// original wrist positions, the two forearm axes passed only 16 mm apart.
// The rolls align each upper arm and forearm with its own elbow bend.
Object.assign(hands.left, {
  palmAt: [-0.064, 1.300, 0.206], poleUp: [0.12, 1.06, 0.29],
  upperArmTwist: 17.6, elbowTwist: -125.9,
});
Object.assign(hands.right, {
  palmAt: [0.096, 1.347, 0.137], poleUp: [-0.22, 1.14, 0.19],
  upperArmTwist: -23.1, elbowTwist: -164.7,
});
const motion = build(spec.timeline.duration, {
  ...spec.pose.base,
  pelvis: t => state('left', t).pelvis,
  hips: { up: [0, 1, 0], front: [1, 0, 0], rot: [[[0, 0, 1], t => -8 * uOf(t)]] },
  feet: { left: foot('left'), right: foot('right') },
}, { sit: uOf });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;

// Both 75 mm block tops support the lower shins and the insteps.
spec.props[0].size[1] = 0.68;
for (const [index, side] of [[1, 'left'], [2, 'right']]) {
  const [x, , z] = ankle(side);
  spec.props[index].at = [x - 0.10, 0.075, z - sg(side) * 0.020];
  spec.props[index].size[0] = 0.25;
}
export default spec;

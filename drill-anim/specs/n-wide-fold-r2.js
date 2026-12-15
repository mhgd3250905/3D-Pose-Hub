import source from './n-wide-fold-lfx1.js';

const pose = structuredClone(source.pose);
const depth = source.timeline.tracks.fold;
const tracks = { ...source.timeline.tracks };
for (const [key, offset] of Object.entries({ k1: -.0045, k2: -.018, k3: 1.2, k4: 2.8 })) {
  tracks[key] = tracks[key].map(([time, value, ease], i) => [time, value + offset * depth[i][1], ease]);
}
tracks.forearmRoll = depth.map(([time, value, ease]) => [time, 13 + 10 * value, ease]);
const { hands, feet } = pose.base;
pose.deltas.forearmRoll = { hands: {} };
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  // Use a world-space pole in front of the foot, independent of pelvic tilt.
  feet[side].heading = 0;
  delete feet[side].poleLow;
  feet[side].pole = [sign * .23, .46, .45];
  hands[side].relax = 0;
  const [x, y, z] = hands[side].palmAt;
  // Place each hand on the finite seat while retaining the original chair.
  hands[side].palmAt = [x - sign * .025, y - (side === 'left' ? .0033 : .00405), z + .024];
  hands[side].elbowTwist = 0;
  pose.deltas.forearmRoll.hands[side] = { elbowTwist: sign };
}

export default {
  ...source, id: 'n-wide-fold-r2', revisionOf: source.id,
  timeline: { ...source.timeline, tracks }, pose, alignBendPlanes: true,
  reviewed: false, releaseEligible: false,
};



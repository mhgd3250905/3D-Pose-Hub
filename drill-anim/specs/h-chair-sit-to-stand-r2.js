import source from './h-chair-sit-to-stand.js';

const s = structuredClone(source);
s.id = 'h-chair-sit-to-stand-r2';
s.revisionOf = source.id;
const b = s.pose.base;
// Preserve the hinge and timing. Match standing height to the leg reach.
for (const [i, key] of s.timeline.tracks.k1.entries()) {
  const rise = (key[1] - .588) / .296;
  const lean = s.timeline.tracks.k3[i][1] / 30;
  const seat = .613 - .0018*lean;
  // Travel over the feet before lifting off the chair.
  s.timeline.tracks.k2[i][1] += .028*lean*(1-rise);
  key[1] = seat + (.9557 - seat)*rise;
}
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.115, .30], heading: g*3, pitch: 0, thighTwist: -g*3, kneeTwist: -g*4, pole: [g*.15, .5, 1.1]};
  Object.assign(b.hands[side], {upperArmTwist: -g*31, elbowTwist: -g*79});
}
export default s;

// The hands stay pinned to the 32 mm bar. Keep the whole body closer to
// the hanging line so the elbows don't have to lurch forward at lift-off.
import previous from './h-doorway-bar-full-chin-up-r2.js';

const s = structuredClone(previous);
s.id = 'h-doorway-bar-full-chin-up-r3';
s.revisionOf = previous.id;
const {tracks} = s.timeline;
if (s.pose.deltas.k1.pelvis[1] !== 1 || s.pose.deltas.k2.pelvis[2] !== 1 ||
    tracks.k1.length !== tracks.effort.length) throw Error('Unexpected chin-up tracks');
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  s.pose.base.hands[side].elbowTwist = 68 * sign;
}
const startZ = -.112, endZ = -.210;
// Shoulder relative to the pelvis at the initial -1 degree torso lean.
// Leave a small bend at full extension, identical to the original rig.
const wrist = s.pose.base.hands.left.wrist;
const startY = wrist[1] - .40653 - Math.sqrt(.48442 ** 2 -
  (wrist[0] - .187907) ** 2 - (wrist[2] + .01739 - startZ) ** 2);
for (const [i, [, u]] of tracks.effort.entries()) {
  const z = startZ + (endZ - startZ) * u - .08 * u * (1 - u);
  const y = startY + (1.392 - startY) * (.22 * u + .39 * (1 - Math.cos(Math.PI * u)));
  const dy = y - tracks.k1[i][1], dz = z - tracks.k2[i][1];
  // Move the feet and knee targets with the pelvis. Keep knee flexion
  // constant and let both shins point along the shoe axes.
  for (const k of [1, 6, 8, 12, 14]) tracks['k' + k][i][1] += dy;
  for (const k of [2, 5, 9, 11, 15]) tracks['k' + k][i][1] += dz;
  tracks.k7[i][1] = .085;
  tracks.k13[i][1] = -.085;
}
export default s;

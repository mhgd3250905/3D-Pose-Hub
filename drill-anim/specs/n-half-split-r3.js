import original from './n-half-split-r2.js';

const spec = structuredClone(original);
spec.id = 'n-half-split-r3';
const base = spec.pose.base;
// Load the tall faces symmetrically. Leave clearance on the inside of
// the right block for the shin as the heel stays planted.
for (const [side, index, x] of [['left', 1, .27], ['right', 2, -.27]]) {
  spec.props[index].at = [x, .23, .55];
  base.hands[side].palmAt = [x, .2345, .54];
}
spec.props[0].size[0] = .68;
base.constraints[0].at[1] = .0555;
base.feet.right.ankle = [-.12, .08, .742];
// Sit back 60 mm, retaining a little bend in the front knee.
for (const key of spec.timeline.tracks.k2) key[1] = .11 + 2.4 * (key[1] - .075);
export default spec;

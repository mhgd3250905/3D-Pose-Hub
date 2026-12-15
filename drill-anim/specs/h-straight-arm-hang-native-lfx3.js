// Static eight-second hold, with the same V5 fist, horizontal bar and 178° elbows.
import previous from './h-straight-arm-hang-native-lfx2.js';

const spec = structuredClone(previous);
spec.id = 'h-straight-arm-hang-native-lfx3';
spec.revisionOf = previous.id;
const base = spec.pose.base;
base.pelvis[2] = .015;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  // Turn the forearm toward the fixed grasp without rotating either fist.
  base.hands[side].elbowTwist = -55 * sign;
  // Hip-frame targets let the feet hang under the pelvis with a soft knee.
  const foot = base.feet[side];
  foot.ankle = [sign * .086, .09025, .004];
  foot.poleLow = [sign * .085, .5, .8];
  foot.rot = [[[1, 0, 0], 13]];
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;

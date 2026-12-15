// Solve from the displaced shoulder joint, including during the passive hang.
// Both elbows stay straight while the shoulder blades lower the rib cage
// relative to the fixed bar on release.
import previous from './scapular-B-lfx4.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const spec = structuredClone(previous);
spec.id = 'scapular-B-lfx5';
spec.revisionOf = previous.id;
spec.solveShoulders = true;
spec.alignBendPlanes = true;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [sign * .204, 2.2, .02], [-sign, 0, 0], [0, 0, -1]);
  Object.assign(spec.pose.base.hands[side], grip, { elbowTwist: -sign * 36 });
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;

import source from './triceps-B-lfx1.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

// Keep the 8 s demonstration, including 2.9 s of still support.
const candidate = structuredClone(source);
candidate.id = 'triceps-B-lfx2';
candidate.revisionOf = source.id;
candidate.solveShoulders = true;
candidate.alignBendPlanes = true;
const { base, deltas } = candidate.pose;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [sign * .26, .26, 0], [0, 0, 1], [sign, 0, 0]);
  Object.assign(base.hands[side], grip, { elbowTwist: -24 * sign });
  // Keep toe contact at rest and ease plantar flexion during the tuck.
  base.feet[side].pitch = 12;
  Object.assign(deltas.lift.feet[side], { at: [sign * .10, .42], pitch: 13 });
}
candidate.reviewed = false;
candidate.userAccepted = false;
candidate.releaseEligible = false;
export default candidate;

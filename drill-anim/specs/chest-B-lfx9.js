import source from './chest-B-lfx5.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

// Keep the two original cycles and the extra push at lockout.
const candidate = structuredClone(source);
candidate.id = 'chest-B-lfx9';
candidate.revisionOf = source.id;
candidate.solveShoulders = true;
candidate.alignBendPlanes = true;
const { base, deltas } = candidate.pose;
const height = .36, halfGap = .32;
Object.assign(candidate.props[0], { height, gap: 2 * halfGap, r: .016 });
candidate.qaProps = [-1, 1].map(s => ({
  a: [-.21, height, s * halfGap], b: [.21, height, s * halfGap], r: .016,
}));
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [0, height, sign * halfGap], [-1, 0, 0], [0, 0, sign]);
  base.hands[side] = { mode: 'free', frame: 'world', ...grip,
    pole: [.60, .80, sign * .68], elbowTwist: -40 * sign };
  base.feet[side].at = [1.09, sign * .10];
}
for (const i of [0, 1]) {
  base.constraints[i].angle = 177;
  deltas.down.constraints[i].angle = 63;
}
base.constraints[6].weight = .001;
Object.assign(deltas.down.constraints[6], { value: -.35, weight: .001 });
candidate.reviewed = false;
candidate.userAccepted = false;
candidate.releaseEligible = false;
export default candidate;

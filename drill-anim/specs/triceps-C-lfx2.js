// Keep the two original four-second cycles. V5 fixed fists close around
// the centres of the rails. Account for the shoulder shift in the reach solve.
import source from './triceps-C-lfx1.js';
import { leg } from './_thomas-armfix-r1.mjs';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const candidate = structuredClone(source);
candidate.id = 'triceps-C-lfx2';
candidate.revisionOf = source.id;

candidate.solveShoulders = true;
candidate.alignBendPlanes = true;
const base = candidate.pose.base;
for (const c of base.constraints) if (c.type === 'reach') c.angle = 177.5;
// Let the shoulder travel over the elbow at depth. Counter the
// forward translation with torso inclination, keeping bent legs quiet.
candidate.pose.deltas.d.constraints[2].value = .22;
candidate.pose.deltas.d.hips.rot[0][1] = 22;
candidate.props[0].r = .016;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [sign * .25, 1.15, 0], [0, 0, 1], [sign, 0, 0]);
  Object.assign(base.hands[side], grip, { poleUp: [sign * .45, 1.1, -.6], elbowTwist: -24 * sign });
  const { ankle, pole, rot } = leg(side, [-.028 * sign, -1, -.68], 6, 20, 100, [0, 0, 1]);
  Object.assign(base.feet[side], { ankle, poleLow: pole, rot });
}
candidate.reviewed = false;
candidate.userAccepted = false;
candidate.releaseEligible = false;
export default candidate;

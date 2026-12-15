// Retain the 4 s pendulum and 15 mm scapular depression. Solve both
// wrists with that offset, keeping the V5 fists centred on the 32 mm rails.
import source from './t-pbar-support-swing-lfx1.js';
import { leg } from './_thomas-armfix-r1.mjs';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const candidate = structuredClone(source);
candidate.id = 't-pbar-support-swing-lfx2';
candidate.revisionOf = source.id;
candidate.solveShoulders = true;
candidate.alignBendPlanes = true;
const base = candidate.pose.base;
for (const c of base.constraints) if (c.type === 'reach') c.angle = 177.5;
// Centre the chest-to-ankle line on vertical at each centre crossing.
const pitch = 1.3;
base.hips.rot[0][1] = pitch;
candidate.pose.deltas.sw.hips.rot[0][1] = pitch - 24;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const grip = gripPoseFixed(side, [sign * .25, 1.15, 0], [0, 0, 1], [sign, 0, 0]);
  Object.assign(base.hands[side], grip, { elbowTwist: -24 * sign });
  const { ankle, pole, rot } = leg(side, [-.02 * sign, -1, .026], pitch, 30, 178.5, [0, 0, 1]);
  Object.assign(base.feet[side], { ankle, poleLow: pole, rot });
}
candidate.reviewed = false;
candidate.userAccepted = false;
candidate.releaseEligible = false;
export default candidate;

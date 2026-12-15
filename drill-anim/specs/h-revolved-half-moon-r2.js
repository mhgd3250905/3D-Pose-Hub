// Eight-second revolved half moon. The pelvis stays square to the floor
// while the chest turns toward the planted right leg.
import original from './h-revolved-half-moon.js';

const spec = structuredClone(original);
spec.id = 'h-revolved-half-moon-r2';
spec.revisionOf = original.id;
// Retain the chest anchor without a history-dependent spine fit at the seam.
spec.v5 = { segmentedSpine: true, segmentedSpineAnchor: 'chest' };
const { pelvis, hands, feet } = spec.pose.base;
const pad = .00017;
pelvis[1] += pad;
for (const side of ['left', 'right']) {
  for (const p of [feet[side].ankle, feet[side].pole, hands[side].pole]) p[1] += pad;
}

// Orient the transverse axes along each knee's actual bend plane.
feet.right.thighTwist = -7.91791;
feet.right.kneeTwist = -8.37657;
feet.left.thighTwist = -7.97764;
feet.left.kneeTwist = -8.09153;

// Keep the upper arm vertical and distribute rotation along it.
hands.right.wrist = [-.00723, 1.56706, .45571];
hands.right.upperArmTwist = 32;
hands.right.elbowTwist = 60;

// Support in front of the shoulder so the wrist need not fold back past
// a right angle. Centre the loaded palm patch on the 23 cm block.
hands.left.wrist = [-.16189, .25966, .53269];
spec.props[0].at = [-.177, .23, .601];
export default spec;

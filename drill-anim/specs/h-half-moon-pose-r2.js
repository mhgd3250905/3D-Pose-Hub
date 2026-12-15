// Eight-second static half moon. Keep the original split, chest opening,
// hand directions and V6 foot orientations.
import original from './h-half-moon-pose.js';

const spec = structuredClone(original);
spec.id = 'h-half-moon-pose-r2';
spec.revisionOf = original.id;
// A hold needs no history-dependent spine fit. Split the waist turn
// between the upper segments while keeping the chest anchor.
spec.v5 = { segmentedSpine: true, segmentedSpineAnchor: 'chest' };
const { pelvis, hands, feet } = spec.pose.base;
const pad = .00015;
pelvis[1] += pad;
for (const side of ['left', 'right']) {
  for (const p of [feet[side].ankle, feet[side].pole, hands[side].wrist, hands[side].pole]) {
    p[1] += pad;
  }
}

// Signed rotations from the posed bone's transverse axis to the normal
// of its knee bend plane. The supporting foot points +X, the raised one +Z.
feet.left.thighTwist = -67.97134;
feet.left.kneeTwist = -71.80112;
feet.right.thighTwist = 21.90570;
feet.right.kneeTwist = 21.75061;
hands.right.upperArmTwist = 32;
hands.right.elbowTwist = 60;

// The wall primitive starts at its front face and extends along -Z.
// Bring the actual palm contact patch inside the block's top rectangle.
const block = spec.props[0];
block.at[2] = .090;
block.size[1] += pad;
export default spec;

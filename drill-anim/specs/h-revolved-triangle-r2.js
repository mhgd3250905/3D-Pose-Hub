// Align hinge roll and replay the original eight-second static hold.
import original from './h-revolved-triangle.js';

const spec = structuredClone(original);
spec.id = 'h-revolved-triangle-r2';
spec.revisionOf = original.id;
spec.v5 = { segmentedSpine: true, segmentedSpineAnchor: 'chest' };

const { pelvis, feet, hands } = spec.pose.base;
// Raise the soles 0.17 mm to clear the V6 floor while keeping the knee geometry.
pelvis[1] += 0.00017;
for (const foot of Object.values(feet)) foot.ankle[1] += 0.00017;
Object.assign(feet.left, { thighTwist: 22.84502, kneeTwist: 24.81850 });
Object.assign(feet.right, { thighTwist: 28.54681, kneeTwist: 28.90111 });

// Stack the raised wrist over its shoulder and bring the supporting wrist forward.
Object.assign(hands.left, {
  wrist: [0.09482037, 1.56284008, 0.43931571],
  pole: [0.12451849, 1.27814, -0.06983823],
  upperArmTwist: -92.26435,
  elbowTwist: -89.50986,
});
Object.assign(hands.right, {
  wrist: [0.13818266, 0.28911485, 0.59813065],
  pole: [-0.42804494, 0.46198094, 0.79338605],
  upperArmTwist: -25.80830,
  elbowTwist: -25.70605,
});

// The block's z anchor is its front face. Leave clearance beneath the V6 palm.
spec.props[0].at = [0.207, 0, 0.749];
spec.props[0].size = [0.10, 0.26017, 0.15];
export default spec;

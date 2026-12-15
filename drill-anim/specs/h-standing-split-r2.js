// Align the supporting limbs and retain the original eight-second static hold.
import original from './h-standing-split.js';

const spec = structuredClone(original);
spec.id = 'h-standing-split-r2';
spec.revisionOf = original.id;
spec.v5 = { segmentedSpine: true, segmentedSpineAnchor: 'chest' };

const { pelvis, feet, hands } = spec.pose.base;
// Clear the V6 floor by 0.2 mm without changing either knee or the pelvis orientation.
pelvis[1] += 0.0002;
for (const foot of Object.values(feet)) foot.ankle[1] += 0.0002;
// Point the raised foot back with 40° of plantar flexion relative to its shin.
feet.right.rot = [[[1, 0, 0], -176.05810]];

// Reach forward from the shoulders and align arm roll with the flexion plane.
Object.assign(hands.left, {
  wrist: [0.22637, 0.14438132, 0.46583779],
  pole: [0.64693339, 0.48912724, 0.29932548],
  upperArmTwist: -67.70881,
  elbowTwist: -60.34396,
});
Object.assign(hands.right, {
  wrist: [-0.20945, 0.14361832, 0.46289607],
  pole: [-0.62956684, 0.48742388, 0.29955997],
  upperArmTwist: 67.26475,
  elbowTwist: 60.02134,
});

// Center the V6 palm contact on each block. The z anchor is its front face.
spec.props[0].at = [0.190, 0, 0.628];
spec.props[1].at = [-0.173, 0, 0.628];
for (const block of spec.props) block.size[1] = 0.11465;

export default spec;

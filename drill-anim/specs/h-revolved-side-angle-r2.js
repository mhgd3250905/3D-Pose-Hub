// Eight second hold. Keep the original torso turn and split stance.
import original from './h-revolved-side-angle.js';

const spec = structuredClone(original);
spec.id = 'h-revolved-side-angle-r2';
spec.revisionOf = original.id;
spec.v5 = { segmentedSpine: true, segmentedSpineAnchor: 'chest' };
const { pelvis, hands, feet } = spec.pose.base;
pelvis[1] += .00017;
feet.left.lift = .00017;
// Bring the front ankle under the knee, then align the hinge axes.
Object.assign(feet.right, {
  ankle: [-.12, .08417, .034], pole: [-.205, .6, 1],
  thighTwist: -38.87249, kneeTwist: -34.82026,
});
Object.assign(feet.left, { thighTwist: -38.18561, kneeTwist: -36.94651 });

// Rotate along both arms and keep the raised hand directly over the shoulder.
Object.assign(hands.right, {
  wrist: [-.10588, 1.5366, -.10945], upperArmTwist: 139.36, elbowTwist: 125,
});
Object.assign(hands.left, {
  wrist: [-.33, .25966, .12], upperArmTwist: 0, elbowTwist: -36, pole: [.1, .72, .25],
});
// Centre the V6 palm contact patch on the 23 cm block.
spec.props[0].at = [-.355, .23, .205];
export default spec;

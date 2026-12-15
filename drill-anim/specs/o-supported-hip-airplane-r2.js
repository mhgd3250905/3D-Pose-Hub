// Keep the original 20-degree rotation over the left hip and all leg,
// pelvis and trunk tracks. Only the two forearms and the supporting hand
// need adjustment for the V6 mesh and the existing chair.
import old from './o-supported-hip-airplane-kn1.js';

const spec = structuredClone(old);
spec.id = 'o-supported-hip-airplane-r2';
spec.revisionOf = old.id;
const { left, right } = spec.pose.base.hands;

// With the chair at yaw 90, its back panel is centred at x=.417.
// Raise the palm target 7.4 mm so the pad rests on the top edge.
right.palmAt[1] = .9923;
right.pole = [.05, 1.10, .40];
right.elbowTwist = 23;
left.elbowTwist = -43;

spec.reviewed = false;
spec.releaseEligible = false;
export default spec;

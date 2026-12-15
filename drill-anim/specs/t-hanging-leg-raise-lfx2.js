// Keep the Thomas r2 trajectory, 95-degree peak and original V5 grip.
// Match the elbow plane to its hinge through the lift. The fixed, mirrored
// 19-degree forearm roll centres the wrist between the hang and high hold.
import prior from './t-hanging-leg-raise-lfx1.js';

const spec = structuredClone(prior);
spec.id = 't-hanging-leg-raise-lfx2';
spec.revisionOf = prior.id;
spec.alignBendPlanes = true;
spec.pose.base.hands.left.elbowTwist = -19;
spec.pose.base.hands.right.elbowTwist = 19;
spec.reviewed = false;
spec.userAccepted = false;
spec.releaseEligible = false;
export default spec;

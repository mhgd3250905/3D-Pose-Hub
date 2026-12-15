// Leave the right ankle, its world-space motion and the original timing intact.
import original from './o-supported-ankle-inversion-et1-kn1.js';

const pose = structuredClone(original.pose);
const { pelvis, feet, hands } = pose.base;
// Centre the standing shoe and allow for the lateral hip-to-ankle offset
// while keeping the same slight bend in the support knee.
feet.left.ankle[0] = .0065;
feet.left.pole = [.0065, .5, .42];
pelvis[1] -= .00355;

// The backrest panel ends at y = .9894 m. Allow for the palm surface
// below the target point and bring the elbow behind the hand.
hands.left.palmAt = [.35, .99263, .006];
hands.left.pole = [.29, 1.2, -.42];
hands.left.elbowTwist = 42;

export default {
  ...original, id: 'o-supported-ankle-inversion-r2', revisionOf: original.id, pose,
  reviewed: false, releaseEligible: false,
};

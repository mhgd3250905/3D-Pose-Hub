// Keep the original, modest two-repetition hinge. The model faces +X.
import source from './o-supported-single-leg-rdl.js';

const pose = structuredClone(source.pose);
const { hands, feet } = pose.base;
const [chair] = source.props;
// The posts rise beyond the panel. Support the palm on the panel itself.
const x = chair.at[0] - chair.depth / 2 + .027;
const top = chair.height + .93 * chair.back;
hands.right = {
  mode: 'free', frame: 'world', wrist: [x - .081, top + .032, chair.at[2] + .016],
  finger: [1, -.13, -.20], normal: [0, -1, -.19], pole: [.1, 1.1, .50], elbowTwist: -7, relax: 0,
};
// Keep the hanging hand facing inward with less forearm rotation.
hands.left.elbowTwist = -47;
pose.deltas.hinge.hands.left.elbowTwist = -47;
// Bring the support sole toward the midline without moving the raised leg.
feet.left.at = [0, -.025];
feet.left.lift = .00015;
export default {
  ...source, id: 'o-supported-single-leg-rdl-r2', revisionOf: source.id, fps: 30,
  pose, reviewed: false, releaseEligible: false,
};

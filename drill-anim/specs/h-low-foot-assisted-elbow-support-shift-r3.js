// The elbows brace the sides of the waist. Keep the palms and toes planted
// and preserve r2's forward shift and pause. The old inward pole path drove
// the inner upper arm roughly 50 mm through the side of the V6 trunk.
import prior from './h-low-foot-assisted-elbow-support-shift-r2.js';

const spec = structuredClone(prior);
spec.id = 'h-low-foot-assisted-elbow-support-shift-r3';
const { tracks } = spec.timeline;
const { base, deltas } = spec.pose;
deltas.lean = { hands: {} };
for (const [side, sign, xTrack] of [['left', 1, 'k4'], ['right', -1, 'k7']]) {
  // Only the lateral component of each elbow pole changes. The elbow centres
  // stay medial to the shoulders as the torso passes between the bent arms.
  tracks[xTrack] = tracks.lean.map(([t, m, ease]) => [t, sign * (0.158 + 0.014 * m), ease]);

  // Roll each bone into the bend plane, measured from the shoulder, elbow
  // and wrist at each endpoint. The support hand's world frame stays fixed.
  base.hands[side].upperArmTwist = -34 * sign;
  base.hands[side].elbowTwist = -124 * sign;
  deltas.lean.hands[side] = { upperArmTwist: -18 * sign, elbowTwist: -106 * sign };
}
export default spec;

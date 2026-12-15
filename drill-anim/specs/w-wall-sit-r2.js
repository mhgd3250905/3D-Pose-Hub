// Rest the shoulder blades against the wall. Put the ankles directly
// under the knees and keep the thighs horizontal through both breaths.
import original from './w-wall-sit.js';
const spec = structuredClone(original);
spec.id = 'w-wall-sit-r2';
spec.props[0].at[2] = -.11935;
const {base,deltas} = spec.pose;
base.pelvis[1] = .55135;
deltas.b.pelvis[1] = .54535;
for (const [s,sign] of [['left',1],['right',-1]]) {
  // Use a world-space guide instead of rotating the leg outward at the hip.
  const foot = base.feet[s];
  delete foot.poleLow;
  foot.at = [sign*.112,.4041];
  foot.pole = [sign*.112,.501,.4041];
  for (const hand of [base.hands[s],deltas.b.hands[s]]) {
    hand.upperArmTwist = -45*sign;
    hand.elbowTwist = -65*sign;
  }
}
export default spec;

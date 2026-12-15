// Share the turn of the supinated grip between forearm and wrist.
// Rotate each forearm about its own long axis. Wrist and elbow positions,
// hands, bar, legs and the two one-second holds are unchanged.
import previous from './h-flexed-arm-hang-knee-raise.js';

const spec = structuredClone(previous);
spec.id = 'h-flexed-arm-hang-knee-raise-r2';
spec.revisionOf = previous.id;
for (const [side,sign] of [['left',1],['right',-1]]) {
  const hand = spec.pose.base.hands[side];
  if (hand.elbowTwist !== -113 * sign) throw Error('Unexpected underhand grip');
  hand.elbowTwist -= 47 * sign;
}
export default spec;

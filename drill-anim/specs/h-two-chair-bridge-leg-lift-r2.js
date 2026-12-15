// Keep both chairs and the complete lower-body motion, including the
// fixed pelvis, heel contacts and original alternating 2 / 1 / 2 s lifts.
import previous from './h-two-chair-bridge-leg-lift.js';

const s = structuredClone(previous);
s.id = 'h-two-chair-bridge-leg-lift-r2';
s.revisionOf = previous.id;

// Rest both hands across the front of the pelvis. Turn the fingers
// inward so they clear the rising thigh. The V6 palm pads need slightly
// different heights. Bring the elbows forward to reduce wrist extension.
const angle = 67 * Math.PI / 180;
for (const [side, h] of Object.entries(s.pose.base.hands)) {
  const sign = side === 'left' ? 1 : -1;
  h.palmAt = [sign * .10, 1.005, sign > 0 ? .12595 : .12335];
  h.finger = [-sign * Math.sin(angle), -Math.cos(angle), 0];
  h.poleLow = [sign * .55, 1, .06];
  h.upperArmTwist = sign * 25;
  h.elbowTwist = sign * 10;
}

s.reviewed = false;
s.releaseEligible = false;
export default s;

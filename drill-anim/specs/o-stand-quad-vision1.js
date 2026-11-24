// Derived from the r2-v24 lfx2 grasp. Keep the hand fixed in the lifted foot's frame.
import base from './o-stand-quad-lfx1.js';
import { rot } from '../lib/ss-geo.mjs';

const spec = structuredClone(base);
spec.id = 'o-stand-quad-vision1';
spec.revisionOf = 'o-stand-quad-lfx2';

const footAngle = -152;
const rotateWithFoot = v => rot(v, [1, 0, 0], footAngle);
const wristOffset = rotateWithFoot([-0.11303, -0.06440, 0.09256]);
const finger = rotateWithFoot([0.13064, 0.93173, -0.33883]);
const normal = rotateWithFoot([0.53571, -0.35391, -0.76666]);
const rest = spec.pose.base;
const hold = spec.pose.deltas.open;

// Draw the heel upward from behind the standing knee. The shin reaches this
// target with the two knee centres level. The starting heel is ten degrees
// farther along the same knee arc, keeping the instep within arm reach.
rest.feet.right.ankle = [-0.085, 0.8631, -0.1851];
rest.feet.right.rot = [[[1, 0, 0], footAngle]];
hold.feet.right.ankle = [-0.085, 0.874, -0.16];
hold.hips.rot = [[[1, 0, 0], 0]];
for (const pose of [rest, hold]) {
  const wrist = pose.feet.right.ankle.map((v, i) => v + wristOffset[i]);
  Object.assign(pose.hands.right, { wrist, finger, normal });
}
spec.v5 = { ...spec.v5, grip: {
  side: 'right', dumbbell: false, r: 0.036, cx: -0.075, cy: -0.062,
  xs: -0.085, thumbXs: -0.06, thumbLift: 0.006,
} };

// At yaw 90 the back rail runs along world Z, under the fingers. The top
// edge of the four-legged chair's back panel is seatY + 0.93 * back.
spec.props = [{
  type: 'chair', at: [0.483, 0, 0.06], yaw: 90,
  height: 0.455, width: 0.44, depth: 0.42, back: 0.6478,
}];
export default spec;

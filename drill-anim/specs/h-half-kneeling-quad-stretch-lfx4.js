// Apply the scapula shift before arm IK. A hip-local wrist guide for the
// V5 hand avoids re-solving the held foot against the unshifted shoulder.
import prior from './h-half-kneeling-quad-stretch-lfx3.js';
import { rot } from '../lib/ss-geo.mjs';

const spec = structuredClone(prior);
spec.id = 'h-half-kneeling-quad-stretch-lfx4';
spec.revisionOf = prior.id;
spec.solveShoulders = true;
const hand = spec.pose.base.hands.right;
delete hand.touch;
hand.wrist = [-.19514, 1.10068, -.02011];
spec.pose.deltas.open = { hands: { right: { wrist: [-.19182, 1.09589, -.01941] } } };

// Fit the wrapped fingertips to the shoe upper. The small clearance
// correction rotates with the shoe throughout the pull.
const tracks = spec.timeline.tracks;
for (const [i, [, p]] of tracks.open.entries()) {
  const shift = rot([-.00247, -.00655, .00573], [1, 0, 0], 2 * p);
  shift.forEach((d, j) => { tracks['k' + (6 + j)][i][1] += d; });
}
export default spec;

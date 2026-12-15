// Pole targets in a pose delta are absolute coordinates at full squat.
// Guide the knees along the two footprints instead of toward the midline.
import previous from './h-table-hands-behind-squat-lean-r2.js';

const spec = structuredClone(previous);
spec.id = 'h-table-hands-behind-squat-lean-r3';
const { feet } = spec.pose.deltas.squat;
feet.left.poleLow[0] = .21;
feet.right.poleLow[0] = -.21;
export default spec;

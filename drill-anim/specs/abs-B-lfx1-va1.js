import baseline from './abs-B-lfx1.js';

const pose = structuredClone(baseline.pose);
const hip = [-0.081543, 0.9157380653, 0.0036963];
const thigh = 0.409740;
const shin = 0.416773;
const extension = 2.5 * Math.PI / 180;
const reach = Math.sqrt(thigh ** 2 + shin ** 2 + 2 * thigh * shin * Math.cos(extension));
const target = [hip[0], hip[1], hip[2] + reach];
const foot = pose.base.feet.right;
const tucked = pose.deltas.tuck.feet.right.ankle;

// The optional half-L fully extends only when tuck is at 0.75. Preserve
// the tuck and support and compensate its blend in the extension key.
pose.deltas.ext.feet.right.ankle = target.map(
  (coordinate, axis) => coordinate - 0.75 * (tucked[axis] - foot.ankle[axis]),
);

export default {
  ...baseline,
  id: 'abs-B-lfx1-va1',
  pose,
};

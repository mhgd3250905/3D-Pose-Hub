import base from './t-chair-support-hold.js';

const spec = structuredClone(base);
spec.id = 't-chair-support-hold-vision1';
spec.revisionOf = base.id;

// Leave the existing palm contacts on the seats. Moving both chairs back
// slightly clears the suspended heels from the wall behind the chair backs.
const shift = -0.055;
for (const chair of spec.props) chair.at[2] += shift;
const rearSeat = shift - 0.42 / 2;
spec.props.push(
  { type: 'wall', at: [0, 0, rearSeat], size: [1.56, 1.05, 0.065], base: '#bcc5c4' },
  // The back posts are inset 10 mm from the rear seat edge. A wall rail at
  // their upper ends provides the physical stop shown to the viewer.
  { type: 'wall', at: [0, 0.77, rearSeat + 0.010], size: [1.54, 0.095, 0.010], base: '#89999a' },
);
export default spec;

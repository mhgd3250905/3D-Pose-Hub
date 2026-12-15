import source from './h-side-lying-neck-lift-r2.js';
const s=structuredClone(source);
s.id='h-side-lying-neck-lift-r3';
s.revisionOf=source.id;
// Include the relaxed V5 fingers when resting the hand on the upper thigh.
s.pose.base.hands.right.wrist[1]=.3601;
export default s;

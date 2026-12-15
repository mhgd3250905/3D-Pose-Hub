import source from './h-side-plank-band-row-r2.js';
const s=structuredClone(source);
s.id='h-side-plank-band-row-r3';
s.revisionOf=source.id;
// V5 has a deeper forearm contour. Set the loaded shoulder before the IK solve.
s.pose.base.shoulders={left:[-.009,.0038,0]};
s.pose.base.hands.left.palmAt[1]=.0048;
export default s;

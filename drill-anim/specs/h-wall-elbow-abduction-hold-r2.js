import original from './h-wall-elbow-abduction-hold.js';
const s=structuredClone(original);
s.id='h-wall-elbow-abduction-hold-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.pose.base.hands.left.elbowTwist=-14.9;
s.pose.base.hands.right.elbowTwist=73.6;
// Outer elbow at full pressure is at x=260.63 mm on R3.
s.props[0].at[0]=.261;
export default s;

import original from './h-revolved-chair.js';
const s=structuredClone(original);
s.id='h-revolved-chair-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// A static twist must not settle over the first few frames.
s.v5={segmentedSpine:true,segmentedSpineAnchor:'chest'};
for(const foot of Object.values(s.pose.base.feet))foot.ankle[1]=.0843;
s.pose.base.hands.left.finger=[-.045,.23,-.97];
// Set the near edge of the palm just outside the thigh.
s.pose.base.hands.left.wrist[0]-=.0154;
s.pose.base.hands.left.elbowTwist=-62.7;
s.pose.base.hands.right.elbowTwist=-2.1;
export default s;

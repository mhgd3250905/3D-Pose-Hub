import old from './h-supported-dumbbell-wrist-ulnar-deviation-r2.js';

// Keep the one-ended V5 grip and both 22 degree ulnar deviations.
// Lean from the hips and waist so the supported forearm stays on the table.
const s=structuredClone(old);
s.id='h-supported-dumbbell-wrist-ulnar-deviation-r3';
s.revisionOf=old.id;
s.alignBendPlanes=true;
const b=s.pose.base;
b.pelvis[1]=.5907;
b.hips.rot=[[[1,0,0],16]];
b.chest={waist:[[[1,0,0],17]]};
b.hands.right.elbowTwist=9;
const rest=b.hands.left;
rest.relax=0;
rest.wrist=[.152,.6183,.212];
rest.finger=[0,-.22,1];
rest.elbowTwist=41;
s.reviewed=s.releaseEligible=s.userAccepted=false;
export default s;

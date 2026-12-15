import base from './h-wall-pec-r8.js';
const s=structuredClone(base);
s.id='h-wall-pec-r9';
s.revisionOf=base.id;
// Keep the arm level on R3 without a legacy shoulder translation.
s.solveShoulders=false;
s.alignClavicles=false;
delete s.pose.base.shoulders;
s.pose.base.hands.right.wrist[1]=1.357692;
s.pose.base.hands.right.pole[1]=1.357692;
export default s;

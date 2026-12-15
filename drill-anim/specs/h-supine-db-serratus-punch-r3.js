import original from './h-supine-db-serratus-punch-r2.js';
const s=structuredClone(original);
s.id='h-supine-db-serratus-punch-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const h=s.pose.base.hands.left;
h.poleUp[2]=-.095;
h.elbowTwist=2.1;
export default s;

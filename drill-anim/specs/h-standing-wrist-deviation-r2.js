import original from './h-standing-wrist-deviation-kn1.js';
const s=structuredClone(original);
s.id='h-standing-wrist-deviation-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Keep the palm-down deviation curve and take excess roll out of both wrists.
s.fps=30;
s.pose.base.hands.left.elbowTwist=-48.3;
s.pose.base.hands.right.elbowTwist=-69.7;
export default s;

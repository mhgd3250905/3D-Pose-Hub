import original from './o-supported-hip-ir-et1-kn1.js';
const s=structuredClone(original);
s.id='o-supported-hip-ir-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
b.hands.left.palmAt=[.35,.993,.006];
b.hands.left.pole=[.46,1.1,-.45];
b.hands.left.elbowTwist=45;
b.hands.right.elbowTwist=62;
// The original hip rotation already includes a manual twist.
delete s.pose.deltas.k7;delete s.pose.deltas.k8;
delete s.timeline.tracks.k7;delete s.timeline.tracks.k8;
export default s;

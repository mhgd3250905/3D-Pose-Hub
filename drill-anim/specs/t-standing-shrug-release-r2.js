import original from './t-standing-shrug-release.js';
const s=structuredClone(original);
s.id='t-standing-shrug-release-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.solveShoulders=true;
// Keep the elbow soft while the shoulders and hands rise and fall together.
for(const key of ['k4','k7'])for(const r of s.timeline.tracks[key])r[1]-=.0086;
s.pose.base.hands.left.elbowTwist=-45.7;
s.pose.base.hands.right.elbowTwist=45.7;
export default s;

import original from './h-chair-pose.js';
const s=structuredClone(original);
s.id='h-chair-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Follow the arm through the arc instead of crossing the fixed elbow pole at eye level.
for(const k of [5,17]){
 const track=i=>s.timeline.tracks['k'+(k+i)];
 for(let j=0;j<track(0).length;j++){
  const x=track(3)[j][1],y=track(4)[j][1];
  track(9)[j][1]=track(0)[j][1]-.234*x+.18*y;
  track(10)[j][1]=track(1)[j][1]-.234*y-.18*x;
 }
}
s.pose.base.hands.left.elbowTwist=-38.4;
s.pose.base.hands.right.elbowTwist=38.4;
export default s;

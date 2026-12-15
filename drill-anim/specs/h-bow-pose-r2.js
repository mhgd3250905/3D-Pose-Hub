import original from './h-bow-pose.js';
const s=structuredClone(original);
s.id='h-bow-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
s.pose.base.hands.left.elbowTwist=-57.9;
s.pose.base.hands.right.elbowTwist=57.9;
// Rest the abdomen on the six-millimetre mat.
const {pelvis,hands,feet}=s.pose.base;
pelvis[1]-=.0128;
for(const side of ['left','right']){
 for(const point of [hands[side].wrist,hands[side].pole,feet[side].ankle,feet[side].pole])point[1]-=.0128;
}
export default s;

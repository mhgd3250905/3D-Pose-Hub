import original from './h-banana-r2.js';
const s=structuredClone(original);
s.id='h-banana-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

s.pose.base.pelvis[1]-=.007;
hands.left.elbowTwist=-43.7;
hands.right.elbowTwist=43.7;
for(const hand of Object.values(hands)){
 hand.wrist[2]=-.080;
 hand.wrist[1]=1.834;
 hand.finger[2]=-.025;
}
export default s;

import original from './h-dolphin-pose.js';
const s=structuredClone(original);
s.id='h-dolphin-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
// Direct the knees toward the floor and place the forearm roll above the wrist.
for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].pole=[.3,0,g*.09];
 hands[side].wrist[1]=.03;
 hands[side].elbowTwist=g*78.5;
}
s.pose.base.pelvis[1]-=.009;
for(const foot of Object.values(feet))foot.ankle[0]+=.0046;
export default s;

import original from './h-dd-shoulder.js';
const s=structuredClone(original);
s.id='h-dd-shoulder-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
// Direct the knees toward the floor and place the forearm roll above the wrist.
for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].pole=[.3,0,g*.09];
 feet[side].floor=.001;
 feet[side].pitch=22;
 delete hands[side].poleUp;
 hands[side].pole=[.42,.14,g*.37];
}
hands.left.elbowTwist=52.3;
hands.right.elbowTwist=-52.3;
s.pose.deltas.press.hands={left:{elbowTwist:47.4},right:{elbowTwist:-47.4}};
export default s;

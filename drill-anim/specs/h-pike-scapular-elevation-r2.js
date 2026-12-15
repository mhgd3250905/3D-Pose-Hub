import original from './h-pike-scapular-elevation-lfx2.js';
const s=structuredClone(original);
s.id='h-pike-scapular-elevation-r2';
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

s.pose.base.constraints[0].angle=s.pose.base.constraints[1].angle=175;
hands.left.elbowTwist=64;
hands.right.elbowTwist=-64;
export default s;



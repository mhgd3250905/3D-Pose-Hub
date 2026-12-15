import original from './h-carioca-walk.js';
const s=structuredClone(original);
s.id='h-carioca-walk-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
for(const [side,sign] of [['left',1],['right',-1]]){
 const hand=s.pose.base.hands[side];
 delete hand.pole;
 hand.finger=[sign*.06,-.31,.95];
 hand.poleUp=[sign*.34,1.02,-.2];
}
s.pose.base.hands.left.elbowTwist=-29.8;
s.pose.base.hands.right.elbowTwist=29.8;
export default s;

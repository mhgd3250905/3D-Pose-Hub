import original from './t-forearm-side-plank.js';
const s=structuredClone(original);
s.id='t-forearm-side-plank-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].ankle=[.055*g,.091,.0057];
 feet[side].poleLow[0]=.07*g;
}
s.pose.base.constraints[1].at=feet.left.ankle.slice();
hands.right.wrist[0]-=.002;
hands.left.elbowTwist=80.7;
hands.right.elbowTwist=57.6;
feet.right.ankle[0]-=.011;
s.pose.base.constraints[0].at[1]+=.007;
export default s;

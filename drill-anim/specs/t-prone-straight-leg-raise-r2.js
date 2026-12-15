import original from './t-prone-straight-leg-raise.js';
const s=structuredClone(original);
s.id='t-prone-straight-leg-raise-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep the knees facing the mat while the insteps rest on it.
const {hands,feet}=s.pose.base;
hands.left.pole[1]+=.032;
hands.left.elbowTwist=23.8;
hands.right.elbowTwist=-22.5;
for(const [side,g] of [['left',1],['right',-1]])feet[side].poleLow=[g*.334,.594,.6];

s.pose.base.pelvis[1]+=.002;
export default s;

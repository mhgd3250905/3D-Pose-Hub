import original from './h-prone-straight-leg-abduction.js';
const s=structuredClone(original);
s.id='h-prone-straight-leg-abduction-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

hands.left.pole[1]+=.028;
hands.left.elbowTwist=23.5;
hands.right.pole[1]-=.019;
hands.right.elbowTwist=-22.4;
export default s;

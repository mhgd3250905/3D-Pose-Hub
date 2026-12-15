import original from './h-sphinx.js';
const s=structuredClone(original);
s.id='h-sphinx-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].ankle[2]-=.0014;
 feet[side].poleLow[2]=.6;
 hands[side].at=[-.365,.188*g];
 hands[side].finger=[-1,0];
 hands[side].pole=[-.14,-.4,.188*g];
 hands[side].elbowTwist=81*g;
}
export default s;

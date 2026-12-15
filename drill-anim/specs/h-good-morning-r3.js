import original from './h-good-morning-r2-et1-kn1.js';
const s=structuredClone(original);
s.id='h-good-morning-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep both hands behind the head throughout the hip hinge.
for(const [side,sign] of [['left',1],['right',-1]]){
 s.pose.base.hands[side]={mode:'free',frame:'chest',
   elbowTwist:-31.15*sign,wrist:[sign*.157,1.527,-.065],finger:[-sign*.96,.21,-.12],
   normal:[-sign*.34,.05,.94],poleUp:[sign*.55,1.44,-.015]};
}
export default s;

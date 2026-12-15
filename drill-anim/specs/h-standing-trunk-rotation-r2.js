import original from './h-standing-trunk-rotation.js';
const s=structuredClone(original);
s.id='h-standing-trunk-rotation-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet,pelvis}=s.pose.base;
// Keep a fist between the palms and rotate both extended arms with the ribs.
for(const [k,d] of Object.entries(s.pose.deltas))if(d.hands){
 delete s.pose.deltas[k];
 delete s.timeline.tracks[k];
}
pelvis[1]=.944;
for(const [side,g] of [['left',1],['right',-1]]){
 feet[side].ankle[0]=g*.209;
 feet[side].pole[0]=g*.25;
 hands[side]={mode:'free',frame:'chest',relax:0,elbowTwist:-9.6*g,wrist:[g*.082,1.38,.4665],
  finger:[-.05*g,.08,1],normal:[-g,0,0],poleUp:[g*.14,1.12,.23]};
}
export default s;

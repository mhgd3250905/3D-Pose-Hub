import original from './h-prone-y-back-extension-hold.js';
const s=structuredClone(original);
s.id='h-prone-y-back-extension-hold-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep the knees facing the mat while the insteps rest on it.
const {hands,feet}=s.pose.base;
for(const [side,k,g] of [['left',1,1],['right',13,-1]]){
 hands[side].elbowTwist=-9.8*g;
 feet[side].ankle[1]=.0968;
 feet[side].poleLow=[g*.083,.5,.6];
 for(let i=0;i<3;i++){
  const t=s.timeline.tracks;
  t['k'+(k+i)].forEach((p,j)=>p[1]+=.007*t['k'+(k+3+i)][j][1]);
 }
}
s.pose.base.pelvis[1]+=.0025;
// Anchor the spine to the chest from frame zero, including the loop seam.
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
export default s;

import original from './h-standing-arm-extension-stretch-r7.js';
const s=structuredClone(original);
s.id='h-standing-arm-extension-stretch-r8';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Let the elbow follow the palm through shoulder extension.
const T=s.timeline.tracks;
for(const [side,g,k] of [['left',1,3],['right',-1,12]]){
 s.pose.base.hands[side].elbowTwist=-g*9.5;
 const t=j=>T['k'+(k+j)];
 for(let i=0;i<t(0).length;i++){
  const v=j=>t(j)[i][1], [x,y,z]=[3,4,5].map(v);
  const bend=[0,-z,y];
  for(let j=0;j<3;j++)t(j+6)[i][1]=v(j)-.234*v(j+3)+.20*bend[j];
 }
}
export default s;

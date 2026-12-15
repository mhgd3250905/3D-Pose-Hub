import original from './h-supine-alternating-leg-lower.js';
const s=structuredClone(original);
s.id='h-supine-alternating-leg-lower-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

import {leg} from './_home-armfix-r1.mjs';
s.pose.base.hips.rot[0][1]=4;
s.pose.base.chest.waist[0][1]=-6.2;
s.pose.base.pelvis[1]=.114;
const T=s.timeline.tracks;
for(const [side,g,k] of [['left',1,0],['right',-1,4]]){
 delete hands[side].poleUp;
 hands[side].pole=[-.2,.047,-.4*g];
 feet[side].poleLow=[0,0,0];
 for(let j=0;j<3;j++){
  const key=side+'Knee'+j;
  s.pose.deltas[key]={feet:{[side]:{poleLow:Array.from({length:j+1},(_,n)=>j===n?1:{})}}};
  T[key]=[];
 }
 for(const [i,row] of T['k'+(k+3)].entries()){
  const u=(80-row[1])/85.5;
  const angle=92-86*u;
  const {ankle,knee}=leg(side,angle-4,4,[[[0,0,1],1.5*g]]);
  for(let j=0;j<3;j++){
   T['k'+(k+j)][i][1]=ankle[j];
   T[side+'Knee'+j].push([row[0],knee[j],'linear']);
  }
  row[1]=angle-20;
 }
}



hands.left.elbowTwist=-2.1;
hands.right.elbowTwist=2.1;
export default s;

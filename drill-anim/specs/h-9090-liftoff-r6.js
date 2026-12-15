import original from './h-9090-liftoff-r4.js';
const s=structuredClone(original);
s.id='h-9090-liftoff-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {REST,TH,SH,restPtW,rotAbout} from './_home-armfix-r1.mjs';
import {footRot,tilt} from '../lib/foot-orient.mjs';
const b=s.pose.base;
b.pelvis[1]=.1538;
b.chest.waist[0][1]=5;
b.chest.waist[1][1]=-2;
const L=restPtW(b.hips,b.pelvis,REST.hip('left'));
const R=restPtW(b.hips,b.pelvis,REST.hip('right'));
// Use the current thigh and shin lengths for the right-angle stance.
const rear=[L[0]+Math.sqrt(TH**2-(L[1]-.064)**2),.064,L[2]];
const front=[R[0],.056,R[2]+Math.sqrt(TH**2-(R[1]-.056)**2)];
const axis=rear.map((v,i)=>v-L[i]);
const rot=(dir,up)=>footRot(tilt(dir,up,50),[0,-1,0],[-1,0,0]);
const ra=[front[0]+SH,.0665,front[2]],la=[rear[0],.0604,rear[2]-SH];
b.feet.right={mode:'free',frame:'world',ankle:ra,pole:front,rot:rot([1,0,0],[0,0,1])};
b.feet.left={mode:'free',frame:'world',ankle:[0,0,0],pole:rear,rot:[...rot([0,0,-1],[1,0,0]),[axis.map(x=>x/TH),0]]};
const {lift}=s.timeline.tracks;
s.timeline.tracks={lift};s.pose.deltas={};
for(let j=0;j<3;j++){
 const k='ankle'+j, offset=[0,0,0];offset[j]=1;
 s.pose.deltas[k]={feet:{left:{ankle:offset.map(x=>x||{})}}};
 s.timeline.tracks[k]=lift.map(([t,w,e])=>[t,rotAbout(la,rear,axis,24*w)[j],e]);
}
s.pose.deltas.lift={feet:{left:{rot:[{},[{},24]]}}};
for(const [side,sign] of [['left',1],['right',-1]]){
 const h=b.hands[side];
 delete h.touch;delete h.upperArmTwist;
 h.elbowTwist=sign===1?-32:-59;h.relax=0; if(sign===1)h.finger=[.8,-.36,.45];
 h.palmAt=side==='left'?[.406,.115,-.041]:[-.063,.13516,.385];
}
s.pose.deltas.lift.feet.left.pole=[{},.0576,{}];
// Allow for the rolling knee surface without lifting the knee off the mat.
// Distances in mm, sampled at 30 fps on the way up, mirrored on the return.
const pad=[0.344,0.315,0.227,0.081,-0.118,-0.347,-0.622,-0.938,-1.251,-1.662,-2.132,-2.63,
  -3.151,-3.278,-3.447,-3.57,-3.503,-3.417,-3.299,-2.867,-2.066,-2.288,-1.766,-2.074,
  -2.259,-2.101,-2.119,-1.947,-1.632,-1.442,-1.152,-0.989,-0.735,-0.524,-0.37,-0.276,-0.256];
b.hands.left.palmAt[1]=0;
s.pose.deltas.palmHeight={hands:{left:{palmAt:[{},1,{}]}}};
s.timeline.tracks.palmHeight=lift.map(([t,w,e],i)=>{
 const frame=i%120;
 const j=Math.max(0,Math.min(36,Math.min(frame,120-frame)-9));
 return [t,.115+.005*w+.001*pad[j],e];
});
export default s;

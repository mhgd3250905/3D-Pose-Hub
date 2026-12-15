import original from './t-seated-straddle-lifts-r10b-sc1.js';
const s=structuredClone(original);
s.id='t-seated-straddle-lifts-r11';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {bodyX,TH,SH,reach} from './_fb4a-body.mjs';
// The four repetitions keep the original rhythm. Only the legs lift.
const {lift}=s.timeline.tracks;
const b=s.pose.base;
const hips={up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],14]]};
const pelvis=[0,0.151,0];
const hands=b.hands,feet={},deltas={},tracks={lift};
const spread=44*Math.PI/180;
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 hands[side].at[1]=0.37081;
 hands[side].elbowTwist=g*68.8;
 const hip=bodyX(pelvis,hips,[]).hip(side);
 // Vary horizontal reach with height to keep the same soft knee angle.
 const ankle=u=>{
  const y=.0645+u*0.065;
  const r=Math.sqrt(reach(TH,SH,177.5)**2-(y-hip[1])**2);
  return [hip[0]+g*r*Math.sin(spread),y,hip[2]+r*Math.cos(spread)];
 };
 const start=ankle(0);
 feet[side]={mode:'free',frame:'world',ankle:start,pole:[g*.37,.75,.28],
   rot:[[[1,0,0],-78],[[0,1,0],g*44]]};
 for(let i=0;i<3;i++){
  const k=side+'Ankle'+i,target=[...start];
  target[i]++;
  deltas[k]={feet:{[side]:{ankle:target}}};
  tracks[k]=lift.map(([t,u])=>[t,ankle(u)[i]-start[i],'linear']);
 }
}
s.pose={base:{pelvis,hips,chest:{waist:[[[1,0,0],29]]},hands,feet,
 constraints:[],solve:{vars:[],reg:{}}},deltas};
s.timeline.tracks=tracks;
export default s;

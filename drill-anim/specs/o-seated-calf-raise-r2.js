// The forefoot is the planted segment. Follow its hinge with the rear foot.
// The pelvis stays put while both knees rise. Keep two original up/hold/down cycles.
import original from './o-seated-calf-raise-rr1.js';
import { armDir, armWrist, DEG, sg } from './_home-armfix-r1.mjs';
const s=structuredClone(original);
s.id='o-seated-calf-raise-r2';
const t=s.timeline.tracks;
const b=s.pose.base;
b.pelvis=[0,.5408,.02];
s.pose.deltas={};
s.timeline.tracks={up:t.up,pitch:[],hinge:[],height:[],depth:[]};
const tracks=s.timeline.tracks;
for(const [time,u,ease] of t.up){
  const a=35*u, p=a*DEG, y=-.0640207653, z=.1457756;
  // V6 toe pad offset and small correction for the shoe deforming at the crease.
  const h=.0202-y*Math.cos(p)+z*Math.sin(p)+.00065*a/30;
  const d=.396+z*(1-Math.cos(p))-y*Math.sin(p)+.00117*a/30;
  tracks.height.push([time,h,ease]);
  tracks.depth.push([time,d,ease]);
  tracks.pitch.push([time,a,ease]);
  tracks.hinge.push([time,-a,ease]);
}
const delta=s.pose.deltas;
for(const k of ['pitch','height','depth'])delta[k]={feet:{}};
for(const side of ['left','right']){
  const x=sg(side)*.105;
  b.feet[side]={mode:'free',frame:'world',ankle:[x,0,0],rot:[[[1,0,0],0]],pole:[x,.75,1]};
  b.hands[side].wrist=armWrist(side,5,11,.482);
  b.hands[side].finger=armDir(side,5,7);
  delta.pitch.feet[side]={rot:[[{},1]]};
  delta.height.feet[side]={ankle:[{},1]};
  delta.depth.feet[side]={ankle:[{},{},1]};
}
s.v6={forefoot:{left:'hinge',right:'hinge'}};
export default s;

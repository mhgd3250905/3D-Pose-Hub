import source from './h-chair-lat-kn1.js';
import {build,keys,DEG,UA,FA} from './_home-armfix-r1.mjs';

// Keep the hands over the posts. Solve the horizontal hip position from
// the shoulder offset so the elbows stay just short of locking.
const sink=keys([[0,0],[.4,0],[2.6,1],[5,1],[7,.15]],8);
const lean=t=>78+12*sink(t);
const y=.899,z=.383,x=.193;
const reach2=UA**2+FA**2-2*UA*FA*Math.cos(172*DEG);
const pelvis=t=>{
  const a=lean(t)*DEG, py=.899-.012*sink(t);
  const sy=py+.406722*Math.cos(a)+.012425*Math.sin(a);
  const sz=.406722*Math.sin(a)-.012425*Math.cos(a);
  return [0,py,z-sz-Math.sqrt(reach2-(x-.187907)**2-(y-sy)**2)];
};
const hand=k=>({mode:'free',frame:'world',wrist:[k*x,y,z],normal:[0,-1,0],
  finger:[0,0,1],relax:0,pole:[k*.8,.6,.15]});
const p=build(8,{...source.pose.base,pelvis,
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],lean]]},
  hands:{left:hand(1),right:hand(-1)}},{sink});
export default {...source,id:'h-chair-lat-r2',revisionOf:source.id,
  alignBendPlanes:true,breath:0,fps:30,reviewed:false,releaseEligible:false,
  timeline:{duration:8,tracks:p.tracks},pose:{base:p.base,deltas:p.deltas}};

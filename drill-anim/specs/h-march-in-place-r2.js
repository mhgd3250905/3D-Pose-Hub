// Two complete right-left pairs in the eight-second demonstration.
// Start and finish on both feet. Spend .7 s raising a knee and .8 s returning.
import original from './h-march-in-place.js';
import { build, REST, UA, FA, sg } from './_home-armfix-r1.mjs';
const duration=8;
const smooth=x=>x*x*(3-2*x);
const step=t=>{
  const u=t-1;
  if(u<0||u>=6)return {phase:0,height:0};
  const n=Math.floor(u/1.5);
  const p=u-1.5*n;
  const v=p<.7?p/.7:(1.5-p)/.8;
  // Match lateral velocity across each handover, easing into and out of rest.
  const end=(n===0&&p<.7)||(n===3&&p>=.7);
  const speed=end?0:(p < .7 ? .7 : .8)/.75;
  const progress=v+(speed-1)*v*Math.max(0,1-v/.42)**2;
  const phase=(n%2===0?1:-1)*Math.sin(Math.PI*.5*progress);
  const height=smooth(Math.max(0,(v-.16)/.84));
  return {phase,height};
};
const phase=t=>step(t).phase;
const lift=(s,t)=>sg(s)*phase(t)<0?step(t).height:0;
const foot=s=>({
  mode:'floor',heading:sg(s)*4,floor:.0002,
  at:t=>[sg(s)*.09,.135*lift(s,t)],
  lift:t=>.14*lift(s,t),pitch:t=>4*lift(s,t),
  pole:t=>[sg(s)*.10-.09*phase(t),.44,.82],
});
function arm(s,t) {
  const drive=sg(s)*phase(t);
  const upper=(5+26*drive)*Math.PI/180;
  const lower=upper+(29+6*drive)*Math.PI/180;
  const [x,y,z]=REST.shoulder(s);
  return {
    wrist:[x+sg(s)*.065,y-UA*Math.cos(upper)-FA*Math.cos(lower),z+UA*Math.sin(upper)+FA*Math.sin(lower)],
    finger:[0,-Math.cos(lower),Math.sin(lower)],
  };
}
const hand=s=>({
  mode:'free',frame:'chest',wrist:t=>arm(s,t).wrist,finger:t=>arm(s,t).finger,
  normal:[-sg(s),0,0],poleUp:[sg(s)*.32,.90,-.38],
});
const motion=build(duration,{
  pelvis:t=>[.062*phase(t),.95+.003*phase(t)**2,.004],
  hips:{up:[0,1,0],front:[0,0,1]},
  chest:{waist:[[[0,1,0],t=>-3*phase(t)]]},
  hands:{left:hand('left'),right:hand('right')},feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}},
},{lift:t=>step(t).height});
export default {
  ...original,id:'h-march-in-place-r2',revisionOf:original.id,breath:0,alignBendPlanes:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
  camera:{...original.camera,at:1.7},stillAt:1.7,keyFrames:[0,1,1.7,2.5,3.2,4,4.7,5.5,6.2,7],
  reviewed:false,releaseEligible:false,
};

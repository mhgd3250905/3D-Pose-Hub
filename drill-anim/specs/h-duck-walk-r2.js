// Four short steps forward and four back. Shift onto the other leg
// while both shoes are down and keep the hands level with the shoulders.
import original from './h-duck-walk.js';
import { build, DEG, sg, keys } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, bodyX, add, sub, mul, dot, nrm, reach, win } from './_fb4a-body.mjs';

const duration=8, shift=[[0,0]];
const steps=['right','left','right','left','left','right','left','right'].map((side,i)=>{
  const start=i+.25, end=i+.8, x=-sg(side)*.092;
  shift.push([start,x],[end,x]);
  return {side,start,end,length:i<4?.16:-.16};
});
const sway=keys(shift,duration);
const hips={up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],31]]};
const yaw=18;
function ankle(side,t) {
  let z=0, lift=0;
  for(const step of steps)if(step.side===side){
    z+=step.length*win(t,step.start,step.end);
    if(t>step.start&&t<step.end)lift=.047*Math.sin(Math.PI*(t-step.start)/(step.end-step.start))**2;
  }
  return [sg(side)*.148,.084171+lift,z];
}
function pelvis(t) {
  const l=ankle('left',t)[2],r=ankle('right',t)[2];
  return [sway(t),.418,Math.min(l,r)+.17*Math.abs(l-r)-.122];
}
const body=t=>bodyX(pelvis(t),hips);
function foot(s) {
  const angle=sg(s)*yaw*DEG, forward=[Math.sin(angle),0,Math.cos(angle)];
  // Solve the two link lengths within the vertical plane of the shoe.
  // This keeps the knee on the toe line, even on the moving foot.
  function knee(t) {
    const a=ankle(s,t), d=sub(body(t).hip(s),a);
    const z=dot(d,forward), y=d[1];
    const cos=(dot(d,d)+SH*SH-TH*TH)/(2*SH*Math.hypot(z,y));
    const tilt=Math.acos(cos)+Math.atan2(z,y);
    return add(add(a,mul(forward,SH*Math.sin(tilt))),[0,SH*Math.cos(tilt),0]);
  }
  return {mode:'free',frame:'world',ankle:t=>ankle(s,t),rot:[[[0,1,0],sg(s)*yaw]],pole:knee};
}
function arm(s) {
  const finger=nrm([sg(s)*.06,0,1]);
  return {mode:'free',frame:'world',relax:0,finger,normal:[0,-1,0],
    wrist:t=>add(body(t).shoulder(s),mul(finger,reach(UA,FA,176))),
    pole:t=>add(body(t).shoulder(s),[sg(s)*.36,-.12,-.05])};
}
const motion=build(duration,{
  pelvis,hips,chest:{waist:[]},
  hands:{left:arm('left'),right:arm('right')},
  feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}}
},{walk:original.timeline.tracks.walk});
export default {...original,id:'h-duck-walk-r2',revisionOf:original.id,breath:0,
  alignBendPlanes:true,timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},reviewed:false,releaseEligible:false};

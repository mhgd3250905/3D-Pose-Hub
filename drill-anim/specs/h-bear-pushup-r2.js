import old from './h-bear-pushup.js';
import { build, DEG, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, sub, TH, UA, FA } from './_fb4a-body.mjs';
import { support, forefoot } from './_quad-support-r3.mjs';

const down = keys([[0,0],[.25,0],[1.45,1],[1.8,1],[2.8,0],[3.25,0],
  [4.45,1],[4.8,1],[5.8,0],[6,0]],6);
const kneeY=.086;
const {base,body,leg}=support(kneeY);
const S=body.shoulder('right'), H=body.hip('right');
const back=Math.hypot(S[0]-H[0],S[1]-H[1]);
const wy=.02978, wz=.195, advance=.19;

// Set the shoulder from the elbow angle. Intersect the trunk and thigh
// arcs above the stationary knee to keep both the back and forefeet stable.
function position(d) {
  const sx=advance*d;
  const sy=wy+Math.sqrt(reach(UA,FA,175-95*d)**2-sx*sx-(wz-S[2])**2);
  const dx=sx-H[0], dy=sy-kneeY, r=Math.hypot(dx,dy);
  const u=(r*r+back*back-TH*TH)/(2*r), v=Math.sqrt(back*back-u*u);
  const tilt=Math.atan2(dy,dx)/DEG-Math.atan2(v,u)/DEG
    -Math.atan2(S[1]-H[1],S[0]-H[0])/DEG+base.hips.rot[0][1];
  const hips={...base.hips,rot:[[[0,0,1],tilt]]};
  return {tilt,pelvis:sub([sx,sy,S[2]],bodyX([0,0,0],hips).shoulder('right'))};
}
const hand=sign=>({
  mode:'free',frame:'world',wrist:[0,wy,sign*wz],normal:[0,-1,0],
  finger:[1,sign===1?-.004:0,sign*.12],relax:0,
  pole:t=>[advance*down(t)-.5,.4,sign*(S[2]+.38)],
  elbowTwist:t=>-sign*(32+33*down(t)),
});
const motion=build(6,{
  ...base,pelvis:t=>position(down(t)).pelvis,
  hips:{...base.hips,rot:[[[0,0,1],t=>position(down(t)).tilt]]},
  hands:{left:hand(-1),right:hand(1)},feet:{left:leg('left'),right:leg('right')},
},{down,pad:()=>forefoot});

export default {...old,id:'h-bear-pushup-r2',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration:6,tracks:motion.tracks},
  v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,userAccepted:false,releaseEligible:false};

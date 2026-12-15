// Keep the original two-stage hip hinge. Use world-space targets so
// the shoulder-height reach does not drop with the torso.
import source,{probe} from './h-kang-squat.js';
import {build,sg,DEG} from './_home-armfix-r1.mjs';
import {UA,FA,add,sub,mul,cross,nrm,reach,bodyX} from './_fb4a-body.mjs';

const {duration,tracks:{drive}}=source.timeline;
const hips={up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],probe.leanOf]]};
const pelvis=t=>add(probe.pel(t),[0,.00017,0]);
const body=t=>bodyX(pelvis(t),{...hips,rot:[[[1,0,0],probe.leanOf(t)]]});
const down=body(2.6).hip('left');
const yaw=Math.atan2(.13-down[0],.06-down[2]);
function foot(s) {
  const g=sg(s),ankle=[g*.13,.08417,.06];
  const lateral=[Math.cos(yaw),0,-g*Math.sin(yaw)];
  return {mode:'free',frame:'world',ankle,rot:[[[0,1,0],g*yaw/DEG]],pole:t=>{
    // Avoid forcing the knee onto the shoe centreline at full extension.
    // Keep the hinge axis close to the foot's lateral direction throughout.
    const hip=body(t).hip(s);
    return add(hip,nrm(cross(sub(ankle,hip),lateral)));
  }};
}
function hand(s) {
  const g=sg(s),finger=nrm([g*.07,0,1]);
  return {mode:'free',frame:'world',relax:0,finger,normal:[0,-1,0],
    wrist:t=>add(body(t).shoulder(s),mul(finger,reach(UA,FA,176))),
    pole:t=>add(body(t).shoulder(s),[g*.36,-.12,-.05])};
}
const motion=build(duration,{pelvis,hips,chest:{waist:[]},
  hands:{left:hand('left'),right:hand('right')},
  feet:{left:foot('left'),right:foot('right')},constraints:[],solve:{vars:[],reg:{}}
},{drive});
export default {...source,id:'h-kang-squat-r3',revisionOf:'h-kang-squat-r2',
  alignBendPlanes:true,breath:0,timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},reviewed:false,releaseEligible:false};

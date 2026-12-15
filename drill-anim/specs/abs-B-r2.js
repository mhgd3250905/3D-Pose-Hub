// The original extension used the shorter v2 leg. Rotate the two
// current segments independently; the toes follow the shin.
import source from './abs-B-lfx1.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,TH,SH} from './_fb4a-body.mjs';

const {duration,tracks:{tuck,ext}}=source.timeline;
const stretch=keys(ext,duration),hold=keys(tuck,duration);
const base=source.pose.base;
// Fixed support calibrated to both accepted bar-grasp wrists.
const pelvis=[0,.51878,-.040391];
const hips={...base.hips,rot:[[[1,0,0],-14]]};
const body=bodyX(pelvis,hips);
function foot(s){
  const [x,y,z]=body.hip(s);
  const u=t=>s==='right'?stretch(t):0;
  const thigh=t=>(31-20*(1-hold(t)))*(1-u(t))+1.5*u(t);
  const shin=t=>111-109.5*u(t);
  const knee=t=>[x,y+TH*Math.sin(thigh(t)*DEG),z+TH*Math.cos(thigh(t)*DEG)];
  return {mode:'free',frame:'world',pole:knee,
    ankle:t=>[x,knee(t)[1]-SH*Math.sin(shin(t)*DEG),knee(t)[2]+SH*Math.cos(shin(t)*DEG)],
    rot:[[[1,0,0],t=>shin(t)-90+28*u(t)]]};
}
const motion=build(duration,{...base,pelvis,hips,
  chest:{waist:[[[1,0,0],12]]},feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}}
},{tuck,ext});
export default {...source,id:'abs-B-r2',revisionOf:source.id,solveShoulders:true,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas}};

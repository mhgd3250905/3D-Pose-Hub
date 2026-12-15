// Single-leg chair tap. Keep the right foot down and let the free
// ankle follow the shin instead of pointing toward the floor at depth.
import source from './h-pistol-box-squat-r3.js';
import {build,sg,DEG} from './_home-armfix-r1.mjs';
import {REST,TH,SH,UA,FA,sub,add,mul,nrm,cross,rotV,bodyX,reach} from './_fb4a-body.mjs';

const {duration,tracks:{load}}=source.timeline;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const depth=t=>load[Math.round(30*t)%load.length][1];
const pitch=t=>5+25*depth(t);
const pelvis=t=>[-.126,.9533-.3078*depth(t),.025-.179*depth(t)];
const hip=(s,t)=>add(pelvis(t),rotV(sub(REST.hip(s),REST.pelvis),X,pitch(t)));
const ankle=[-.179,.08417,.052];
const freeLength=reach(TH,SH,175);
function free(t) {
  const [x,y,z]=hip('left',t),lift=.227+.071*depth(t);
  const forward=Math.sqrt(freeLength**2-(lift-y)**2-.047**2);
  return {ankle:[x+.047,lift,z+forward],pitch:6-Math.atan2(forward,y-lift)/DEG};
}
const feet={
  left:{mode:'free',frame:'world',ankle:t=>free(t).ankle,rot:[[X,t=>free(t).pitch]],
    pole:t=>add(hip('left',t),nrm(cross(sub(free(t).ankle,hip('left',t)),X)))},
  right:{mode:'free',frame:'world',ankle,rot:[[X,0]],
    pole:t=>{
      const H=hip('right',t);
      return add(H,add(nrm(cross(sub(ankle,H),X)),[.05,0,0]));
    }},
};
const hand=s=>{
  const g=sg(s),finger=nrm([g*.10,0,1]);
  const shoulder=t=>bodyX(pelvis(t),{up:Y,front:Z,rot:[[X,pitch(t)]]},[[X,-2-6*depth(t)]]).shoulder(s);
  return {mode:'free',frame:'world',wrist:t=>add(shoulder(t),mul(finger,reach(UA,FA,171))),
    normal:[0,-1,0],finger,pole:t=>add(shoulder(t),[g*.35,-.13,0])};
};
const p=build(duration,{pelvis,hips:{up:Y,front:Z,rot:[[X,pitch]]},
  chest:{waist:[[X,t=>-2-6*depth(t)]]},hands:{left:hand('left'),right:hand('right')},feet,
  constraints:[],solve:{vars:[],reg:{}}},{load});
export default {...source,id:'h-pistol-box-squat-r5',revisionOf:'h-pistol-box-squat-r4',
  alignBendPlanes:true,breath:0,timeline:{duration,tracks:p.tracks},
  pose:{base:p.base,deltas:p.deltas},reviewed:false,releaseEligible:false};

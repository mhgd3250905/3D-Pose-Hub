import original from './serratus-A-lfx1.js';
import {build,DEG} from '../lib/home-anim.mjs';
import {sampleTrack} from './_draft-native8-r1.mjs';
import {TH,SH,UA,FA,bodyX,reach,sub,bisect,add,len} from './_fb4a-body.mjs';

const hips=tilt=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest=bodyX([0,0,0],hips(0)), S=rest.shoulder('left'), H=rest.hip('left');
const span=Math.hypot(H[0]-S[0],H[1]-S[1]);
const offset=Math.atan2(H[1]-S[1],H[0]-S[0])/DEG;
const wy=.02978, pitch=62, q=pitch*DEG;
const ay=.02025+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
const sx=.015,wz=.19,fz=.10;
const arm=reach(UA,FA,178),leg=Math.sqrt(reach(TH,SH,175)**2-(fz-H[2])**2);
const sy=wy+Math.sqrt(arm**2-sx*sx-(wz-S[2])**2);
const slope=Math.asin((ay-sy)/(span+leg));
const ax=sx+(span+leg)*Math.cos(slope),hy=ay-leg*Math.sin(slope);

// Measure the scapular offset in the chest frame before solving either arm.
// Keep both forefeet fixed and pivot the straight trunk around the hip.
export function scapularPlank(old,id,follow) {
  const {duration,tracks:{scap}}=old.timeline;
  const amplitude=old.pose.deltas.scap.shoulders.shift[2];
  function pose(t) {
    const shift=amplitude*sampleTrack(scap,duration,t);
    const y=hy+follow*shift;
    const hip=[ax-Math.sqrt(leg**2-(y-ay)**2),y,H[2]];
    const pelvis=d=>sub(hip,bodyX([0,0,0],hips(d)).hip('left'));
    const tilt=bisect(d=>{
      const body=bodyX(pelvis(d),hips(d));
      const shoulder=add(body.shoulder('left'),body.dirUp([0,0,shift]));
      return len(sub(shoulder,[0,wy,wz]))-arm;
    },slope/DEG-offset-8,slope/DEG-offset+8,24);
    return {tilt,pelvis:pelvis(tilt)};
  }
  const frames=Array.from({length:duration*30},(_,i)=>pose(i/30));
  const at=t=>frames[Math.round(t*30)%frames.length];
  const hand=sign=>({mode:'free',frame:'world',wrist:[0,wy,sign*wz],
    finger:[-1,sign===1?0:-.004,sign*.02],normal:[0,-1,0],relax:0,
    pole:[.42,.3,sign*.47],upperArmTwist:sign*9,elbowTwist:sign*40});
  const foot=sign=>({mode:'free',frame:'world',ankle:[ax,ay,sign*fz],
    rot:[[[1,0,0],pitch],[[0,1,0],-90]],pole:[.85,-.48,sign*(H[2]+fz)/2]});
  const motion=build(duration,{
    pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
    shoulders:{shift:[0,0,0]},
    hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
    constraints:[],solve:{vars:[],reg:{}},
  },{scap,pad:()=>-pitch});
  motion.deltas.scap=old.pose.deltas.scap;
  return {...old,id,revisionOf:old.id,alignBendPlanes:true,solveShoulders:true,
    pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
    v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,releaseEligible:false,userAccepted:false};
}

export default scapularPlank(original,'serratus-A-lfx2',.24);

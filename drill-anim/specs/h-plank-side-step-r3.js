import original from './h-plank-side-step-r2.js';
import {build,DEG} from '../lib/home-anim.mjs';
import {TH,SH,UA,FA,bodyX,reach,sub} from './_fb4a-body.mjs';

const hips=tilt=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest=bodyX([0,0,0],hips(0)), S=rest.shoulder('left'), H=rest.hip('left');
const span=Math.hypot(H[0]-S[0],H[1]-S[1]);
const offset=Math.atan2(H[1]-S[1],H[0]-S[0])/DEG;
const wy=.02978, pitch=62, q=pitch*DEG;
const ankleY=.02073+.1457756*Math.sin(q)+.0640207653*Math.cos(q);

// Solve the shoulder height and body slope from the fixed palm, leg
// reach and toe pad, keeping the hips on the shoulder-to-ankle line.
export function plankAt(sx,wz,fz,ground=0) {
  const ay=ankleY+ground;
  const sy=wy+Math.sqrt(reach(UA,FA,175)**2-sx*sx-(wz-S[2])**2);
  const leg=Math.sqrt(reach(TH,SH,175)**2-(fz-H[2])**2);
  const slope=Math.asin((ay-sy)/(span+leg));
  const tilt=slope/DEG-offset;
  const pelvis=sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const hip=bodyX(pelvis,hips(tilt)).hip('left');
  return {pelvis,tilt,hip,ax:sx+(span+leg)*Math.cos(slope),ay};
}
export function straightPlank(old,id,body,wz,ankle,tracks,props=old.props) {
  const duration=old.timeline.duration;
  const hand=sign=>({mode:'free',frame:'world',wrist:[0,wy,sign*wz],
    finger:[-1,sign===1?0:-.004,-sign*.12],normal:[0,-1,0],relax:0,
    pole:[.4,.3,sign*.65],upperArmTwist:sign*9,elbowTwist:sign*29});
  const foot=sign=>({mode:'free',frame:'world',ankle:t=>ankle(t,sign),
    rot:[[[1,0,0],pitch],[[0,1,0],-90]],
    pole:t=>[.85,-.48,(ankle(t,sign)[2]+sign*H[2])/2]});
  const motion=build(duration,{
    pelvis:t=>body(t).pelvis,hips:hips(t=>body(t).tilt),
    hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
    constraints:[],solve:{vars:[],reg:{}},
  },{...tracks,pad:()=>-pitch});
  return {...old,id,revisionOf:old.id,alignBendPlanes:true,fps:30,props,
    pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
    v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,releaseEligible:false,userAccepted:false};
}

const {ur,ul,step}=original.timeline.tracks;
const body=plankAt(-.009,.21,.16);
function point(t,sign) {
  const u=(sign===1?ul:ur)[Math.round(t*30)%ur.length][1];
  const lift=Math.sin(Math.PI*u);
  const z=.16+.16*u, y=body.ay+.045*lift;
  const [hx,hy,hz]=body.hip;
  const x=hx+Math.sqrt(reach(TH,SH,175-17*lift)**2-(y-hy)**2-(z-hz)**2);
  return [x,y,sign*z];
}
export default straightPlank(original,'h-plank-side-step-r3',()=>body,.21,point,{ur,ul,step});

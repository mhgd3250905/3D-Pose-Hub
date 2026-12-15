import old from './triceps-A-r2.js';
import {build,DEG} from '../lib/home-anim.mjs';
import {bodyX,reach,TH,SH,UA,FA,sub} from './_fb4a-body.mjs';
import {sampleTrack} from './_draft-native8-r1.mjs';

const hips=d=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],d]]});
const rest=bodyX([0,0,0],hips(0)),H=rest.hip('left'),S=rest.shoulder('left');
const width=.164,wy=.02978,fz=.10;
const span=Math.hypot(H[0]-S[0],H[1]-S[1])+Math.sqrt(reach(TH,SH,175)**2-(fz-H[2])**2);
const offset=Math.atan2(H[1]-S[1],H[0]-S[0])/DEG;
const {duration,tracks:{down}}=old.timeline;
function position(t){
  const d=sampleTrack(down,duration,t), pitch=58+23*d,q=pitch*DEG;
  const ax=1.188+.1457756*Math.cos(q)-.0640207653*Math.sin(q);
  const ay=.02032+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  // The shoulder lies on both the ankle-to-shoulder and wrist-to-shoulder arcs.
  const arm=Math.sqrt(reach(UA,FA,176-118*d)**2-(width-S[2])**2);
  const r=Math.hypot(ax,ay-wy),u=(r*r+arm*arm-span*span)/(2*r);
  const v=Math.sqrt(arm*arm-u*u);
  const sx=(u*ax-v*(ay-wy))/r, sy=wy+(u*(ay-wy)+v*ax)/r;
  const tilt=Math.atan2(ay-sy,ax-sx)/DEG-offset;
  const pelvis=sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('left'));
  return {pelvis,tilt,pitch,ax,ay,d};
}
const frames=Array.from({length:duration*30},(_,i)=>position(i/30));
const at=t=>frames[Math.round(t*30)%frames.length];
const hand=sign=>({mode:'free',frame:'world',wrist:[0,wy,sign*width],
  finger:[-1,sign===1?0:-.004,-sign*.12],normal:[0,-1,0],relax:0,
  pole:[.46,.28,sign*.32],elbowTwist:t=>sign*(68+20*at(t).d)});
const foot=sign=>({mode:'free',frame:'world',ankle:t=>[at(t).ax,at(t).ay,sign*fz],
  rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],-90]],pole:[.81,-.4,sign*.09]});
const motion=build(duration,{pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}}},
  {down,pad:t=>-at(t).pitch});
export default {...old,id:'triceps-A-r3',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
  v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,userAccepted:false,releaseEligible:false};

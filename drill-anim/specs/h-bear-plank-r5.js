import original from './h-bear-plank-r4.js';
import {build,DEG} from '../lib/home-anim.mjs';
import {sampleTrack} from './_draft-native8-r1.mjs';
import {TH,SH,UA,FA,bodyX,reach,sub,bisect} from './_fb4a-body.mjs';

const hips=tilt=>({up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest=bodyX([0,0,0],hips(0)),S=rest.shoulder('right'),H=rest.hip('right');
const arm=Math.sqrt(reach(UA,FA,175)**2-(S[2]-.208)**2),wy=.02978;
const back=Math.hypot(S[0]-H[0],S[1]-H[1]);
const offset=Math.atan2(S[1]-H[1],S[0]-H[0])/DEG;

// The shoe rolls about the toe pad. The knee stays directly above the
// same spot even when the thigh leans backward during a rock.
function ankle(pitch){
  const q=pitch*DEG;
  return [-.845-.1457756*Math.cos(q)+.0640207653*Math.sin(q),
    .02036+.1457756*Math.sin(q)+.0640207653*Math.cos(q)];
}
export function bearAt(sx,ky){
  const kx=-.449,sy=wy+Math.sqrt(arm*arm-sx*sx);
  const pitch=bisect(p=>{const [x,y]=ankle(p);return Math.hypot(kx-x,ky-y)-SH},46,82,30);
  const [ax,ay]=ankle(pitch);
  const dx=sx-kx,dy=sy-ky,r=Math.hypot(dx,dy);
  const u=(r*r+back*back-TH*TH)/(2*r),v=Math.sqrt(back*back-u*u);
  const tilt=(Math.atan2(dy,dx)-Math.atan2(v,u))/DEG-offset;
  const pelvis=sub([sx,sy,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('right'));
  return {pelvis,tilt,pitch,ax,ay,kx,ky,sx,sy};
}
export function bearMotion(old,id,tracks,pose,customHand){
  const {duration}=old.timeline;
  const frames=Array.from({length:duration*30},(_,i)=>pose(i/30));
  const at=t=>frames[Math.round(t*30)%frames.length];
  const hand=sign=>customHand?customHand(sign,at):({
    mode:'free',frame:'world',wrist:[0,wy,sign*.208],normal:[0,-1,0],
    finger:[1,sign===1?-.004:0,sign*.12],relax:0,
    pole:t=>[at(t).sx-.50,.35,sign*.568],
    elbowTwist:t=>-sign*(at(t).twist??31.35-26*at(t).sx),
  });
  const foot=sign=>({mode:'free',frame:'world',ankle:t=>[at(t).ax,at(t).ay,sign*H[2]],
    rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],90]],
    pole:t=>[at(t).kx,at(t).ky,sign*H[2]]});
  const motion=build(duration,{pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
    hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},
    constraints:[],solve:{vars:[],reg:{}}},{...tracks,pad:t=>-at(t).pitch});
  return {...old,id,revisionOf:old.id,alignBendPlanes:true,
    pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
    v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,userAccepted:false,releaseEligible:false};
}
const {duration,tracks:{hover}}=original.timeline;
export default bearMotion(original,'h-bear-plank-r5',{hover},
  t=>bearAt(0,.05668+.030*sampleTrack(hover,duration,t)));

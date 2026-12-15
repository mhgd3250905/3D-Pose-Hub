import old from './t-high-plank-back-kick.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { add, bisect, bodyX, reach, TH, SH, UA, FA, sub } from './_fb4a-body.mjs';

const hips = tilt => ({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0],hips(0));
const H = rest.hip('left'), shift=[0,0,.02], S=add(rest.shoulder('left'),rest.dirUp(shift));
const wz=.21, wy=.02978, sx=-.009, pitch=62, spread=40*DEG;
const sy=wy+Math.sqrt(reach(UA,FA,175)**2-sx*sx-(wz-S[2])**2);
const ay=.02025+.1457756*Math.sin(pitch*DEG)+.0640207653*Math.cos(pitch*DEG);
const length=reach(TH,SH,175), span=Math.hypot(H[0]-S[0],H[1]-S[1]);
// Solve a straight plank in side view. The kick remains in the vertical
// plane through the hip and its planted foot, even at full extension.
const slope=bisect(a=>span*Math.sin(a)+length*Math.sin(Math.atan(Math.tan(a)*Math.cos(spread)))+sy-ay,-1,0);
const tilt=(slope-Math.atan2(H[1]-S[1],H[0]-S[0]))/DEG;
const frame=bodyX([0,0,0],hips(tilt));
const pelvis=sub([sx,sy,S[2]],add(frame.shoulder('left'),frame.dirUp(shift)));
const [hx,hy,hz]=bodyX(pelvis,hips(tilt)).hip('left');
const start=Math.asin((ay-hy)/length), lift=.135-start;
const {kR,kL}=old.timeline.tracks;
const k=(track,t)=>track[Math.round(t*30)%track.length][1];
const hand=sign=>({mode:'free',frame:'world',wrist:[0,wy,sign*wz],
  finger:[-1,sign===1?0:-.004,-sign*.12],normal:[0,-1,0],relax:0,
  pole:[.4,.3,sign*.65],upperArmTwist:sign*9,elbowTwist:sign*29});
function foot(sign,track) {
  const dir=[Math.cos(spread),0,sign*Math.sin(spread)];
  const point=(d,y)=>[hx+d*dir[0],hy+y,sign*hz+d*dir[2]];
  return {mode:'free',frame:'world',pole:point(.4,-.65),
    ankle:t=>{
      const a=start+lift*k(track,t);
      return point(length*Math.cos(a),length*Math.sin(a));
    },
    rot:[[[1,0,0],t=>pitch+(120-pitch+lift/DEG)*k(track,t)],[[0,1,0],-90-sign*40]]};
}
const motion=build(8,{shoulders:{shift},pelvis,hips:hips(tilt),hands:{left:hand(1),right:hand(-1)},
  feet:{left:foot(1,kL),right:foot(-1,kR)},constraints:[],solve:{vars:[],reg:{}}},
  {kR,kL,padR:t=>pitch*(k(kR,t)-1),padL:t=>pitch*(k(kL,t)-1)});
export default {...old,id:old.id+'-r2',revisionOf:old.id,alignBendPlanes:true,solveShoulders:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration:8,tracks:motion.tracks},
  v6:{forefoot:{left:'padL',right:'padR'}},reviewed:false,releaseEligible:false,userAccepted:false};


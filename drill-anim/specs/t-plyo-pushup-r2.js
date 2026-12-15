// Both palms rise over their original marks. The ankle rolls over the V6
// toe joint while the shoulders, hips and ankles stay on a single line.
import old from './t-plyo-pushup.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, sub } from './_fb4a-body.mjs';

const hips = tilt => ({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0], hips(0)), S = rest.shoulder('left'), H = rest.hip('left');
const [dx,dy] = sub(H,S), slope = Math.atan2(dy,dx)/DEG;
const length = Math.hypot(dx,dy)+Math.sqrt(reach(TH,SH,175)**2-(.1-H[2])**2);
export function plank(y) {
  const pitch=58+70*(.51-y), q=pitch*DEG;
  const ax=1.223+.1457756*Math.cos(q)-.0640207653*Math.sin(q);
  const ay=.02032+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  const x=ax-Math.sqrt(length**2-(y-ay)**2);
  const tilt=Math.asin((ay-y)/length)/DEG-slope;
  return {pelvis:sub([x,y,S[2]],bodyX([0,0,0],hips(tilt)).shoulder('left')),tilt,pitch,ax,ay};
}

// Cubic height segments. Specify velocity at release and contact to avoid
// pausing in mid-push or at touchdown. Units are metres and frames.
export function curve(i,points) {
  const k=points.findIndex(([f])=>f>i);
  if(k<0)return points.at(-1)[1];
  const [a,h,v=0]=points[k-1],[b,g,w=0]=points[k],d=b-a,u=(i-a)/d;
  return h+(g-h)*u*u*(3-2*u)+d*u*(1-u)*(v*(1-u)-w*u);
}
export function airborne(base,hands,tracks,at) {
  const {duration}=base.timeline;
  const foot=sign=>({
    mode:'free',frame:'world',ankle:t=>[at(t).ax,at(t).ay,.10*sign],
    rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],-90]],pole:[.79,-.3,.085*sign],
  });
  const m=build(duration,{
    pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
    hands:{left:hands(1),right:hands(-1)},feet:{left:foot(1),right:foot(-1)},
    constraints:[],solve:{vars:[],reg:{}},
  },{...tracks,toe:t=>-at(t).pitch});
  return {...base,id:base.id+'-r2',revisionOf:base.id,alignBendPlanes:true,
    timeline:{duration,tracks:m.tracks},pose:{base:m.base,deltas:m.deltas},
    v6:{forefoot:{left:'toe',right:'toe'}},reviewed:false,userAccepted:false,releaseEligible:false};
}

const frame=t=>Math.round(30*t)%90;
const rise=.082;
const poses=Array.from({length:90},(_,i)=>{
  const u=(i-48)/21, flight=Math.max(0,4*u*(1-u));
  const y=curve(i,[[0,.5128],[9,.5128],[30,.25],[48,.498,.0168],
    [69,.496,-.0172],[76,.43],[90,.5128]]);
  return {...plank(y),flight:flight*(.72+.28*flight)};
});
const at=t=>poses[frame(t)];
const hand=sign=>({
  mode:'free',frame:'world',relax:0,
  wrist:t=>[.029,.02978+rise*at(t).flight,sign*.19],
  finger:[-1,sign>0?0:-.004,sign*.08],normal:[0,-1,0],pole:[.42,.3,sign*.5],
  upperArmTwist:sign*9,elbowTwist:sign*47,
});
export default airborne(old,hand,{push:t=>+(frame(t)>30&&frame(t)<69),flight:t=>at(t).flight},at);

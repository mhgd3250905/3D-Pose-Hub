// One continuous sweep under the shoulders and a straight-arm return.
// Only the ball of the foot pivots. Reconstruct the shoulder from the
// arm and spine spans after setting the hip height and waist extension.
import original from './h-hindu-pushup.js';
import {build,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,midJoint,TH,SH,UA,FA,reach} from './_fb3h-body.mjs';
import {curve} from './t-plyo-pushup-r2.js';

const duration=8,Z=[0,0,1],W=[0,.02978,0],half=.214;
const hips=a=>({up:[-1,0,0],front:[0,-1,0],rot:[[Z,a]]});
const leg=Math.sqrt(reach(TH,SH,175)**2-(.1-.081543)**2);
const elbow=t=>curve(t,[[0,175],[18,175],[29,120,-5.5],[46,71,-1.6],[73,55,-.75],[86,51.5],[96,61,2.1],[126,175],[240,175]]);
const height=t=>curve(t,[[0,.745],[19,.745],[25,.729,-.006],[46,.533,-.0065],[73,.325,-.006],[94,.215,-.003],[125,.166],[144,.166],[172,.438,.011],[206,.67,.005],[226,.745]]);
const extension=t=>curve(t,[[0,0],[25,0],[73,-7,-.26],[94,-13,-.38],[125,-22],[144,-22],[173,-10,.28],[219,0]]);
function pose(i){
  const y=height(i),ext=extension(i);
  const u=(y-.166)/(.745-.166);
  const pitch=75-29*u-(i>144 ? 12*Math.sin(u*Math.PI)**2:0),q=pitch*DEG;
  const ax=1.14+.1457756*Math.cos(q)-.0640207653*Math.sin(q);
  const ay=.02058+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  const x=ax-Math.sqrt(leg**2-(ay-y)**2);
  const zero=bodyX([0,0,0],hips(0),[[Z,ext]]);
  const S=zero.shoulder('left'),H=zero.hip('left'),[dx,dy]=sub(H,S);
  const trunk=Math.hypot(dx,dy);
  const arm=Math.sqrt(reach(UA,FA,elbow(i))**2-(half-S[2])**2);
  const [sx,sy]=midJoint(W,[x,y,0],arm,trunk,[-1,1,0]);
  const tilt=(Math.atan2(y-sy,x-sx)-Math.atan2(dy,dx))/DEG;
  const pelvis=sub([x,y,H[2]],bodyX([0,0,0],hips(tilt)).hip('left'));
  return {pelvis,tilt,ext,pitch,ax,ay,sx,sy};
}
const poses=Array.from({length:240},(_,i)=>pose(i));
const at=t=>poses[Math.round(t*30)%240];
const hand=g=>({mode:'free',frame:'world',wrist:[W[0],W[1],half*g],relax:0,
  finger:[-1,g===1?0:-.004,g*.11],normal:[0,-1,0],pole:[.42,.31,g*.48],elbowTwist:g*39});
const foot=g=>({mode:'free',frame:'world',ankle:t=>[at(t).ax,at(t).ay,.1*g],
  rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],-90]],pole:[.80,-.55,.088*g]});
const g=build(duration,{pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
  chest:{waist:[[Z,t=>at(t).ext]]},hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}}
},{sweep:original.timeline.tracks.sweep,toe:t=>-at(t).pitch});
export default {...original,id:'h-hindu-pushup-r2',revisionOf:original.id,breath:0,alignBendPlanes:true,
  timeline:{duration,tracks:g.tracks},pose:{base:g.base,deltas:g.deltas},
  v6:{forefoot:{left:'toe',right:'toe'}},reviewed:false,userAccepted:false,releaseEligible:false};

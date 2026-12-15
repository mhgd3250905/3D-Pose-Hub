// Rotate a straight shoulder–hip–ankle line around the planted feet.
// The visible wall face is x=0. Seat the palms on that plane throughout.
import old from './h-wall-pushup.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,bisect,TH,SH,UA,FA,reach} from './_fb4a-body.mjs';

const {duration,tracks:{down}}=old.timeline;
const depth=keys(down,duration);
const hips=a=>({up:[0,1,0],front:[-1,0,0],rot:[[[0,0,1],a]]});
const rest=bodyX([0,0,0],hips(0)),S=rest.shoulder('left'),H=rest.hip('left');
const [dx,dy]=sub(S,H),offset=Math.atan2(-dx,dy);
const leg=Math.sqrt(reach(TH,SH,176)**2-(.088-H[2])**2);
const span=Math.hypot(dx,dy)+leg;
const footX=.889,footY=.0841,wx=.02978,wy=1.267,wz=.215;
function pose(t){
  const u=depth(t),length=reach(UA,FA,175-113*u);
  const angle=bisect(a=>Math.hypot(footX-span*Math.sin(a)-wx,footY+span*Math.cos(a)-wy,S[2]-wz)-length,.1,.58,26);
  const tilt=(angle-offset)/DEG;
  const hip=[footX-leg*Math.sin(angle),footY+leg*Math.cos(angle),H[2]];
  return {u,tilt,pelvis:sub(hip,bodyX([0,0,0],hips(tilt)).hip('left'))};
}
const poses=Array.from({length:duration*30},(_,i)=>pose(i/30));
const at=t=>poses[Math.round(t*30)%poses.length];
const hand=g=>({mode:'free',frame:'world',wrist:[wx,wy,g*wz],
  finger:[g===1?0:-.004,1,g*.04],normal:[-1,0,0],relax:0,
  pole:[.52,.95,g*.373],elbowTwist:t=>-g*(24+12*at(t).u+45*at(t).u**2)});
const foot=g=>({mode:'free',frame:'world',ankle:[footX,footY,g*.088],
  pole:[.1,.48,g*.085],rot:[[[0,1,0],-90]]});
const m=build(duration,{
  pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}}
},{down});
export default {...old,id:'h-wall-pushup-r2',revisionOf:old.id,breath:0,
  pose:{base:m.base,deltas:m.deltas},timeline:{duration,tracks:m.tracks},
  reviewed:false,userAccepted:false,releaseEligible:false};

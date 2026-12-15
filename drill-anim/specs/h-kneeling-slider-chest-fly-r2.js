// The knees are the pivot. Derive shoulder height from slider spacing
// and constant arm length, then rotate thigh and trunk together.
import previous from './h-kneeling-slider-chest-fly.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,TH,SH,UA,FA,reach} from './_fb4a-body.mjs';
const {duration,tracks:{fly}}=previous.timeline;
const phase=keys(fly,duration);
const hips=a=>({up:[1,0,0],front:[0,-1,0],rot:[[[0,0,1],a]]});
const rest=bodyX([0,0,0],hips(0)),H=rest.hip('right'),S=rest.shoulder('right');
const [dx,dy]=sub(S,H),offset=Math.atan2(dy,dx),span=TH+Math.hypot(dx,dy);
const kx=-.8,ky=.0528,ay=.2384,wy=.037;
function pose(t){
  const u=phase(t),width=.195+.418*u;
  // Fix the fore-aft coordinate as the discs slide laterally.
  const x=-.018;
  const distance=Math.hypot(x-kx,ky-wy);
  const length2=reach(UA,FA,160)**2-(width-S[2])**2;
  const slope=Math.acos((span**2+distance**2-length2)/(2*span*distance))
    +Math.atan2(wy-ky,x-kx);
  const tilt=(slope-offset)/DEG;
  const hip=[kx+TH*Math.cos(slope),ky+TH*Math.sin(slope),H[2]];
  return {width,tilt,x,
    pelvis:sub(hip,bodyX([0,0,0],hips(tilt)).hip('right'))};
}
const hand=g=>({mode:'free',frame:'world',relax:0,
  wrist:t=>[pose(t).x,wy,g*pose(t).width],normal:[0,-1,0],
  finger:t=>[1,0,g*(.13+.28*phase(t))],pole:[-.54,.28,g*.215]});
const foot=g=>({mode:'free',frame:'world',ankle:[kx-Math.sqrt(SH**2-(ay-ky)**2),ay,g*H[2]],
  pole:[kx,ky,g*H[2]],rot:[[[1,0,0],78],[[0,1,0],90]]});
const m=build(duration,{
  pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).tilt),
  hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},
  constraints:[],solve:{vars:[],reg:{}}
},{fly});
export default {...previous,id:'h-kneeling-slider-chest-fly-r2',revisionOf:previous.id,
  timeline:{duration,tracks:m.tracks},pose:{base:m.base,deltas:m.deltas}};

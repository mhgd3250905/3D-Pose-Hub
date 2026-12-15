// Archer push-up. Translate the shoulder centre and pelvis together. The
// extended arm and both legs stay long, with the toes fixed during the roll.
import old from './h-archer-pushup-r2.js';
import { depth,leftRep,rightRep } from './_pushup-advanced-r1.mjs';
import { build,DEG } from './_home-armfix-r1.mjs';
import { bodyX,reach,TH,SH,UA,FA,sub,lerp } from './_fb4a-body.mjs';

const hips=a=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],a]]});
const rest=bodyX([0,0,0],hips(0));
const H=rest.hip('left'),S=rest.shoulder('left'),trunk=sub(H,S);
const restAngle=Math.atan2(trunk[1],trunk[0])/DEG;
const wx=.058,wy=.02978,wz=.475;
const poses=new Map();
function pose(t){
  const a=depth(t),sign=t<4?1:-1;
  const side=.156*a;
  if(poses.has(side*sign))return poses.get(side*sign);
  const pitch=lerp(58,78,a),q=pitch*DEG;
  const x=1.223+.1457756*Math.cos(q)-.0640207653*Math.sin(q);
  const y=.02032+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
  // Intersect the wrist and ankle reach circles after removing lateral travel.
  const plank=Math.hypot(trunk[0],trunk[1])+Math.sqrt(reach(TH,SH,176)**2-side**2);
  const armSq=reach(UA,FA,175)**2-(wz-S[2]+side)**2;
  const dx=x-wx,dy=y-wy,d=Math.hypot(dx,dy);
  const u=(armSq+d*d-plank*plank)/(2*d),v=Math.sqrt(armSq-u*u);
  const shoulder=[wx+(u*dx-v*dy)/d,wy+(u*dy+v*dx)/d,S[2]+sign*side];
  const tilt=Math.atan2(y-shoulder[1],x-shoulder[0])/DEG-restAngle;
  const pelvis=sub(shoulder,bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const state={pelvis,tilt,x,y,pitch};
  poses.set(side*sign,state);
  return state;
}
const hand=g=>({
  mode:'free',frame:'world',wrist:[wx,wy,g*wz],finger:[-.56,g===1?0:-.004,g*.83],
  normal:[0,-1,0],relax:0,pole:[.45,.24,g*.61],elbowTwist:t=>g*(-25+27*(g===1?leftRep(t):rightRep(t))-12*(g===1?rightRep(t):leftRep(t))),
});
const foot=g=>({
  mode:'free',frame:'world',ankle:t=>[pose(t).x,pose(t).y,g*H[2]],
  rot:[[[1,0,0],t=>pose(t).pitch],[[0,1,0],-90]],pole:[.79,-.3,g*.082],
});
const m=build(8,{
  pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).tilt),
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}},
},{down:depth,leftBias:leftRep,rightBias:rightRep,hinge:t=>-pose(t).pitch});
export default {...old,id:'h-archer-pushup-r3',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:m.base,deltas:m.deltas},timeline:{duration:8,tracks:m.tracks},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false,userAccepted:false,releaseEligible:false};

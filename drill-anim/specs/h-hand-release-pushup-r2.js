// Let the chest and thighs settle first. Keep their pose frozen while
// both palms leave the floor and return, then press back up as one unit.
import old from './h-hand-release-pushup.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, lerp } from './_fb4a-body.mjs';

const lower=keys([[0,0],[.28,0],[1.4,1],[2.46,1],[3.70,0]],4);
const release=keys([[0,0],[1.52,0],[1.82,1],[2.06,1],[2.35,0]],4);
const Z=[0,0,1];
const hips=a=>({up:[-1,0,0],front:[0,-1,0],rot:[[Z,a]]});
const rest=bodyX([0,0,0],hips(0));
const H=rest.hip('left'), S=rest.shoulder('left'), trunk=sub(H,S);
const wx=.055,wy=.02978,wz=.259,az=.09;
const lowY=.147,lowTilt=5,lowBend=-7.84,lowKnee=150.08;
const pitch=a=>lerp(55,86,a);
function ankle(a){
  const q=pitch(a)*DEG;
  return [1.220+.1457756*Math.cos(q)-.0640207653*Math.sin(q),
    .02032+.1457756*Math.sin(q)+.0640207653*Math.cos(q)];
}
const leg=k=>Math.sqrt(reach(TH,SH,k)**2-(az-H[2])**2);
function top(){
  const [x,y]=ankle(0),dx=x-wx,dy=y-wy,d=Math.hypot(dx,dy);
  const length=Math.hypot(trunk[0],trunk[1])+leg(176);
  const armSq=reach(UA,FA,175)**2-(wz-S[2])**2;
  const u=(armSq+d*d-length*length)/(2*d),v=Math.sqrt(armSq-u*u);
  const shoulder=[wx+(u*dx-v*dy)/d,wy+(u*dy+v*dx)/d,S[2]];
  const tilt=(Math.atan2(y-shoulder[1],x-shoulder[0])-Math.atan2(trunk[1],trunk[0]))/DEG;
  return {tilt,y:sub(shoulder,bodyX([0,0,0],hips(tilt)).shoulder('left'))[1]};
}
const high=top();
const tilt=t=>lerp(high.tilt,lowTilt,lower(t));
function pelvis(t){
  const a=lower(t), [x,y]=ankle(a),py=lerp(high.y,lowY,a);
  const h=bodyX([0,py,0],hips(tilt(t))).hip('left');
  const dx=Math.sqrt(leg(lerp(176,lowKnee,a**3))**2-(y-h[1])**2);
  return [x-h[0]-dx,py,0];
}
const hand=g=>({
  mode:'free',frame:'world',wrist:t=>[wx,wy+.038*release(t),g*wz],
  finger:[-1,g===1?0:-.004,g*.16],normal:[0,-1,0],relax:0,
  pole:[.43,.26,g*.48],elbowTwist:t=>g*(27+22*lower(t)+10*Math.sin(Math.PI*lower(t))),
});
const foot=g=>({
  mode:'free',frame:'world',ankle:t=>[...ankle(lower(t)),g*az],
  rot:[[[1,0,0],t=>pitch(lower(t))],[[0,1,0],-90]],pole:[.79,-.3,g*.086],
});
const m=build(8,{
  pelvis,hips:hips(tilt),chest:{waist:[[Z,t=>lowBend*lower(t)]]},
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}},
},{down:lower,release,hinge:t=>-pitch(lower(t))});
export default {...old,id:'h-hand-release-pushup-r2',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:m.base,deltas:m.deltas},timeline:{duration:8,tracks:m.tracks},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  reviewed:false,userAccepted:false,releaseEligible:false};

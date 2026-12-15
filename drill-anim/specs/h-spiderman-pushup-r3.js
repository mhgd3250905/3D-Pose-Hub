import old from './h-spiderman-pushup-r2.js';
import { depth,leftRep,rightRep } from './_pushup-advanced-r1.mjs';
import { build,DEG } from './_home-armfix-r1.mjs';
import { plank } from './t-plyo-pushup-r2.js';
import { bodyX,TH,SH,UA,FA,rotV,add,mul,reach,bisect } from './_fb4a-body.mjs';

const hips=a=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],a]]});
const rest=bodyX([0,0,0],hips(0)),S=rest.shoulder('left'),H=rest.hip('left');
const wx=.017,wy=.02978,wz=.221;
function solve(t){
  const u=depth(t),r=reach(UA,FA,175-104*u);
  const y=bisect(y=>{
    const p=plank(y),s=bodyX(p.pelvis,hips(p.tilt)).shoulder('left');
    return Math.hypot(s[0]-wx,y-wy,S[2]-wz)-r;
  },.20,.52,22);
  const p=plank(y),hip=bodyX(p.pelvis,hips(p.tilt)).hip('left');
  const slope=Math.atan2(p.ay-hip[1],p.ax-hip[0])/DEG;
  return {...p,hip,slope};
}
const poses=Array.from({length:240},(_,i)=>solve(i/30));
const at=t=>poses[Math.round(t*30)%240];
const hand=g=>({mode:'free',frame:'world',wrist:[wx,wy,g*wz],normal:[0,-1,0],
  finger:[-1,g===1?0:-.004,g*.08],relax:0,pole:[.42,.29,g*.44],
  elbowTwist:t=>g*(38+26*depth(t))});

// Carry the foot around with the bending knee in the same plane.
function leg(t,g){
  const p=at(t),u=g===1?leftRep(t):rightRep(t);
  const a0=Math.asin(Math.sin(5*DEG)*SH/reach(TH,SH,175))/DEG;
  const roll=-g*86*(2-u)*u;
  const alpha=a0+(116-a0)*u,beta=(5-a0)*(1-u)+126*u*(1-u)+86*u*(1-u)**4;
  const v=d=>rotV(rotV([1,0,0],[0,0,1],d),[1,0,0],roll);
  const world=d=>rotV(v(d),[0,0,1],p.slope);
  const knee=add([p.hip[0],p.hip[1],g*H[2]],mul(world(-alpha),TH));
  const ankle=add(knee,mul(world(beta),SH));
  const pitch=(p.pitch-p.slope-(5-a0))*(1-u)+88*u;
  return {knee,ankle,roll,slope:p.slope,beta,pitch,pad:-(1-u)*(p.pitch+38*u)};
}
const foot=g=>{
  const frames=Array.from({length:240},(_,i)=>leg(i/30,g));
  const f=t=>frames[Math.round(30*t)%240];
  return {mode:'free',frame:'world',ankle:t=>f(t).ankle,pole:t=>f(t).knee,
    rot:[[[1,0,0],t=>f(t).pitch],[[0,1,0],-90],[[0,0,1],t=>f(t).beta],
      [[1,0,0],t=>f(t).roll],[[0,0,1],t=>f(t).slope]]};
};
const m=build(8,{pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}}},{down:depth,leftDrive:leftRep,rightDrive:rightRep,
  leftPad:t=>leg(t,1).pad,rightPad:t=>leg(t,-1).pad});
export default {...old,id:'h-spiderman-pushup-r3',revisionOf:old.id,alignBendPlanes:true,breath:0,
  pose:{base:m.base,deltas:m.deltas},timeline:{duration:8,tracks:m.tracks},
  v6:{forefoot:{left:'leftPad',right:'rightPad'}},
  reviewed:false,userAccepted:false,releaseEligible:false};

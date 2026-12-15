// Keep the supporting side fixed while the right hip traverses the
// original forward and reverse cycles. Roll both leg segments into
// the plane of the bent knee, and let the lifted forefoot unfold.
import old from './h-quad-cars-gc1.js';
import { support } from './_quad-support-r3.mjs';
import { DEG, TH, SH, keys, build } from './_home-armfix-r1.mjs';
import { add, sub, dot, cross, mul } from './_fb4a-body.mjs';

const {base,body,leg,pitch} = support(.0568);
const left = leg('left');
const b0 = Math.asin((.17605-left.pole[1])/SH)/DEG;
left.ankle = add(left.pole,[-SH*Math.cos(b0*DEG),.17605-left.pole[1],0]);
left.rot[0][1] = 78;
const hip=body.hip('right');
const rest=[-Math.cos(pitch*DEG),-Math.sin(pitch*DEG),0];
function turn(v,normal) {
  const lateral=add([0,0,-1],mul(add(rest,v),v[2]/(1+dot(rest,v))));
  return Math.atan2(dot(cross(lateral,normal),v),dot(lateral,normal))/DEG;
}
const raised=keys([[0,0],[.15,0],[.55,1],[7.55,1],[7.9,0]],8);
const ease=x=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,x))))/2;
function point(t) {
  const u=raised(t);
  const phase=2*Math.PI*(t<4.1?ease((t-.5)/3.4):1-ease((t-4.3)/3.4));
  const flex=(36*Math.sin(phase)-5*(1-Math.cos(phase)))*u;
  const abd=(18+22*(1-Math.cos(phase)))*u;
  // Clear the floor before extending the toe. Keep the ankle behind
  // the working knee when it comes forward towards the chest.
  const b=b0+10*u-.75*Math.max(flex,0)-.52*Math.min(flex,0);
  const c=Math.cos(abd*DEG),s=Math.sin(abd*DEG),f=flex*DEG,g=b*DEG;
  const thigh=[Math.sin(f),-c*Math.cos(f),s*Math.cos(f)];
  const shin=[-Math.cos(g),c*Math.sin(g),-s*Math.sin(g)];
  const normal=[0,-s,-c];
  const knee=add(hip,mul(thigh,TH)),ankle=add(knee,mul(shin,SH));
  const unroll=u*u;
  return {knee,ankle,abd,flex,th:turn(thigh,normal),sh:turn(shin,normal),
    shoe:-78-(b-b0)-28*unroll,hinge:-78*(1-unroll)};
}
const right={
  mode:'free',frame:'world',pole:t=>point(t).knee,ankle:t=>point(t).ankle,
  thighTwist:t=>point(t).th,kneeTwist:t=>point(t).sh,
  rot:[[[0,1,0],90],[[0,0,1],t=>point(t).shoe],[[1,0,0],t=>-point(t).abd]],
};
const g=build(8,{...base,feet:{left,right}},{
  lift:t=>Math.min(1,point(t).abd/62+Math.abs(point(t).flex)/72),
  toeL:()=>-78,toeR:t=>point(t).hinge,
});
export default {
  ...old,id:'h-quad-cars-gc2',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
};

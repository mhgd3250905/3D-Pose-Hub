// V6 quadruped with a fixed left knee and an articulated right leg.
// Angles are specified in degrees. The toe unroll follows the lift.
import { support } from './_quad-support-r3.mjs';
import { DEG, TH, SH, build } from './_home-armfix-r1.mjs';
import { add, dot, cross, mul } from './_fb4a-body.mjs';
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

export function kneeArc(trajectory, lift) {
  function point(t) {
    const {flex,abd,u,lower} = trajectory(t);
    const b=b0+lower;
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
  return build(8,{...base,feet:{left,right}},{lift,toeL:()=>-78,toeR:t=>point(t).hinge});
}

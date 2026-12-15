import original from './h-half-kneeling-overhead-reach.js';
const s=structuredClone(original);
s.id='h-half-kneeling-overhead-reach-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { rOf, armU, CAL, probe } from './h-half-kneeling-overhead-reach.js';
import { armOf, handOf, D2R } from './_fb11h-raise.mjs';
import { build } from '../lib/home-anim.mjs';

// Carry the elbow bend plane through the forward arc. Keep the palms facing each other.
function raise(side,t){
  const r=rOf(t), f=(CAL.PHI0+(CAL.PHI1-CAL.PHI0)*r)*D2R;
  return armOf(side,armU(r,side).a,[0,Math.sin(f),Math.cos(f)],[side==='left'?-1:1,0,0],CAL.ELB);
}
const hands=Object.fromEntries(['left','right'].map(side=>[side,handOf(side,t=>raise(side,t))]));

// Align the planted knee and instep with the mat; leave toe clearance during the step.
const feet=Object.fromEntries(['left','right'].map(side=>{
  const k=t=>probe.footAt(t,side).pitch/CAL.FOOT;
  const ankle=t=>{
    const u=k(t), a=probe.footAt(t,side).A, swing=Math.sin(Math.PI*u);
    return [a[0]+.044*(1-u),.0847-.034*u+.21*swing-.03*swing*swing,a[2]+(side==='left'?-1:1)*.09*swing*swing];
  };
  return [side,{...original.pose.base.feet[side],ankle,rot:[[[1,0,0],t=>155*k(t)],[[0,1,0],90]]}];
}));
const P=build(s.timeline.duration,{...original.pose.base,pelvis:probe.PELVIS.map((v,i)=>i===1?v+.003:v),hands,feet},{lift:rOf});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
s.pose.base.hands.left.elbowTwist=-7.65;
s.pose.base.hands.right.elbowTwist=7.65;
export default s;

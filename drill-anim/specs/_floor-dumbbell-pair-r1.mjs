import {build,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

const mix=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const frame=(a,n)=>{
  a=nrm(a);
  const b=nrm(sub(n,mul(a,dot(n,a))));
  return [a,b,cross(a,b)];
};

// The handle in the fixed fist is oblique to the hand bone. Align its
// shaft and palm together instead of using the hand's local Z as the bar.
function grip(g,F,palm,tilt){
  const from=frame([g*.33021816,.01961983,.94370071],[0,-1,0]);
  const shaft=nrm(cross(palm,mul(F,g)));
  const to=frame(mix(shaft,F,tilt*DEG),palm);
  const map=v=>[0,1,2].map(i=>to.reduce((n,c,k)=>n+c[i]*dot(from[k],v),0));
  return {finger:map([g*.98253144,.05483374,.17783482]),
    normal:map([g*.06068526,-.99777448,-.02762938])};
}
// In the mat frame +X points to the feet and +Y points up. Keep each
// dumbbell centered over its own arm through both lowering and lifting.
export function floorPair(source,id,fly){
  const pose=structuredClone(source.pose.base);
  pose.pelvis=[0,.10517635616741064,0];
  pose.hips.rot=[[[0,0,1],-4]];
  pose.chest={body:[[[0,0,1],-5.87810789]],waist:[[[0,0,1],13.21750420]]};
  const {duration,tracks:{press}}=source.timeline;
  const up=[0,1,0];
  for(const side of ['left','right']){
    const g=sg(side), shoulder=[-.4046,.0972,-g*.187907];
    const out=fly?[0,0,-g]:[Math.SQRT1_2,0,-g*Math.SQRT1_2];
    const arm=t=>{
      const u=1-press[Math.round(t*30)%press.length][1];
      const a=(fly?5+98.6*u:5+99.8*u)*DEG;
      const f=fly?a-24*DEG:0;
      const elbow=add(shoulder,mul(mix(up,out,a),UA));
      const F=mix(up,out,f);
      const palm=fly?mix(up,out,f-Math.PI/2):[Math.SQRT1_2,0,g*Math.SQRT1_2];
      return {wrist:add(elbow,mul(F,FA)),pole:elbow,...grip(g,F,palm,14),elbowTwist:-g*(fly?87:5.5)};
    };
    const h=pose.hands[side]={mode:'free',frame:'world',relax:0};
    for(const k of ['wrist','pole','finger','normal','elbowTwist'])h[k]=t=>arm(t)[k];
  }
  const {base,deltas,tracks}=build(duration,pose,{press});
  return {...source,id,revisionOf:source.id,pose:{base,deltas},timeline:{duration,tracks},
    alignBendPlanes:true,breath:0};
}

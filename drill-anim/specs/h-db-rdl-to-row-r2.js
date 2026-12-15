import source,{hOf,rOf,arm,bodyAt} from './h-db-rdl-to-row.js';
import {build,REST,sg,UA,FA,DEG} from './_home-armfix-r1.mjs';
import {add,sub,mul,dot,cross,nrm,slerpV} from './_fb3h-body.mjs';

// Leave a soft elbow while hinging so the arm bends in the same
// direction as the ensuing row. The original rib-level target stays fixed.
const s=structuredClone(source);
s.id='h-db-rdl-to-row-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const pose=s.pose.base;
pose.pelvis=t=>bodyAt(hOf(t)).P;
pose.hips.rot[0][1]=t=>bodyAt(hOf(t)).L;
for(const side of ['left','right']){
  const g=sg(side),S=REST.shoulder(side),end=arm(1,1,side);
  const solve=t=>{
    const h=hOf(t),r=rOf(t),{toC}=bodyAt(h);
    const pitch=(21-20*h)*DEG;
    const ray=a=>toC(nrm([g*.055,-Math.cos(a),Math.sin(a)]));
    const upper=nrm(add(slerpV(ray(pitch-4*DEG),end.a,r),[g*.12*Math.sin(Math.PI*r),0,0]));
    const F=slerpV(ray(pitch+4*DEG),end.F,r*r*(3-2*r));
    const E=add(S,mul(upper,UA)),W=add(E,mul(F,FA));
    const v=Math.min(1,r/.60),palm=slerpV(toC([0,0,-1]),end.n,v*v*(3-2*v));
    const x=mul(F,g),y=mul(nrm(sub(palm,mul(F,dot(F,palm)))),-1),z=cross(x,y);
    const map=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),finger:map([g*.98253144,.05483374,.17783482]),
      normal:map([g*.06068526,-.99777448,-.02762938]),elbowTwist:g*(84-89*v-11*Math.sin(Math.PI*v))};
  };
  for(const k of ['wrist','poleUp','finger','normal','elbowTwist'])pose.hands[side][k]=t=>solve(t)[k];
}
const {base,deltas,tracks}=build(10,pose,{drive:t=>Math.max(hOf(t),rOf(t))});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;

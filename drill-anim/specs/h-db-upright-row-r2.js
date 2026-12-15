import source,{rOf} from './h-db-upright-row.js';
import {build,REST,UA,FA,sg,DEG} from './_home-armfix-r1.mjs';
import {add,sub,mul,cross,nrm,dot,slerpV} from './_fb3h-body.mjs';

// Start with a small outward elbow bend. Lead with the elbows while
// keeping the forearms and the handles close to the front of the body.
const s=structuredClone(source);
s.id='h-db-upright-row-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const pose=s.pose.base;
for(const side of ['left','right']){
  const S=REST.shoulder(side),g=sg(side);
  const solve=t=>{
    const r=rOf(t),a=(6+75*r)*DEG;
    const A=[g*Math.sin(a),-Math.cos(a)*Math.cos(20*DEG),Math.cos(a)*Math.sin(20*DEG)];
    const F=slerpV(nrm([-g*.055,-1,.36]),nrm([-g*.62,-.47,.48]),r);
    const E=add(S,mul(A,UA)),W=add(E,mul(F,FA));
    const hint=[-g*.34,0,-.94];
    const n=nrm(sub(hint,mul(F,dot(hint,F))));
    const hand=slerpV(F,nrm(sub([0,-1,0],mul(n,-n[1]))),.26);
    const x=mul(hand,g),y=mul(n,-1),z=cross(x,y);
    const map=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),finger:map([g*.98253144,.05483374,.17783482]),
      normal:map([g*.06068526,-.99777448,-.02762938]),elbowTwist:-g*(30+3*r+15*r*r)};
  };
  for(const key of ['wrist','poleUp','finger','normal','elbowTwist'])pose.hands[side][key]=t=>solve(t)[key];
}
const {base,deltas,tracks}=build(10,pose,{pull:rOf});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;

import source,{rOf} from './h-db-standing-alternating-front-raise.js';
import {build,REST,UA,FA,sg,DEG} from './_home-armfix-r1.mjs';
import {add,sub,mul,cross} from './_fb3h-body.mjs';

// Keep the resting arm still while the other hand follows a sagittal arc.
// Carry palm-down orientation with the forearm throughout the lift.
const s=structuredClone(source);
s.id='h-db-standing-alternating-front-raise-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const pose=s.pose.base;
const dir=a=>[0,-Math.cos(a),Math.sin(a)];
for(const side of ['left','right']){
  const S=REST.shoulder(side),g=sg(side);
  const solve=t=>{
    const a=(19+67*rOf(t,side))*DEG;
    const F=dir(a+8*DEG);
    const E=add(S,mul(dir(a),UA)),W=add(E,mul(F,FA));
    const x=mul(F,g),y=dir(a+98*DEG),z=cross(x,y);
    const map=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),finger:map([g*.98253144,.05483374,.17783482]),
      normal:map([g*.06068526,-.99777448,-.02762938])};
  };
  const h=pose.hands[side];
  h.elbowTwist=g*83;
  for(const key of ['wrist','poleUp','finger','normal'])h[key]=t=>solve(t)[key];
}
const {base,deltas,tracks}=build(8,pose,{lift:t=>Math.max(rOf(t,'left'),rOf(t,'right'))});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;

import original from './obliques-C-lfx1.js';
const s=structuredClone(original);
s.id='obliques-C-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {build,keys,rot,rotAbout,REST} from './_home-armfix-r1.mjs';
const b=s.pose.base,T=s.timeline.tracks;
const phase=keys(T.chop,8);
const pitch=t=>-52+78*phase(t);
// The extended grip of the standing press stays rigid about the shoulder line.
function arm(wrist,finger,normal,pole,roll){
  const X=[1,0,0];
  const point=p=>t=>rotAbout(p,REST.shoulderCenter,X,pitch(t));
  return {mode:'free',frame:'chest',relax:0,wrist:point(wrist),poleUp:point(pole),
    finger:t=>rot(finger,X,pitch(t)),normal:t=>rot(normal,X,pitch(t)),elbowTwist:roll};
}
const hands={
  right:arm([-.087993,1.31238,.463587],[.123133,.070559,.993106],[.970035,.122945,-.209563],[-.831,.8,-.1],62),
  left:arm([.051475,1.213412,.429702],[-.381502,.056636,.922599],[-.919695,.077385,-.385007],[.942,.8,-.1],-58),
};
const p=build(8,{...b,hands,pelvis:[-.002416,.94023,.000808]});
const keep=['chop','rfh','rfp','rfx','rfz'];
const pick=obj=>Object.fromEntries(keep.map(k=>[k,obj[k]]));
s.timeline.tracks={...pick(T),...p.tracks};
s.pose={base:p.base,deltas:{...pick(s.pose.deltas),...p.deltas}};
delete s.pose.deltas.chop.hands;
export default s;

import original from './rotator-cuff-B-lfx1.js';
const s=structuredClone(original);
s.id='rotator-cuff-B-r4';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {build,keys,rot,add,mul,REST,UA,FA} from './_home-armfix-r1.mjs';
const b=s.pose.base;
const turn=keys(s.timeline.tracks.rot,8);
const A=[-.273,-Math.sqrt(1-.273**2),0];
const elbow=add(REST.shoulder('right'),mul(A,UA));
// Keep the elbow on the upper arm axis as the forearm makes a quarter turn.
const arc=t=>35-85*turn(t);
const forward=t=>rot([0,0,1],A,-arc(t));
const hand={mode:'free',frame:'chest',relax:0,poleUp:elbow,finger:forward,
  normal:t=>rot([-A[1],A[0],0],A,-arc(t)),wrist:t=>add(elbow,mul(forward(t),FA)),elbowTwist:9.1};
const p=build(8,{...b,pelvis:[0,.957493,-.000469],constraints:[],solve:{vars:[],reg:{}},
  hands:{right:hand,left:{...b.hands.left,elbowTwist:-23}}},{rot:turn});
s.timeline.tracks=p.tracks;
s.pose={base:p.base,deltas:p.deltas};
export default s;

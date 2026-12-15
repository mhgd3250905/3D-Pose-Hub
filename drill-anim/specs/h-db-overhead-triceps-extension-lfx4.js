// Drive one complete rep about a fixed elbow. Retain the right V5 fist,
// its original bottom grip and the recipe's hidden left dumbbell.
import source from './h-db-overhead-triceps-extension-lfx3.js';
import { build, UA, FA, DEG, keys } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, dot, cross } from './_fb3h-body.mjs';

const extension = keys([[0,0],[.5,0],[3,1],[4,1],[7.5,0]],8);
const upper=nrm([.23087,.96786,.09973]);
const normal=nrm(cross(upper,[.5,0,-.85]));
const fold=cross(normal,upper);
// Actual V5 shoulder at the unchanged standing pelvis height.
const shoulder=[-.1879072,1.3626316,-.0064247], elbow=add(shoulder,mul(upper,UA));
const humerus=nrm([-.2552723,-.018396,-.0208296]);
const forearm=nrm([-.2271507,-.0123048,.0160117]);

// Parallel transport bind-space up by the hub's shortest arc, then
// align it to the bend plane. Unwrap across the roll branch cut.
function roll(from,to) {
  const ref=nrm(sub([0,1,0],mul(from,from[1])));
  const v=sub(ref,mul(add(from,to),dot(to,ref)/(1+dot(from,to))));
  return Math.atan2(dot(cross(v,normal),to),dot(v,normal))/DEG;
}
function pose(t) {
  const angle=(125-120*extension(t))*DEG;
  const fore=add(mul(upper,Math.cos(angle)),mul(fold,Math.sin(angle)));
  const wrist=add(elbow,mul(fore,FA)), tangent=cross(normal,fore);
  const frame=(f,n,t)=>add(add(mul(fore,f),mul(normal,n)),mul(tangent,t));
  const twist=roll(forearm,fore);
  return {wrist, poleUp:sub(sub(mul(elbow,3),shoulder),wrist),
    finger:frame(.89922,.28459,.33228),normal:frame(.31003,-.95040,-.02502),
    elbowTwist:twist>60 ? twist-360 : twist};
}
const right = {mode:'free',frame:'world',relax:0,upperArmTwist:roll(humerus,upper),
  ...Object.fromEntries(Object.keys(pose(0)).map(k=>[k,t=>pose(t)[k]]))};
const left = {mode:'free',frame:'world',relax:0,wrist:[.29,.98291,.03],
  poleUp:[.3,1.16791,-.1],finger:[.06,-.853,.518],normal:[-.99472,-.03642,.09595],
  upperArmTwist:44,elbowTwist:-35};
const P=build(8,{...source.pose.base,pelvis:[0,.95591,.006],hands:{right,left}},{extension});
export default {...source,id:'h-db-overhead-triceps-extension-lfx4',revisionOf:source.id,
  timeline:{...source.timeline,tracks:P.tracks},pose:{base:P.base,deltas:P.deltas},
  keyFrames:[0,.5,1.75,3,4,5.75,7.5],stillAt:3};

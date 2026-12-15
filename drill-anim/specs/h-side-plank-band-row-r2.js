import source, { SHR, ANCHOR, arm, pOf } from './h-side-plank-band-row.js';
import support from './h-short-side-plank-lfx2.js';
import { build, r4 } from '../lib/home-anim.mjs';
import { UA, FA, add, sub, mul, nrm, dot, slerpV, bodyX } from './_fb3h-body.mjs';

const base=support.pose.base;
const inside=bodyX(base.pelvis,base.hips,base.chest.waist).dirUp([1,0,0]);
// Begin with a soft elbow on the rib side of the line of pull.
// Keep the forearm aimed at the anchor all the way to the ribs.
const start=nrm([-.21,-.295,.94]), end=nrm(sub(arm(1).E,SHR));
function pull(t){
  const p=pOf(t);
  const axis=nrm(add(slerpV(start,end,p),mul(inside,-.32*Math.sin(Math.PI*p))));
  const elbow=add(SHR,mul(axis,UA)), fore=nrm(sub(ANCHOR,elbow));
  const normal=nrm(sub(inside,mul(fore,dot(inside,fore))));
  return {elbow,fore,normal,wrist:add(elbow,mul(fore,FA))};
}
const right={mode:'free',frame:'world',relax:0,
  wrist:t=>r4(pull(t).wrist),pole:t=>r4(pull(t).elbow),
  finger:t=>r4(pull(t).fore),normal:t=>r4(pull(t).normal),
  upperArmTwist:t=>27-65*pOf(t),elbowTwist:86};
const {duration}=source.timeline;
const m=build(duration,{...base,hands:{left:base.hands.left,right}},{pull:pOf});
export default {...source,id:'h-side-plank-band-row-r2',revisionOf:source.id,
  pose:{base:m.base,deltas:m.deltas},timeline:{duration,tracks:m.tracks}};

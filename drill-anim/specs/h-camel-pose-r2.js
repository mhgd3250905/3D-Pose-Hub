import original from './h-camel-pose.js';
const s=structuredClone(original);
s.id='h-camel-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { probe, uOf } from './h-camel-pose.js';
import { build,r4 } from '../lib/home-anim.mjs';
import { SH, add, sub, mul, nrm, len, lerp, ez, clamp01, sg, slerpV } from './_fb3h-body.mjs';

// Raise the knee contacts to the mat and keep the toes planted.
const lift=.020;
const feet=structuredClone(original.pose.base.feet);
for(const foot of Object.values(feet))foot.ankle[0]=.05-Math.sqrt(SH**2-(.238-.038-lift)**2);
function arm(side,t){
  const u=uOf(t),g=sg(side),X=probe.state(u).X;
  const k=ez(clamp01((u-.24)/.76));
  const A=X.shoulder(side);
  const from=sub(X.up([g*.212,.892,.012]),A);
  const settle=ez(clamp01((u-.83)/.17));
  const to=sub([-.401,.353,-g*(.18-(g > 0 ? .0428 : .0435)*settle)],A);
  const d=slerpV(from,to,k);
  const v=mul(d,Math.min(.484,lerp(len(from),len(to),k)));
  const shoulder=add(A,[0,lift,0]),W=add(shoulder,v);
  return {W, finger:nrm(lerp(d,[0,-1,0],.42*k)),normal:[.27*k,0,g],
    pole:add(shoulder,[-.40,0,-g*.11])};
}
const hands=Object.fromEntries(['left','right'].map(side=>[side,{
  mode:'free',frame:'world',relax:0,wrist:t=>r4(arm(side,t).W),finger:t=>r4(arm(side,t).finger),
  normal:t=>r4(arm(side,t).normal),pole:t=>r4(arm(side,t).pole)}]));
const P=build(s.timeline.duration,{
  ...original.pose.base,feet,hands,
  pelvis:t=>r4(add(probe.state(uOf(t)).P,[0,lift,0])),
  hips:{...original.pose.base.hips,rot:[[[0,0,1],t=>probe.state(uOf(t)).tp]]},
  chest:{waist:[[[0,0,1],t=>probe.state(uOf(t)).w]]}
},{arch:uOf});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
// Roll the forearms gradually as the fingers settle along each heel.
const roll=[[0,25.2],[44,25.8],[76,41.7],[87,43.5],[183,43.5],[194,41.7],[226,25.8],[270,25.2]];
for(const side of ['left','right']){
  s.pose.base.hands[side].elbowTwist=0;
  const key=side+'ForearmRoll';
  s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
  s.timeline.tracks[key]=roll.map(([f,v])=>[f/30,-sg(side)*v,'linear']);
}
export default s;

import original from './h-tall-kneeling-overhead-reach.js';
const s=structuredClone(original);
s.id='h-tall-kneeling-overhead-reach-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {phiOf,armU,CAL} from './h-tall-kneeling-overhead-reach.js';
import {armOf,handOf,D2R} from './_fb11h-raise.mjs';
import {build} from '../lib/home-anim.mjs';
// Rest both insteps on the mat without folding the ankles over the toes.
for(const foot of Object.values(s.pose.base.feet)){
  foot.ankle[0]=-.36672;
  foot.ankle[1]=.0507;
  foot.rot[0][1]=155;
}
s.pose.base.pelvis[1]+=.004;
// Preserve the level pause, then rotate the elbow plane with the overhead reach.
const hands=Object.fromEntries(['left','right'].map(side=>[side,handOf(side,t=>{
  const phi=phiOf(t), f=phi*D2R;
  return armOf(side,armU(phi,side).a,[0,Math.sin(f),Math.cos(f)],[side==='left'?-1:1,0,0],CAL.ELB);
})]));
const P=build(s.timeline.duration,{...s.pose.base,hands});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks={...P.tracks,lift:original.timeline.tracks.lift};
s.pose.base.hands.left.elbowTwist=-7.65;
s.pose.base.hands.right.elbowTwist=7.65;
export default s;

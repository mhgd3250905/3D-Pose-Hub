// Retain the ten-second right / left twist. Insert one extra second
// into each low hold of the measured reverse lunge, leaving the steps alone.
import old from './h-reverse-lunge-twist.js';
import lunge from './h-reverse-lunge-r6.js';
import {build,keys,sg} from './_home-armfix-r1.mjs';

const {duration}=old.timeline;
const twist=keys([[0,0],[1.95,0],[2.55,1],[2.85,1],[3.3,0]],5);
const rep=t=>Math.floor(t/5)%2;
function index(t){
  const i=Math.round(30*t)%150;
  return rep(t)*120+(i<=60?i:i<=90?60:i-30);
}
const tracks=Object.fromEntries(Object.entries(lunge.timeline.tracks)
  .map(([key,values])=>[key,t=>values[index(t)][1]]));
const hands=Object.fromEntries(['left','right'].map(side=>{
  const sign=sg(side);
  return [side,{mode:'free',frame:'chest',palmAt:[sign*.00445,1.191,.268],
    normal:[-sign,0,0],finger:[0,.78,.626],poleUp:[sign*.52,.57,.16]}];
}));
// Use named chest tracks to avoid replacing any lower-body channels.
const {tracks:timeline}=build(duration,{},{
  ...tracks,twist,forward:t=>-4*tracks.down(t),turn:t=>(rep(t)?-45:45)*twist(t),
});
const pose={
  base:{...lunge.pose.base,hands,chest:{waist:[[[1,0,0],0],[[0,1,0],0]]}},
  deltas:{...lunge.pose.deltas,
    forward:{chest:{waist:[[{},1]]}},turn:{chest:{waist:[{},[{},1]]}}},
};
export default {...old,id:'h-reverse-lunge-twist-r2',revisionOf:old.id,
  alignBendPlanes:true,breath:0,v6:lunge.v6,pose,timeline:{duration,tracks:timeline},
  reviewed:false,releaseEligible:false};

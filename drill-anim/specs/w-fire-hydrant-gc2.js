// Out and back twice. The support plane and the bent knee travel
// together, avoiding independent yaw of the thigh and shin.
import old from './w-fire-hydrant-gc1.js';
import { keys } from './_home-armfix-r1.mjs';
import { kneeArc } from './_quad-knee-arc-r1.mjs';
const lift=keys([[0,0],[.4,0],[1.4,1],[2.4,1],[3.6,0]],4);
const g=kneeArc(t=>{
  const u=lift(t);
  return {flex:0,abd:45*u,u,lower:12*u-16*u**3};
},lift);
export default {
  ...old,id:'w-fire-hydrant-gc2',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
};

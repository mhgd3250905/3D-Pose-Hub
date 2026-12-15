// Pivot the shins about stationary knees. Only the airborne forefoot
// unrolls, and each foot returns to the same patch of the mat.
import old from './h-bear-foot-lift.js';
import { support, forefoot } from './_quad-support-r3.mjs';
import { build, keys } from './_home-armfix-r1.mjs';

const {base,leg} = support(.134);
const up = start => keys([[0,0],[start+.4,0],[start+1,1],[start+1.8,1],[start+2.4,0]],5);
const upR = up(0), upL = up(2.5);
const raised = (side,u) => leg(side,t=>.078*u(t));
const g = build(5,{
  ...base,
  feet:{left:raised('left',upL),right:raised('right',upR)},
},{upR,upL,toeL:t=>forefoot+8*upL(t),toeR:t=>forefoot+8*upR(t)});
export default {
  ...old,id:'h-bear-foot-lift-r2',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:5,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
};

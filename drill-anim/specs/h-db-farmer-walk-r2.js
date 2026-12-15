// Retain the two independent V5 grips and the eight original step envelopes.
import base, { CAL, probe } from './h-db-farmer-walk.js';
import { build, REST, sg, DEG } from './_home-armfix-r1.mjs';

const hands = {}, feet = {};
for (const s of ['left', 'right']) {
  // Level the handle (local Z). Keep the original soft elbow and palm facing in.
  const sign = sg(s), sin = Math.sin(CAL.ABD * DEG), cos = Math.cos(CAL.ABD * DEG);
  const hand = ([x,y,z]) => [sin*x+sign*cos*y, -sign*cos*x+sin*y, z];
  hands[s] = { ...base.pose.base.hands[s],
    finger:hand([sign*.98253144,.05483374,.17783482]),
    normal:hand([sign*.06068526,-.99777448,-.02762938]) };
  const hip = REST.hip(s);
  feet[s] = { ...base.pose.base.feet[s],
    ankle:t=>probe.ankleOf(s,t), rot:[[[1,0,0], t=>3.5*probe.liftOf(s,t)]],
    pole:t=>[probe.slideOf(t)+hip[0], CAL.PY+hip[1]-REST.pelvis[1], .9] };
}
const {leftLift,rightLift,step} = base.timeline.tracks;
const {tracks,base:pose,deltas} = build(base.timeline.duration, {
  ...base.pose.base, pelvis:t=>[probe.slideOf(t),CAL.PY,.004], hands, feet,
}, {leftLift,rightLift,step});
export default {...base, id:'h-db-farmer-walk-r2', revisionOf:base.id,
  pose:{base:pose,deltas}, timeline:{...base.timeline,tracks}};

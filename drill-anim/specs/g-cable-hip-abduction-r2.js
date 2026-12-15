// Keep both repetitions and the original working side. The supporting
// palm rests against the vertical pulley rail, fingers pointing up.
import source from './g-cable-hip-abduction-et1-kn1.js';
import { build, DEG, UA, FA, TH, SH } from './_home-armfix-r1.mjs';
import { add, sub, nrm, midJoint, reach } from './_fb4a-body.mjs';

const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const work = source.timeline.tracks.work;
const u = t => work[Math.round(t*30)%work.length][1];
const pelvis = [0,.95729,.0102], hip = add(pelvis,[-.081543,-.0475906,-.0045322]);
const shoulder = add(pelvis,[-.1879072,.4067218,-.0124247]);
const loose = [-.11,-.453,.07], guide = [Math.sin(10*DEG),0,-Math.cos(10*DEG)];
const elbow = midJoint([0,0,0],loose,UA,FA,guide);
// Keep the cable ahead of the support ankle through the full arc.
const side = t => -(5+23*u(t));
const radius = reach(TH,SH,171), forward = .17;
const down = Math.sqrt(radius**2-forward**2);
const ankle = t => add(hip,[down*Math.sin(side(t)*DEG),-down*Math.cos(side(t)*DEG),forward]);
const motion = build(8,{
  ...source.pose.base, pelvis,
  hands: {
    left: {mode:'free', frame:'world', wrist:[.55,1.44,.185], relax:0,
      finger:Y, normal:X, pole:[.24,.7,-.02]},
    right: {mode:'free', frame:'world', wrist:add(shoulder,loose), relax:0,
      finger:nrm(sub(loose,elbow)), normal:X, pole:add(shoulder,guide)},
  },
  feet: {
    left: {...source.pose.base.feet.left, pole:[.085,.5,1]},
    right: {mode:'free', frame:'world', ankle, pole:add(hip,Z), rot:[[X,-7],[Z,side]]},
  },
},{work});
export default {
  ...source, id:'g-cable-hip-abduction-r2', revisionOf:source.id, fps:30, alignBendPlanes:true, breath:0,
  props:[{...source.props[1],at:[.645,0,.185],yaw:-90},...source.props.slice(2)],
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  reviewed:false, releaseEligible:false,
};

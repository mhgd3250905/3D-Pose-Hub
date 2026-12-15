// Sweep the left ankle in front of the planted shoe on a fixed-radius arc.
// Shift the body over the stance foot and keep both hips level throughout.
import source from './adductors-C.js';
import { build, DEG, UA, FA, TH, SH } from './_home-armfix-r1.mjs';
import { add, sub, nrm, midJoint, reach } from './_fb4a-body.mjs';

const X = [1,0,0], Z = [0,0,1], stance = -.095;
const dx = -.115-.081543-stance;
const height = .084021+Math.sqrt(reach(TH,SH,174)**2-dx**2-.0056678**2);
const pelvis = [-.115,height+.0475906,.0102];
const hip = add(pelvis,[.081543,-.0475906,-.0045322]);
const sweep = source.timeline.tracks.add;
const side = t => 28-35*sweep[Math.round(t*30)%sweep.length][1];
const radius = reach(TH,SH,177), forward = .245;
const down = Math.sqrt(radius**2-forward**2);
const ankle = t => add(hip,[down*Math.sin(side(t)*DEG),-down*Math.cos(side(t)*DEG),forward]);
function hand(sign){
  const shoulder = add(pelvis,[sign*.1879072,.4067218,-.0124247]);
  const loose = [sign*.11,-.453,.07], guide = [-sign*Math.sin(10*DEG),0,-Math.cos(10*DEG)];
  const elbow = midJoint([0,0,0],loose,UA,FA,guide);
  return {mode:'free',frame:'world',wrist:add(shoulder,loose),relax:0,
    finger:nrm(sub(loose,elbow)),normal:[-sign,0,0],pole:add(shoulder,guide)};
}
const motion = build(8,{
  ...source.pose.base, pelvis, hands:{left:hand(1),right:hand(-1)},
  feet:{
    right:{mode:'floor',at:[stance,0],heading:0,pitch:0,pole:[stance,.5,1]},
    left:{mode:'free',frame:'world',ankle,pole:add(hip,Z),rot:[[X,-10],[Z,side]]},
  },
  constraints:[], solve:{vars:[],reg:{}},
},{add:sweep});
export default {
  ...source,id:'adductors-C-r2',revisionOf:source.id,fps:30,alignBendPlanes:true,breath:0,
  timeline:{duration:8,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  camera:{...source.camera,fitTimeline:true,drift:0},
  qa:{...source.qa,straight:[{j:'knee.right',min:173},{j:'knee.left',min:176}]},
  reviewed:false,releaseEligible:false,
};

import original from './quadriceps-A-r1.js';
const s=structuredClone(original);
s.id='quadriceps-A-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { build,keys } from '../lib/home-anim.mjs';
import { REST, TH, SH, sg, sub, restToWorld } from './_fb3h-body.mjs';
const lean=keys(original.timeline.tracks.lean,8);
const tilt=t=>30*lean(t);
const knee=.058,ankle=.238,run=Math.sqrt(SH**2-(ankle-knee)**2);
const hips={up:[0,1,0],front:[1,0,0]};
function pelvis(t){
  const a=tilt(t)*Math.PI/180;
  const H={...hips,rot:[[[0,0,1],tilt(t)]]};
  // The patella rolls down a few millimetres while the toes remain anchored.
  const y=knee-.0054*lean(t), x=Math.sqrt(SH**2-(ankle-y)**2)-run;
  return sub([x-TH*Math.sin(a),y+TH*Math.cos(a),-.0815],restToWorld(H,sub(REST.hip('left'),REST.pelvis)));
}
const feet=Object.fromEntries(['left','right'].map(side=>[side,{
 mode:'free',frame:'world',ankle:[-run,ankle,-sg(side)*.0815],rot:[[[1,0,0],80],[[0,1,0],90]],pole:[.5,0,-sg(side)*.0815]}]));
// Stagger the crossed hands in height and depth to keep both forearms clear.
const hands=s.pose.base.hands;
for(const h of Object.values(hands)){delete h.touch;delete h.upperArmTwist;delete h.elbowTwist}
hands.left.palmAt=[-0.12231,1.35383,0.12138];
hands.right.palmAt=[0.11773,1.19484,0.16481];
hands.left.poleUp=[0.1556,1.07931,0.13871];
hands.right.poleUp=[-0.26132,1.16732,0.295];
hands.left.finger=[-0.67747,0.54511,-0.27302];
hands.right.finger=[0.47947,0.0008,-0.34071];
hands.left.elbowTwist=-31.26;
hands.right.elbowTwist=42.68;
const P=build(8,{pelvis,hips:{...hips,rot:[[[0,0,1],tilt]]},hands,feet,constraints:[],solve:{vars:[],reg:{}}},{lean});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
export default s;

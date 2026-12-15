import source from './h-band-triceps-pressdown-lfx1.js';
import {build,DEG,UA,FA,REST} from './_home-armfix-r1.mjs';
import {add,nrm,mul} from './_fb3h-body.mjs';

// Upper arm just outside the ribs. Move the forearm in a single plane
// through the fixed elbow, stopping short of full lockout.
const s=structuredClone(source);
s.id='h-band-triceps-pressdown-r3';
s.revisionOf=source.id;
const {effort}=s.timeline.tracks;
const arm=nrm([-.185,-1,.045]), forward=nrm([.185*.045,.045,1+.185**2]);
const elbow=add(REST.shoulder('right'),mul(arm,UA));
const phase=t=>effort[Math.round(30*t)%effort.length][1];
const fore=t=>{
  const a=(90-82*phase(t))*DEG;
  return add(mul(arm,Math.cos(a)),mul(forward,Math.sin(a)));
};
const pose=s.pose.base;
pose.hands.right={mode:'free',frame:'chest',relax:0,
  wrist:t=>add(elbow,mul(fore(t),FA)),finger:fore,normal:[1,-.185,0],
  poleUp:add(elbow,mul(arm,.24)),elbowTwist:t=>80-66*phase(t)};
pose.hands.left.upperArmTwist=41;
const {base,deltas,tracks}=build(8,pose,{effort});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.fps=30;
export default s;

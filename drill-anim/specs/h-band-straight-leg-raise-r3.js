import source from './h-band-straight-leg-raise-r2-et1-kn1.js';
import {build,DEG,TH,SH} from './_home-armfix-r1.mjs';
import {add,reach} from './_fb4a-body.mjs';
import supported from './h-band-hip-extension-r2.js';

// Match the supported hip extension's loaded hand and stance. Here the
// anchor is behind the ankle and the leg moves forward with a soft knee.
const s=structuredClone(source);
s.id='h-band-straight-leg-raise-r3';
s.revisionOf=source.id;
const pose=structuredClone(supported.pose.base);
const hip=add(pose.pelvis,[-.081543,-.0475906,-.0045322]);
const {work}=s.timeline.tracks;
const angle=t=>(11+31*work[Math.round(t*30)%work.length][1])*DEG;
const radius=reach(TH,SH,174);
pose.feet.right={mode:'free',frame:'world',pole:add(hip,[0,0,1]),
  ankle:t=>add(hip,[0,-radius*Math.cos(angle(t)),radius*Math.sin(angle(t))]),
  rot:[[[1,0,0],t=>-angle(t)/DEG+3]]};
const {base,deltas,tracks}=build(8,pose,{work});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.props[0]=structuredClone(supported.props[0]);
s.alignBendPlanes=true;
s.breath=0;
s.fps=30;
export default s;

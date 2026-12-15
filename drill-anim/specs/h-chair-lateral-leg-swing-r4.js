import source from './h-chair-lateral-leg-swing.js';
import supported from './h-band-hip-extension-r2.js';
import {build,TH,SH,keys,DEG} from './_home-armfix-r1.mjs';
import {add,reach} from './_fb4a-body.mjs';

// Sweep in front of the stance shin before the legs cross. Keep a
// constant soft knee and rotate the foot with the leg throughout.
const s=structuredClone(source);
s.id='h-chair-lateral-leg-swing-r4';
s.revisionOf=source.id;
const pose=structuredClone(supported.pose.base);
pose.hands.right=structuredClone(source.pose.base.hands.right);
pose.hands.left.wrist=[.397,1.031,.218];
pose.hands.right.elbowTwist=58;
const hip=add(pose.pelvis,[-.081543,-.0475906,-.0045322]);
const angle=keys([[0,0],[.2,0],[1.5,38],[3.6,-20],[4.3,-20],[5.8,0]],6);
const z=keys([[0,.132],[.2,.132],[1.5,.1],[3,.316],[5.2,.316],[5.95,.132]],6);
const r=reach(TH,SH,174);
const ankle=t=>{
  const a=angle(t)*DEG,d=Math.sqrt(r*r-z(t)**2);
  return add(hip,[-d*Math.sin(a),-d*Math.cos(a),z(t)]);
};
pose.feet.right={mode:'free',frame:'world',ankle,pole:add(hip,[0,0,1]),
  rot:[[[1,0,0],t=>3-Math.asin(z(t)/r)/DEG],[[0,0,1],t=>-angle(t)]]};
const {base,deltas,tracks}=build(6,pose,{swing:t=>Math.abs(angle(t))/38});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.props[0]=structuredClone(supported.props[0]);
s.props[0].at[0]=.53;
s.alignBendPlanes=true;
s.breath=0;
export default s;

import original from './h-standing-band-hip-adduction.js';
const s=structuredClone(original);
s.id='h-standing-band-hip-adduction-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,DEG,TH,SH} from './_home-armfix-r1.mjs';
import {add,reach} from './_fb4a-body.mjs';

// Swing the cuff on an arc of fixed radius in front of the supporting
// shoe. End beyond the planted ankle rather than stopping on its near side.
const keys=original.timeline.tracks.work;
const work=t=>keys[Math.round(30*t)%keys.length][1];
const pose=s.pose.base;
pose.pelvis=[.075,.95129,.0102];
const hip=add(pose.pelvis,[-.081543,-.0475906,-.0045322]);
const forward=.308;
const radius=Math.sqrt(reach(TH,SH,171)**2-forward**2);
const angle=t=>-21+34*work(t);
const ankle=t=>{
  const a=angle(t)*DEG;
  return add(hip,[radius*Math.sin(a),-radius*Math.cos(a),forward]);
};
pose.feet.left.pole=[.085,.5,1];
pose.feet.right={mode:'free',frame:'world',ankle,pole:add(hip,[0,0,1]),
  rot:[[[1,0,0],-5],[[0,0,1],angle]]};
pose.hands.left.elbowTwist=-43.7;
pose.hands.right.elbowTwist=43.4;
const {base,deltas,tracks}=build(8,pose,{work});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.breath=0;
s.fps=30;
export default s;

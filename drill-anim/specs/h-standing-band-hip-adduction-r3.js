import original from './h-standing-band-hip-adduction.js';
const s=structuredClone(original);
s.id='h-standing-band-hip-adduction-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,DEG,TH,SH} from './_home-armfix-r1.mjs';
import {add,reach,bodyX} from './_fb4a-body.mjs';

// Swing the cuff on an arc of fixed radius in front of the supporting
// shoe. End beyond the planted ankle rather than stopping on its near side.
const keys=original.timeline.tracks.work;
const work=t=>keys[Math.round(30*t)%keys.length][1];
const pose=s.pose.base;
// A small fixed pelvic turn gives the moving thigh clearance. Counter
// rotate the chest so it faces straight ahead throughout the repetition.
const yaw=17;
pose.hips.rot=[[[0,1,0],yaw]];
pose.chest.waist=[[[0,1,0],-yaw]];
pose.pelvis=[.092,0,.11];
const left=bodyX(pose.pelvis,pose.hips,[]).hip('left');
pose.pelvis[1]=.084+Math.sqrt(reach(TH,SH,175)**2-(left[0]-.085)**2-left[2]**2)-left[1];
const hip=bodyX(pose.pelvis,pose.hips,[]).hip('right');
const forward=.316;
const radius=Math.sqrt(reach(TH,SH,165)**2-forward**2);
const angle=t=>-21+31*work(t);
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
s.v5={segmentedSpine:true,segmentedSpineAnchor:"chest"};
s.breath=0;
s.fps=30;
export default s;

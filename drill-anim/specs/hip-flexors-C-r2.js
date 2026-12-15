import original from './hip-flexors-C-kn1.js';
const s=structuredClone(original);
s.id='hip-flexors-C-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {REST,TH,SH,DEG} from './_home-armfix-r1.mjs';
// Keep a small, constant bend instead of clamping an overlong target at every frame.
const b=s.pose.base;
b.pelvis=[0,.95805,.01];
b.constraints=[];b.solve={vars:[],reg:{}};
b.hands.left.elbowTwist=-24.9;
b.hands.right.elbowTwist=23.1;
const foot=b.feet.right;
// The knee pole stays ahead of the leg even above horizontal.
delete foot.poleLow;
foot.pole=[-.08154,1.22,.81];
foot.ankle=[0,0,0];foot.rot=[[[1,0,0],0]];
const [x,y,z]=REST.hip('right');
const {lift}=s.timeline.tracks;
const radius=Math.hypot(TH+SH*Math.cos(3*DEG),SH*Math.sin(3*DEG));
const arc=u=>{
  const a=(5+70.7*u)*DEG;
  return [x,y-radius*Math.cos(a),z+radius*Math.sin(a)];
};
s.timeline.tracks={lift};
s.pose.deltas={};
for(const [i,key] of ['ax','ay','az','pitch'].entries()){
  const ankle=[0,0,0];ankle[i]=1;
  s.timeline.tracks[key]=lift.map(([t,u])=>[t,i===3?-4-64*u:arc(u)[i],'linear']);
  s.pose.deltas[key]={feet:{right:i===3?{rot:[[[1,0,0],1]]}:{ankle}}};
}
export default s;

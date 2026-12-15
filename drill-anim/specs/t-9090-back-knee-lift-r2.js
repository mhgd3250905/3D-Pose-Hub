import original from './t-9090-back-knee-lift.js';
const s=structuredClone(original);
s.id='t-9090-back-knee-lift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

const b=s.pose.base;
b.pelvis[1]=0.146;
// Fit both shins to the longer R3 leg segments. Keep both shoes stationary.
b.feet.left.ankle=[0.476,.0646,-0.467];
b.feet.right.ankle=[0.35,.0687,0.452];
b.feet.right.pole=[-.10,0.043,1];
for(const side of ['left','right']){
 b.feet[side].rot.push([[0,1,0],side==='left'?-27:-23]);
 delete b.feet[side].thighTwist;
 b.hands[side].elbowTwist=(side==='left'?1:-1)*36.9;
}
// Rebase the rear-knee pole without changing the easing or the holds.
s.timeline.tracks.k1=s.timeline.tracks.k1.map(([t,y,e])=>[t,0.05+y*1.24,e]);
s.props[0].at=[.1,0,0];
s.props[0].size=[1.4,1.5,.006];
export default s;

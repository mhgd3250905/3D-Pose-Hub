import original from './h-prone-hand-behind-back-lift-off.js';
const s=structuredClone(original);
s.id='h-prone-hand-behind-back-lift-off-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;
// Keep knees facing the mat and the insteps grounded.
s.pose.base.pelvis[1]=.1364;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 delete foot.pole;
 foot.ankle=[g*.083,.0985,.109];
 foot.poleLow=[g*.083,.5,.6];
 foot.rot=[[[0,0,1],-80]];
}
hands.left.wrist[0]=.39;
for(const p of t.k2)p[1]-=.003;
hands.left.elbowTwist=-1.6;
hands.right.elbowTwist=-6.6;
s.pose.deltas.lift={hands:{right:{elbowTwist:-15}}};
export default s;

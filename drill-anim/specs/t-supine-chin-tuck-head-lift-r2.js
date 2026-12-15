import original from './t-supine-chin-tuck-head-lift.js';
const s=structuredClone(original);
s.id='t-supine-chin-tuck-head-lift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

for(const [side,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[side];
 h.upperArmTwist=0;
 h.poleUp=[g,.7,-.3];
 h.finger=[1,-g*.22];
 h.elbowTwist=g*6.6;
}
// Keep both nods intact and trim only the lift by half a degree.
for(const row of s.v5r2.head){
 const lift=Math.max(0,row[3]+12.42);
 if(row[4]===12)row[3]-=.1*lift;
}

export default s;

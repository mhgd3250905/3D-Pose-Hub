import original from './t-supine-head-rotation.js';
const s=structuredClone(original);
s.id='t-supine-head-rotation-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

for(const [side,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[side];
 h.upperArmTwist=0;
 h.poleUp=[g,.7,-.3];
 h.finger=[1,-g*.22];
 h.elbowTwist=g*6.6;
}

export default s;

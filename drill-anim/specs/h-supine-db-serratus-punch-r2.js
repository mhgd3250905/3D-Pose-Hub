import original from './h-supine-db-serratus-punch.js';
const s=structuredClone(original);
s.id='h-supine-db-serratus-punch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
for(const [side,g] of [['right',-1],['left',1]]){
 b.hands[side].elbowTwist=g===1?19.1:88.6;
 
}
export default s;

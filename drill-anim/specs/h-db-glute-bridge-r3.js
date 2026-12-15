import original from './h-db-glute-bridge-r2.js';
const s=structuredClone(original);
s.id='h-db-glute-bridge-r3';
s.revisionOf=original.id;
import {rot} from './_home-armfix-r1.mjs';
// Move both palms 10 mm inward along the shaft and make room for the thumbs.
const bell=s.props.find(p=>p.type==='dumbbell');
const [[axis,angle]]=bell.rot;
const bar=rot([1,0,0],axis,angle);
bell.offset=bell.offset.map((v,i)=>v-.01*bar[i]);
bell.length=.324;
for(const [side,g] of [['left',1],['right',-1]]){
  const h=s.pose.base.hands[side];
  h.palmAt[0]-=g*.01;
  h.wrist[0]-=g*.01;
  s.pose.deltas.dbz.hands[side].palmAt[0]-=g*.01;
}
export default s;

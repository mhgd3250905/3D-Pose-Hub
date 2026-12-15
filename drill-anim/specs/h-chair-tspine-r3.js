// Seed the support solve at its steady start pose. Share the roll of
// each palm through the arm while keeping the hand on the seat.
import previous from './h-chair-tspine-r2.js';
const spec=structuredClone(previous);
spec.id='h-chair-tspine-r3';
spec.revisionOf=previous.id;
const b=spec.pose.base;
b.pelvis=[-.5287,.4602,-.0041];
b.hips.rot[0][1]=.35;
for(const [side,sign] of [['left',-1],['right',1]]){
  b.hands[side].elbowTwist=sign*73;
  b.hands[side].upperArmTwist=sign*42;
}
export default spec;

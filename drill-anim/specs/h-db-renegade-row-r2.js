// Both dumbbells, foot placements, and arm paths stay as authored. Align
// the bend planes before pronating the forearms. The legacy elbow tracks
// compensate for an unaligned plane and twist a loaded wrist at lockout.
import original from './h-db-renegade-row.js';

const spec = structuredClone(original);
spec.id = 'h-db-renegade-row-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
for(const [key,side,twist] of [['k12','left',-12],['k25','right',12]]) {
  if(spec.pose.deltas[key].hands[side].elbowTwist!==1)throw Error('Unexpected elbow track');
  delete spec.pose.deltas[key];
  delete spec.timeline.tracks[key];
  spec.pose.base.hands[side].elbowTwist=twist;
}
spec.reviewed=false;
spec.releaseEligible=false;
spec.userAccepted=false;
export default spec;

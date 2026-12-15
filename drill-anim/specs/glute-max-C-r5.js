// Match each 32 mm bar to the actual V5 grip centre and channel axis.
// Keep 130 mm of shaft below the fist and 70 mm above it.
import source from './glute-max-C-r4.js';
const s=structuredClone(source);
s.id='glute-max-C-r5';
s.revisionOf=source.id;
for(const [side,g] of [['left',1],['right',-1]]){
  const h=s.pose.base.hands[side];
  h.upperArmTwist=-76*g;
  h.elbowTwist=-86*g;
  s.props[0].handles.seg[side]=[[g*.198881,.662343,.815735],[g*.14986,.780546,.969439]];
}
export default s;

// Keep the rear knee on top of the mat, not inside it. Roll the laces
// onto the seat well behind its front edge. The front shoe stays planted.
import original from './h-couch-stretch-sc1.js';

const spec = structuredClone(original);
spec.id = 'h-couch-stretch-sc2';
const {constraints, feet, hands} = spec.pose.base;
constraints[0].at[1] = .05625;
feet.left.rot[0][1] = 155;
feet.right.pole = [-.165, .44, 1.32];

// The older collision solve uses the driver's hand geometry. On R3 it
// left a different gap on either side. Use matching pelvis-local positions
// so the hands travel with the hips and do not shift while holding.
for (const [s, sign] of [['left',1],['right',-1]]) {
  delete hands[s].touch;
  hands[s].wrist = [sign*.1737,1.1001,-.0188];
}
export default spec;

// Share the winding with the forearm. The fixed hammer grip and towel path
// stay in world space, so the forearm roll does not turn the towel.
import original from './h-towel-isometric-row-r2.js';
const s=structuredClone(original);
s.id='h-towel-isometric-row-r3';
s.pose.base.hands.left.elbowTwist=-50;
s.pose.base.hands.right.elbowTwist=50;
for(const f of Object.values(s.pose.base.feet))f.floor=.0002;
export default s;

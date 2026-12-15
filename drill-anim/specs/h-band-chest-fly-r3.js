import original from './h-band-chest-fly-lfx1.js';

// Keep the lateral handle loop clear of the forearm. Roll the forearm
// under the fixed fist without moving the handle or changing the fly.
const s = structuredClone(original);
s.id = 'h-band-chest-fly-r3';
s.revisionOf = original.id;
s.pose.base.hands.right.elbowTwist = 40;
export default s;

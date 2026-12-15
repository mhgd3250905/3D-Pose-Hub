import source from './h-band-shoulder-ir-lfx1.js';
const s=structuredClone(source);
s.id='h-band-shoulder-ir-r3';
s.revisionOf=source.id;
// The elbow stays by the ribs. Rotate the upper arm with the forearm arc
// and share the grip rotation with the forearm instead of the wrist alone.
const {hands}=s.pose.base;
Object.assign(hands.right,{upperArmTwist:12,elbowTwist:80});
Object.assign(hands.left,{upperArmTwist:40,elbowTwist:0});
s.pose.deltas.effort={hands:{right:{upperArmTwist:-37}}};
export default s;

import base from './h-wall-towel-shoulder-circle.js';

// Preserve the original eased, reversible circle and both towel layers.
// Centre on the shoulder. Keep the elbow below the shoulder at the top.
const s = structuredClone(base);
s.id = 'h-wall-towel-shoulder-circle-r2';
s.revisionOf = base.id;
const { k0, k1 } = s.timeline.tracks;
for (const k of k0) k[1] = -.20 + (k[1]+.213)*.10/.12;
for (const k of k1) k[1] = 1.36 + (k[1]-1.336)*.10/.12;
Object.assign(s.pose.base.hands.right, { pole:[-.36,.80,.08], upperArmTwist:-17, elbowTwist:15 });
for (const layer of s.props.filter(p=>p.follow)) layer.offset[0] = -.011;
export default s;

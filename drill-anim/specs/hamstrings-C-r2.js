import base from './hamstrings-C-r1.js';
const s = structuredClone(base);
s.id = 'hamstrings-C-r2';
s.revisionOf = base.id;
// V6 hip offset and thigh length. Rotate the entire trunk about the fixed knee.
const y = .95, radius = .409740017 + .047591, z = .004532;
s.pose.base.pelvis = [0, y + radius, z];
s.pose.deltas.c.pelvis = [0, y, 0];
s.pose.deltas.s.pelvis = [0, y + radius - z, z + radius];
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  s.pose.base.feet[side].ankle = [sign * .081543, y, -.416772535];
  s.pose.base.hands[side].finger = [-sign * .35, .65, .85];
}
Object.assign(s.props[0], { pad: [0,.7556,.003], roller: [0,1.0254,-.365], plate: [0,.879,-.501] });
export default s;

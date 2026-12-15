import base from './erectors-B-lfx2.js';
const s = structuredClone(base);
s.id = 'erectors-B-r4';
s.revisionOf = base.id;
for (const side of ['left','right']) {
  const h=s.pose.base.hands[side];
  delete h.touch;
  h.elbowTwist = side === 'left' ? 85 : -85;
}
s.props[0].r=.3749;
export default s;

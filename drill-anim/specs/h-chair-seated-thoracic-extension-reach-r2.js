import source from './h-chair-seated-thoracic-extension-reach.js';

const s = structuredClone(source);
s.id = 'h-chair-seated-thoracic-extension-reach-r2';
s.revisionOf = source.id;
const b = s.pose.base;
// Align the single weight with both cupped palms in the right hand's local frame.
Object.assign(s.props[1], { length: .245, offset: [-.08515, -.14485, 0], rot: [[[0, 0, 1], -94.79]] });
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.11, .461], heading: g*3, pitch: 0, pole: [g*.14, .75, 1]};
  Object.assign(b.hands[side], {upperArmTwist: -g*120, elbowTwist: -g*118});
}
export default s;

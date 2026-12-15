import source from './h-chair-seated-db-shoulder-press.js';

const s = structuredClone(source);
s.id = 'h-chair-seated-db-shoulder-press-r2';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .5972;
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.11, .446], heading: g*3, pitch: 0, pole: [g*.14, .75, 1]};
  Object.assign(b.hands[side], {upperArmTwist: -g*87, elbowTwist: -g*85});
}
export default s;

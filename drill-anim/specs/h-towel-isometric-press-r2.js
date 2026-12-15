import source from './h-towel-isometric-press.js';

const s = structuredClone(source);
s.id = 'h-towel-isometric-press-r2';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .5972;
s.breath = 0;
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.11, .446], heading: g*3, pitch: 0, pole: [g*.14, .75, 1]};
  Object.assign(b.hands[side], {upperArmTwist: g*20, elbowTwist: g*24});
  s.pose.deltas.lift ??= {hands: {}};
  s.pose.deltas.lift.hands[side] = {upperArmTwist: -g*84, elbowTwist: -g*86};
}
// Route the two tails through the grip channels, then down on the
// little-finger side so they clear the vertical forearms at full tension.
for (const [band, key] of [[s.props[1], 'from'], [s.props[7], 'to']]) {
  const end = band[key];
  band[key] = {...end, offset: [...end.offset.slice(0, 2), -.087]};
  s.props.push({...band, from: band[key], to: {...end, offset: [...end.offset.slice(0, 2), .066]}, r: .015});
}
export default s;



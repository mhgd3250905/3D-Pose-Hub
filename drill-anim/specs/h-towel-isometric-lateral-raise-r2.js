import source from './h-towel-isometric-lateral-raise.js';

const s = structuredClone(source);
s.id = 'h-towel-isometric-lateral-raise-r2';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .5972;
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.11, .446], heading: g*3, pitch: 0, pole: [g*.14, .75, 1]};
  // Grip axis follows the slight forward slope of the forearm.
  Object.assign(b.hands[side], {
    finger: [g*.045, -.907, .417], normal: [-g*.998, .026, -.044],
    elbowTwist: -g*19,
  });
  const start = g>0 ? 0 : 3;
  for (const row of s.timeline.tracks['k'+(start+1)]) row[1] += .012;
}
// Leave the rolled ends visible beyond the thumb side of each fist.
s.props[1].from.offset[2] = s.props[7].to.offset[2] = .075;
export default s;


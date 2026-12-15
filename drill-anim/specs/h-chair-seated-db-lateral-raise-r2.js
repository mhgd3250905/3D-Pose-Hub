import source from './h-chair-seated-db-lateral-raise.js';

const s = structuredClone(source);
s.id = 'h-chair-seated-db-lateral-raise-r2';
s.revisionOf = source.id;
const b = s.pose.base;
b.pelvis[1] = .5972;
for (const [side, g] of [['left', 1], ['right', -1]]) {
  b.feet[side] = {mode: 'floor', at: [g*.11, .446], heading: g*3, pitch: 0, pole: [g*.14, .75, 1]};
  // Send the elbow slightly behind the hand throughout the scapular arc.
  const start = g > 0 ? 9 : 21;
  for (const [i, value] of [g*.38, 1.05, -.46].entries()) {
    for (const row of s.timeline.tracks['k'+(start+i)]) row[1] = value;
  }
}
export default s;

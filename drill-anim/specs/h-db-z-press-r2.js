import source from './h-db-z-press.js';

const s = structuredClone(source);
s.id = 'h-db-z-press-r2';
s.revisionOf = source.id;
const b = s.pose.base;
// Distribute the changing grip rotation across the arm while the palms turn forward.
const tracks = s.timeline.tracks;
const keys = [[0,24,32],[.07,45,49],[.25,67,70],[.5,84,82],[.75,97,98],[.93,106,111],[1,103,111]];
function roll(p, col) {
  const i = keys.findIndex(k => k[0] >= p);
  if (i === 0) return keys[0][col];
  const a = keys[i-1], z = keys[i];
  return a[col] + (p-a[0])/(z[0]-a[0])*(z[col]-a[col]);
}
tracks.armRoll = tracks.press.map(([t,p]) => [t,roll(p,1),'linear']);
s.pose.deltas.armRoll = {hands:{left:{upperArmTwist:-1},right:{upperArmTwist:1}}};
for (const [side, g, key] of [['left', 1, 'k12'], ['right', -1, 'k25']]) {
  b.hands[side].upperArmTwist = 0;
  for (const [i,row] of tracks[key].entries()) row[1] -= g*roll(tracks.press[i][1],2);
  b.feet[side].ankle[1] = .07225;
}
b.pelvis[1] = .13094;
export default s;

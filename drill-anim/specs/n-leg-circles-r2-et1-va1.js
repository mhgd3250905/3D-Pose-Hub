import base from './n-leg-circles-r2-et1.js';

const spec = structuredClone(base);
spec.id = 'n-leg-circles-r2-et1-va1';
spec.revisionOf = base.id;

// The original ankle targets use the older rig's shorter reach. Preserve each
// hip-to-ankle direction while extending the working leg on armfix-r2.
const hip = [-0.081543, 0.9157380653284275, 0.0036963];
const reach = 0.8255;
const ankleKeys = Object.entries(spec.pose.deltas).filter(([, delta]) => delta.feet?.right?.ankle);
const tracks = hip.map((_, axis) => {
  const entry = ankleKeys.find(([, delta]) => delta.feet.right.ankle[axis] === 1);
  if (!entry) throw Error(`Missing right ankle track for axis ${axis}`);
  return spec.timeline.tracks[entry[0]];
});
for (let i = 0; i < tracks[0].length; i++) {
  const time = tracks[0][i][0];
  if (tracks.some(track => track[i]?.[0] !== time)) throw Error('Right ankle tracks must share frame times');
  const direction = tracks.map((track, axis) => track[i][1] - hip[axis]);
  const scale = reach / Math.hypot(...direction);
  for (const [axis, track] of tracks.entries()) track[i][1] = hip[axis] + direction[axis] * scale;
}

export default spec;

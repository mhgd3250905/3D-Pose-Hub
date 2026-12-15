// Refine the r2 fold. Open the knee guide gradually for the last part of
// the descent and follow it with a slightly wider front shoe heading. The
// right hand approaches from the front, with less inward bend at the wrist.
import original from './h-split-squat-shoelace-reach-r2.js';

const spec = structuredClone(original);
spec.id = 'h-split-squat-shoelace-reach-r3';
const tracks = spec.timeline.tracks;
const front = spec.pose.base.feet.right;
front.heading = -22;
spec.pose.deltas.clearance = { feet: { right: { pole: [-.825] } } };
tracks.clearance = [];
for (const [i, [time, d, ease]] of tracks.down.entries()) {
  tracks.clearance.push([time, d ** 3, ease]);
  const mix = d * d;
  tracks.k18[i][1] += .039 * mix;
  tracks.k19[i][1] += .011 * mix;
  tracks.k27[i][1] -= .24 * d;
  // Keep the fingertips clear of the knee and finish on the shoe upper.
  const arc = Math.sin(Math.PI * d);
  const dir = [-.06 + .14 * mix, -1, .05 + .07 * mix + .28 * arc];
  const length = Math.hypot(...dir);
  for (const [j, v] of dir.entries()) tracks['k' + (21 + j)][i][1] = v / length;
}
export default spec;

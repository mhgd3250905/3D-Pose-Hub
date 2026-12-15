// Equal phase steps undersample the s^0.7 takeoff. Solving at the actual frame times
// keeps the left elbow from snapping straight at frames 31 and 179 with the palms fixed.
import original, { probe } from './h-lunge-to-half-split-flow.js';

const spec = structuredClone(original);
spec.id = 'h-lunge-to-half-split-flow-r2';
const waist = spec.timeline.tracks.k4;
if (spec.pose.deltas.k4?.chest?.waist?.[0]?.[1] !== 1 || waist.length !== spec.fps * spec.timeline.duration) {
  throw new Error('Expected one waist key per frame on k4');
}
for (const [frame, key] of waist.entries()) {
  const phase = probe.sOf(frame / spec.fps);
  key[1] = +probe.waistOf(phase).toFixed(4);
}
export default spec;

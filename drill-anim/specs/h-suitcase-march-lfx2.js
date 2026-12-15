// The low march was already alternating correctly, but the original 17°
// toe-down track pitched the forefoot through the floor on takeoff and return.
// Reduce pitch only in the lower half of each lift. Both ankle paths, peak
// poses, weight shifts and the calibrated V5 dumbbell grip stay unchanged.
import original from './h-suitcase-march-lfx1.js';

const spec = structuredClone(original);
spec.id = 'h-suitcase-march-lfx2';
spec.revisionOf = original.id;
const tracks = spec.timeline.tracks;
for (const [key, lift] of [['k30', 'leftLift'], ['k37', 'rightLift']]) {
  if (spec.pose.deltas[key]?.feet?.[lift === 'leftLift' ? 'left' : 'right']?.rot?.[0]?.[1] !== 1) {
    throw new Error('Unexpected suitcase march foot pitch channel');
  }
  tracks[key] = tracks[key].map(([t, pitch, ease], i) => {
    const [time, height] = tracks[lift][i];
    if (t !== time) throw new Error('Mismatched suitcase march tracks');
    const low = Math.max(0, 1 - 2 * height);
    return [t, pitch * (1 - low * low), ease];
  });
}
export default spec;

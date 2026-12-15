import original from './h-high-knees.js';

const spec = structuredClone(original);
spec.id = 'h-high-knees-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
// Keep the original hand orientation while aligning forearm roll to the wrist.
for (const [key, delta] of Object.entries(spec.pose.deltas)) {
  for (const side of ['left', 'right']) {
    if (delta.hands?.[side]?.elbowTwist) {
      for (const point of spec.timeline.tracks[key]) point[1] = side === 'left' ? -13 : 13;
    }
  }
}
// Clear the small sole penetration at forefoot contact.
for (const key of ['k31', 'k38']) {
  for (const point of spec.timeline.tracks[key]) point[1] += .0003;
}
export default spec;

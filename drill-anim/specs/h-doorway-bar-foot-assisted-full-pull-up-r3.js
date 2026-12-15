// Keep the reviewed grip, stool, top position and timing. The old height
// curve hit the arm reach limit at the ends and snapped into elbow flexion.
// Interpolate between the two reachable heights instead, slowing the first
// part of the pull where a few millimetres cause the biggest elbow turn.
import previous from './h-doorway-bar-foot-assisted-full-pull-up-r2.js';

const spec = structuredClone(previous);
spec.id = 'h-doorway-bar-foot-assisted-full-pull-up-r3';
spec.revisionOf = previous.id;
const t = spec.timeline.tracks;
const bottom = t.k1[0][1];
const top = Math.max(...t.k1.map(row => row[1]));
if (!spec.pose.deltas.k1?.pelvis?.[1] || !spec.pose.deltas.k4?.feet?.left?.pole?.[0] ||
    !spec.pose.deltas.k7?.feet?.right?.pole?.[0]) throw Error('Unexpected assisted pull-up tracks');

for (const [i, [, effort]] of t.effort.entries()) {
  const phase = effort * (.75 + effort * (.55 - .30 * effort));
  const y = bottom + (top - bottom) * phase;
  t.k1[i][1] = +y.toFixed(7);
  // Follow the fixed shoes with less outward rotation of the knees.
  t.k4[i][1] = .15;
  t.k7[i][1] = -.15;
  t.k5[i][1] = t.k8[i][1] = +(y - .31).toFixed(7);
}
export default spec;

// Let the inside heel and forefoot share contact as the shoe rolls inward.
import base from './n-seated-ir-drop-r3.js';

const spec = structuredClone(base);
spec.id = 'n-seated-ir-drop-r4';
spec.revisionOf = base.id;
for (const side of ['left', 'right']) {
  const [key] = Object.entries(spec.pose.deltas).find(([, pose]) => pose.feet?.[side]?.roll === 1);
  const pitch = side + 'HeelPitch';
  spec.pose.deltas[pitch] = { feet: { [side]: { pitch: 1 } } };
  spec.timeline.tracks[pitch] = spec.timeline.tracks[key].map(([t, roll, ease]) =>
    [t, -4.15 * Math.abs(roll) / 57, ease]);
}
export default spec;

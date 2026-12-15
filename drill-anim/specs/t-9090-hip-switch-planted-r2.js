// The planted switch and s-9090-wu1 share the same pose and timing.
// Use its V6 seat correction and retain this drill's identity and arm pose.
import original from './t-9090-hip-switch-planted.js';
import corrected from './s-9090-wu2.js';

const spec = structuredClone(original);
spec.id = 't-9090-hip-switch-planted-r2';
spec.revisionOf = original.id;
spec.timeline = structuredClone(corrected.timeline);
const tracks = spec.timeline.tracks;

// A small residual contact error remains when the front shin settles.
// Keep the ankle pivots fixed and ease the correction out during the switch.
for (const row of tracks.pelvis_1) row[1] += .0003;
for (const side of ['left', 'right']) {
  const sign = side === 'left' ? 1 : -1;
  for (const [i, row] of tracks['feet_' + side + '_pole_1'].entries()) {
    const roll = tracks['feet_' + side + '_roll'][i][1];
    const w = Math.max(0, Math.min(1, sign * roll / 80));
    row[1] += .001 * w * w * (3 - 2 * w);
  }
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;

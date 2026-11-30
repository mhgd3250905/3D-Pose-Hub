import baseline from './h-chair-sit-to-stand.js';

const tracks = structuredClone(baseline.timeline.tracks);

// Restore standing height over the final part of the rise. The seated
// phase, planted feet and chair are inherited at their original positions.
for (const key of tracks.k1) {
  const height = key[1];
  const rise = Math.min(1, Math.max(0, (height - 0.77) / 0.114));
  key[1] = height + 0.0707 * (rise * rise * (3 - 2 * rise));
}

export default {
  ...baseline,
  id: 'h-chair-sit-to-stand-va1',
  timeline: {...baseline.timeline, tracks},
};

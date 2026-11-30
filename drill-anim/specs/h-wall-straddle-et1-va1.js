import baseline from './h-wall-straddle-et1.js';

const tracks = structuredClone(baseline.timeline.tracks);
const reach = 0.8255;

// Move each ankle radially along the wall plane. The local Y coordinate
// controls wall depth, so keep it and the existing shoe rotations.
for (const [xTrack, yTrack, zTrack, hipX] of [
  ['k0', 'k1', 'k2', 0.081543],
  ['k7', 'k8', 'k9', -0.081543],
]) {
  const hipY = 0.9157380653;
  const hipZ = 0.0036963;
  for (const [frame, xKey] of tracks[xTrack].entries()) {
    const yKey = tracks[yTrack][frame];
    const zKey = tracks[zTrack][frame];
    const dx = xKey[1] - hipX;
    const dy = yKey[1] - hipY;
    const dz = zKey[1] - hipZ;
    const scale = Math.sqrt(reach ** 2 - dy ** 2) / Math.hypot(dx, dz);
    xKey[1] = hipX + scale * dx;
    zKey[1] = hipZ + scale * dz;
  }
}

export default {
  ...baseline,
  id: 'h-wall-straddle-et1-va1',
  timeline: {...baseline.timeline, tracks},
};

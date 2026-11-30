import published from './h-kneeling-pushup-gc2.js';

// Knee axis at the published top pose (metres). Pivot the straight trunk and
// thighs together while the original hand and foot targets remain planted.
const kneeX = 0.82943;
const kneeY = 0.04931;
const extensionDegrees = 2.58;
const { down, k0, k1, k3 } = published.timeline.tracks;
const pelvisX = [];
const pelvisY = [];
const hipsPitch = [];

for (const [index, [time, depth, easing]] of down.entries()) {
  const degrees = -extensionDegrees * (1 - depth) ** 2;
  const angle = degrees * Math.PI / 180;
  const x = k0[index][1] - kneeX;
  const y = k1[index][1] - kneeY;
  pelvisX.push([time, kneeX + x * Math.cos(angle) - y * Math.sin(angle), easing]);
  pelvisY.push([time, kneeY + x * Math.sin(angle) + y * Math.cos(angle), easing]);
  hipsPitch.push([time, k3[index][1] + degrees, easing]);
}

export default {
  ...published,
  id: 'h-kneeling-pushup-gc2-visual-r1',
  timeline: {
    ...published.timeline,
    tracks: { ...published.timeline.tracks, k0: pelvisX, k1: pelvisY, k3: hipsPitch },
  },
};

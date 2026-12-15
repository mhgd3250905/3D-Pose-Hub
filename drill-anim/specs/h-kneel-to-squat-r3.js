// Keep both rear contacts until the lead foot has finished landing. The
// previous left-knee lift started two frames before the right heel settled.
import prior from './h-kneel-to-squat-r2.js';

const s = structuredClone(prior);
s.id = 'h-kneel-to-squat-r3';
for (const [key, track] of Object.entries(s.timeline.tracks)) {
  // The right leg still swings on frames 72 and 73. Preserve its ankle,
  // while the pelvis and planted side wait two frames to transfer weight.
  if (key === 'phase' || key === 'tuckR' || s.pose.deltas[key]?.feet?.right?.ankle ||
      s.pose.deltas[key]?.feet?.right?.rot) continue;
  const src = prior.timeline.tracks[key];
  for (let frame = 72; frame < 92; frame++) {
    const t = 71 + 21 * Math.max(0, frame - 73) / 19;
    const lo = Math.floor(t), u = t - lo;
    const value = (1 - u) * src[lo][1] + u * src[lo + 1][1];
    for (const i of [frame, 300 - frame]) track[i][1] = value;
  }
}
export default s;

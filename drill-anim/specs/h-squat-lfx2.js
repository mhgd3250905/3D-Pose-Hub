// Keep the approved squat and the arm swing direction. The old additive wrist
// tracks overreach on ascent, forcing the solver to straighten both elbows abruptly.
import original from './h-squat-lfx1.js';
import { sampleTrack } from './_draft-native8-r1.mjs';

const s = structuredClone(original);
s.id = 'h-squat-lfx2';
const { tracks, duration } = s.timeline;
// The old time ramp overshoots the standing pelvis by 2.3 mm on the way up,
// then dips back down. Use the same smooth height correction at equal depths.
const atRest = tracks.kn1y[0][1];
for (const [i, key] of tracks.kn1y.entries()) {
  const a = Math.max(0, 1 - tracks.down[i][1] / 0.1);
  key[1] = +(atRest * a * a * (3 - 2 * a)).toFixed(8);
}
for (const [prefix, first, sign] of [['scL', 4, 1], ['scR', 10, -1]]) {
  // The hand targets are in the chest frame. These are the shoulder pivots
  // in the armfix-r2 engine's reset pose (metres), not GLB world positions.
  const shoulder = [sign * 0.1879072, 1.37005, -0.0041962];
  const armReach = 0.48425; // ~5.6 degrees of soft elbow bend with the original arm lengths.
  const swing = shoulder.map((_, i) => tracks['k' + (first + i)]);
  const shifts = shoulder.map((_, i) => tracks[prefix + i]);
  const corrected = [[], [], []];
  for (const [index, [t]] of swing[0].entries()) {
    const d = shoulder.map((origin, i) =>
      swing[i][index][1] + sampleTrack(shifts[i], duration, t) - origin);
    const factor = armReach / Math.hypot(...d);
    for (let i = 0; i < 3; i++) {
      const offset = shoulder[i] + factor * d[i] - swing[i][index][1];
      corrected[i].push([t, +offset.toFixed(8), 'linear']);
    }
  }
  for (const [i, keys] of corrected.entries()) tracks[prefix + i] = keys;
}
export default s;

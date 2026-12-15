// Keep the original overhead grip and the four-second eccentric. Reaching
// backwards for a flat seat put the right ankle more than 100 degrees out
// of line with its shin. Step up in front, clear the near edge with the
// toes, and keep the trailing leg under the hips through the transfer.
import previous from './h-doorway-bar-negative-pull-up-r2.js';
export { bar, duration, eccentric } from './h-doorway-bar-negative-pull-up-r2.js';

const s = structuredClone(previous);
s.id = 'h-doorway-bar-negative-pull-up-r3';
export const chair = s.props.at(-1);
chair.at[2] = 0.57; // seat spans z = 0.305 to 0.835
const { tracks } = s.timeline;
const height = tracks.k1.map(k => k[1]);
const seat = chair.height + .002;
const stand = .038, step = .375;
const ease = (f, a, b) =>
  .5 - .5 * Math.cos(Math.PI * Math.max(0, Math.min(1, (f-a) / (b-a))));
const put = (track, i, value) => { tracks[track][i][1] = +value.toFixed(6); };
s.pose.deltas.stepPitch = { feet: { right: { pitch: 1 } } };
tracks.stepPitch = [];

for (let i = 0; i < height.length; i++) {
  // Round the abrupt switch from the arm reach limit to the step-off curve.
  // The smoothed envelope stays at or above the original reachable height.
  if (i >= 264 && i <= 278) {
    let avg = 0;
    for (let k = -5; k <= 5; k++) avg += height[i+k] * (6-Math.abs(k)) / 36;
    put('k1', i, Math.max(height[i],avg));
  }
  const h = tracks.k1[i][1];
  const clearance = .08 * ease(i,37,55) * (1-ease(i,267,282));
  const hang = Math.max(0, (h-.928)*ease(i,34,40) + clearance);
  const z = stand + .064 * ease(i,79,108) * (1-ease(i,119,148));
  let lift = hang, depth = z, pitch = 0;
  if (i <= 51 || i >= 230) {
    // Same arc for the first step and the step down. On the return from
    // the hang the sole starts above the ground, not on it.
    const q = i <= 51 ? i : i <= 276 ? i-227 : 329-i;
    const from = i >= 230 && i <= 276 ? hang : 0;
    lift = from + (.505-from)*ease(q,4,23) - (.505-seat)*ease(q,23,37);
    depth = stand + (step-stand)*ease(q,16,36);
    pitch = 22 * (ease(q,4,18)-ease(q,18,30));
  } else if (i < 97) {
    lift = seat + (.564-seat)*ease(i,51,70) - .035*ease(i,72,97);
    depth = step + (z-step)*ease(i,52,75);
  }
  // The descriptor stores each function leaf in one per-frame track.
  put('k5', i, z);
  put('k6', i, hang);
  put('k9', i, z + .68);
  put('k11', i, depth);
  put('k12', i, lift);
  put('k15', i, depth + .68);
  tracks.stepPitch.push([tracks.k1[i][0],+pitch.toFixed(5),'linear']);
}
export default s;

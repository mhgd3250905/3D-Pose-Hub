// Clear the shaft on the way up. A small cosine displacement of the
// pelvis carries the head back with the torso, with zero slope at both
// ends. Leave the bar, grip, seat and eccentric phase unchanged.
import previous from './h-doorway-bar-negative-pull-up-r3.js';
export { bar, chair, duration, eccentric } from './h-doorway-bar-negative-pull-up-r3.js';

const s = structuredClone(previous);
s.id = 'h-doorway-bar-negative-pull-up-r4';
const z = s.timeline.tracks.k2;
for (let i = 36; i < 62; i++) {
  const offset = .017 * (1 + Math.cos(Math.PI * (i-49) / 13)) / 2;
  z[i][1] = +(z[i][1] - offset).toFixed(6);
}
export default s;

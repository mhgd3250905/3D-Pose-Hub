// Keep the existing fingertip direction and relax the palm roll while
// the arms pass through shoulder height. Copy only the affected tracks.
import step from './h-step-jack-r4.js';
import { rotV, nrm } from './_fb4a-body.mjs';
const tracks = { ...step.timeline.tracks };
const source = step.timeline.tracks;
for (const [first, sign] of [[6, 1], [15, -1]]) {
  const vector = (start, i) => [0, 1, 2].map(k => source['arm_k' + (start + k)][i][1]);
  const normals = source.out.map(([, u], i) =>
    rotV(vector(first + 3, i), nrm(vector(first, i)), -sign * (112 * u * (1 - u) + 10 * u)));
  for (let j = 0; j < 3; j++) {
    const key = 'arm_k' + (first + 3 + j);
    tracks[key] = source[key].map(([time, , curve], i) => [time, normals[i][j], curve]);
  }
}
export default { ...step, id: 'h-step-jack-r5', revisionOf: step.id, timeline: { ...step.timeline, tracks } };

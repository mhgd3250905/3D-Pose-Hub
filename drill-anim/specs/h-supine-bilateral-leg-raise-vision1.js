// Adapt the r2-v24 action to the actual V5 leg lengths. The baked ankle
// tracks are in the standing hip frame, so lengthening this radius keeps
// each original lift direction, rhythm and foot orientation.
import base from './h-supine-bilateral-leg-raise-r2.js';

const spec = structuredClone(base);
spec.id = 'h-supine-bilateral-leg-raise-vision1';
spec.revisionOf = base.id;

const hipY = 0.9157381;
const hipZ = 0.0036963;
const thigh = 0.4097400;
const shin = 0.4167725;
const kneeAngle = 175 * Math.PI / 180;
const radius = Math.sqrt(thigh ** 2 + shin ** 2 - 2 * thigh * shin * Math.cos(kneeAngle));
for (const [yKey, zKey] of [['k3', 'k4'], ['k10', 'k11']]) {
  const yTrack = spec.timeline.tracks[yKey];
  const zTrack = spec.timeline.tracks[zKey];
  for (let i = 0; i < yTrack.length; i++) {
    const y = yTrack[i][1] - hipY;
    const z = zTrack[i][1] - hipZ;
    const scale = radius / Math.hypot(y, z);
    yTrack[i][1] = hipY + y * scale;
    zTrack[i][1] = hipZ + z * scale;
  }
}
export default spec;

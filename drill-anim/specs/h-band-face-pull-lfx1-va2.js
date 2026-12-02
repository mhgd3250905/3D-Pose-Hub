import published from './h-band-face-pull-lfx1.js';
import { addHandOffset } from '../lib/lfx-offset-r1.mjs';

// The archived standing shoulder positions and native V5 arm lengths.
const shoulder = [0.1879072, 1.3626318, -0.0064247];
const upper = 0.256780514;
const lower = 0.228046537;
const releaseAngle = 168.6 * Math.PI / 180;
const releaseReach = Math.sqrt(upper ** 2 + lower ** 2 - 2 * upper * lower * Math.cos(releaseAngle));
const tracks = published.timeline.tracks;

function releaseWeight(pull, frame) {
  // Give the moving return more time to straighten. On the rising pull,
  // retain the short easing region immediately after the reach.
  const next = tracks.pull[frame + 1]?.[1] ?? tracks.pull[0][1];
  const previous = tracks.pull[frame - 1]?.[1] ?? tracks.pull.at(-1)[1];
  const returning = pull > 0 && (next < pull || previous > pull);
  const end = returning ? 0.42 : 0.25;
  const fullReach = 0.096;
  const t = Math.max(0, Math.min(1, (pull - fullReach) / (end - fullReach)));
  return 1 - t * t * (3 - 2 * t);
}
function offsetKeys(side) {
  const sign = side === 'left' ? 1 : -1;
  const [x, y, z] = side === 'left' ? [tracks.k0, tracks.k1, tracks.k2] : [tracks.k12, tracks.k13, tracks.k14];
  const keys = tracks.pull.map(([time, pull], i) => {
    const arm = [x[i][1] - sign * shoulder[0], y[i][1] + tracks.kn1h[i][1] - shoulder[1], z[i][1] - shoulder[2]];
    const scale = (releaseReach / Math.hypot(...arm) - 1) * releaseWeight(pull, i);
    return [time, arm.map(component => component * scale)];
  });
  return [...keys, [published.timeline.duration, keys[0][1]]];
}

const left = addHandOffset(published, 'releaseReachL', 'left', 'wrist', offsetKeys('left'));
const both = addHandOffset(left, 'releaseReachR', 'right', 'wrist', offsetKeys('right'));
export default { ...both, id: 'h-band-face-pull-lfx1-va2', revisionOf: published.id };

// Retain the unsupported pause and separate padded hand catch. Reuse
// the R3 kneecap roll, toe bend and sit-back of the floor variant.
import source from './h-anchored-nordic-eccentric-pause.js';
import floor from './h-floor-nordic-hand-reset-vision3.js';

const s = structuredClone(source);
s.id = 'h-anchored-nordic-eccentric-pause-r2';
s.revisionOf = source.id;
s.alignBendPlanes = true;
s.pose = structuredClone(floor.pose);
s.v6 = structuredClone(floor.v6);
const cushion = s.props.at(-1);
const top = cushion.size[1];
const count = Math.round(s.timeline.duration * s.fps);
// Frame pairs are [pause variant, floor variant]. Use exact 30 Hz
// samples at both sides of the pause, catch, push and release.
const timing = [[0,0],[20,30],[153,117],[177,117],[192,135],
  [206,150],[238,170],[286,195],[count,240]];
function read(rows, f) {
  const [end, hi] = timing.find(([t]) => t > f);
  const [start, lo] = timing.findLast(([t]) => t <= f);
  const k = lo + (hi - lo) * (f - start) / (end - start);
  const i = Math.floor(k), v = rows[i][1];
  return v + ((rows[i+1]?.[1] ?? v) - v) * (k - i);
}
const tracks = {};
for (const [name, rows] of Object.entries(floor.timeline.tracks)) {
  if (name === 'toe') {
    tracks.toe = [[0, -78, 'linear'], [s.timeline.duration, -78, 'linear']];
    continue;
  }
  tracks[name] = Array.from({ length: count }, (_, f) => {
    let v = read(rows, f);
    // Map the floor path onto the higher surface without shifting
    // the chest-height starting pose. Maintain a fixed palm plant.
    if (name.endsWith('.wrist.1')) v *= (0.68 - 0.0298 - top) / (0.68 - 0.0298);
    return [+(f/s.fps).toFixed(5), +v.toFixed(6), 'linear'];
  });
}
tracks.deepPause = source.timeline.tracks.deepPause;
s.pose.deltas.deepPause = {};
s.timeline.tracks = tracks;
s.keyFrames = [0, 2/3, 2.8, 5.1, 5.5, 5.9, 6.4, 206/30, 238/30, 286/30];

// A tucked forefoot raises the heel. Move the roller and its wall
// brackets together; raise the sofa deck 50 mm for roller clearance.
const rail = floor.props.find(p => p.type === 'foamRoller');
const previous = s.props.find(p => p.type === 'foamRoller');
const dz = rail.at[2] - previous.at[2], dy = rail.at[1] - previous.at[1];
for (const p of s.props) {
  if (p.type === 'mat') p.at[1] = 0;
  if (p === previous) p.at = [...rail.at];
  if (p === cushion || p.type !== 'wall') continue;
  if (Math.abs(p.at[0]) === .239) {
    p.at[1] += dy;
    if (p.size[2] > .1) {
      p.at[2] += dz;
      p.size[2] += dz;
    }
  } else if (p.at[1] > 0) p.at[1] += .05;
  else if (p.size[1] === .264) p.size[1] += .05;
}
export default s;

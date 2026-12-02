import published from './h-band-face-pull-lfx1.js';
import { sampleTrack } from './_draft-native8-r1.mjs';

// Retain two four-second repetitions. At 30 fps, each starts with 20 straight
// frames, then 40 pull, 24 contracted hold and 36 return frames.
const fps = 30;
const repFrames = 120;
const straightEnd = 20;
const pullEnd = 60;
const contractionEnd = 84;
const { duration, tracks } = published.timeline;
const wristTracks = { left: ['k0', 'k1', 'k2'], right: ['k12', 'k13', 'k14'] };
const shoulder = { left: [0.1879072, 1.3626318, -0.0064247], right: [-0.1879072, 1.3626318, -0.0064247] };
const upper = 0.256780514;
const lower = 0.228046537;
const reachAngle = 168.6 * Math.PI / 180;
const reach = Math.sqrt(upper ** 2 + lower ** 2 - 2 * upper * lower * Math.cos(reachAngle));
const clamp = u => Math.max(0, Math.min(1, u));
const at = (name, time) => sampleTrack(tracks[name], duration, time);

function reachOffset(side, wrist, pull, returning) {
  const direction = wrist.map((x, axis) => x - shoulder[side][axis]);
  const taperEnd = returning ? 0.42 : 0.25;
  const amount = clamp((pull - 0.096) / (taperEnd - 0.096));
  const weight = 1 - amount * amount * (3 - 2 * amount);
  const scale = (reach / Math.hypot(...direction) - 1) * weight;
  return direction.map(x => x * scale);
}

function measurePath(start, end, returning) {
  const subdivisions = 600;
  const path = [];
  let distance = 0;
  let previous;
  for (let i = 0; i <= subdivisions; i++) {
    const time = start + (end - start) * i / subdivisions;
    const wrist = wristTracks.left.map((name, axis) => at(name, time) + (axis === 1 ? at('kn1h', time) : 0));
    const offset = reachOffset('left', wrist, at('pull', time), returning);
    const point = wrist.map((x, axis) => x + offset[axis]);
    if (previous) distance += Math.hypot(...point.map((x, axis) => x - previous[axis]));
    path.push({ time, distance });
    previous = point;
  }
  return path;
}

// Pace the corrected path by distance using a steady middle speed and cosine
// acceleration/deceleration at each end. Interpolating the same source time
// for every track keeps the palms and elbow orientation synchronized.
function easedDistance(u, ramp) {
  const rampArea = t => t / 2 - ramp * Math.sin(Math.PI * t / ramp) / (2 * Math.PI);
  if (u < ramp) return rampArea(u) / (1 - ramp);
  if (u > 1 - ramp) return 1 - rampArea(1 - u) / (1 - ramp);
  return (u - ramp / 2) / (1 - ramp);
}
function pacedTime(path, progress, ramp) {
  const end = path.at(-1);
  const distance = end.distance * easedDistance(progress, ramp);
  const high = path.findIndex(entry => entry.distance >= distance);
  if (high <= 0) return high === 0 ? path[0].time : end.time;
  const a = path[high - 1], b = path[high];
  return a.time + (b.time - a.time) * (distance - a.distance) / (b.distance - a.distance);
}

const sourcePhases = [0, 4].map(start => ({
  start,
  pull: measurePath(start + 0.5, start + 2, false),
  release: measurePath(start + 3, start + 4, true),
}));
function sourceTime(frame, phase) {
  const { start, pull, release } = phase;
  if (frame <= straightEnd) return start + 0.5 * frame / straightEnd;
  if (frame < pullEnd) return pacedTime(pull, (frame - straightEnd) / (pullEnd - straightEnd), 0.08);
  if (frame <= contractionEnd) return start + 2 + (frame - pullEnd) / (contractionEnd - pullEnd);
  return pacedTime(release, (frame - contractionEnd) / (repFrames - contractionEnd), 0.18);
}

const names = Object.keys(tracks);
const retimed = Object.fromEntries(names.map(name => [name, []]));
for (let frame = 0; frame < 2 * repFrames; frame++) {
  const localFrame = frame % repFrames;
  const time = sourceTime(localFrame, sourcePhases[Math.floor(frame / repFrames)]);
  const values = Object.fromEntries(names.map(name => [name, at(name, time)]));
  for (const [side, components] of Object.entries(wristTracks)) {
    const wrist = components.map((name, axis) => values[name] + (axis === 1 ? values.kn1h : 0));
    const offset = reachOffset(side, wrist, values.pull, localFrame > contractionEnd);
    components.forEach((name, axis) => { values[name] += offset[axis]; });
  }
  for (const name of names) retimed[name].push([frame / fps, values[name], 'linear']);
}

export default {
  ...published,
  id: 'h-band-face-pull-lfx1-va3',
  revisionOf: published.id,
  timeline: { ...published.timeline, tracks: retimed },
  keyFrames: [0, 20, 40, 60, 84, 102, 120, 140, 160, 180, 204, 222, 239].map(frame => frame / fps),
};

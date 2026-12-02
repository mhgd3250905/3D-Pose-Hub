import baseline from './adductors-C.js';

const radians = Math.PI / 180;
const arcHip = [0.0815, 0.852, 0.0057];
const originalReach = Math.hypot(0.35292, 0.40981) ** 2
  - 2 * 0.35292 * 0.40981 * Math.cos(179.2 * radians);
const arcRadius = Math.sqrt(originalReach);

// From the pinned V5 bind and the archived hips-frame ankle transform.
// Measure extension with the actual thigh and shin, not the source arc's radius.
const bindHip = [0.081543, 0.91573805, 0.00369624];
const thighLength = Math.hypot(0.0004211, -0.409738, 0.0012148);
const shinLength = Math.hypot(0.0008726, -0.4159793, -0.0256867);
const straightReach = Math.sqrt(thighLength ** 2 + shinLength ** 2
  - 2 * thighLength * shinLength * Math.cos(177.5 * radians));

const baseAnkle = baseline.pose.base.feet.left.ankle;
const endAnkle = baseline.pose.deltas.add.feet.left.ankle;
const offsets = { offX: [], offY: [], offZ: [] };
for (const [time, sweep, easing] of baseline.timeline.tracks.add) {
  const phase = Math.min(1, Math.max(0, (sweep - 0.08) / 0.64));
  const ease = phase * phase * (3 - 2 * phase);
  const lateral = (28 - 44.5 * sweep) * radians;
  const forward = (15 + 7 * ease) * radians;
  const x = sweep ? arcHip[0] + arcRadius * Math.sin(lateral) : baseAnkle[0];
  const z = sweep ? arcHip[2] + arcRadius * Math.cos(lateral) * Math.sin(forward) : baseAnkle[2];
  const y = bindHip[1] - Math.sqrt(straightReach ** 2 - (x - bindHip[0]) ** 2 - (z - bindHip[2]) ** 2);
  const ankle = [x, y, z];
  for (const [i, axis] of ['offX', 'offY', 'offZ'].entries()) {
    const chord = baseAnkle[i] + sweep * (endAnkle[i] - baseAnkle[i]);
    offsets[axis].push([time, Number((ankle[i] - chord).toFixed(6)), easing]);
  }
}

export default {
  ...baseline,
  id: 'adductors-C-visual-r1',
  timeline: {
    ...baseline.timeline,
    tracks: { ...baseline.timeline.tracks, ...offsets },
  },
};

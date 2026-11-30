import published from './hip-abductors-B-r5.js';

// The authored ankle targets are blended on chords. Restore the radius of the
// blended ankle in the same hips frame while retaining the opening direction.
const hip = [0.081543, 0.915738065, 0.0036963];
const thigh = 0.409740017;
const shin = 0.416772535;
const kneeAngle = 177.5 * Math.PI / 180;
const reach = Math.sqrt(thigh ** 2 + shin ** 2 - 2 * thigh * shin * Math.cos(kneeAngle));
const pose = published.pose;
const { open, bow } = published.timeline.tracks;
const base = pose.base.feet.left.ankle;
const opened = pose.deltas.open.feet.left.ankle;
const bowed = pose.deltas.bow.feet.left.ankle;

const corrections = open.map(([time, opening, easing], frame) => {
  const bowing = bow[frame][1];
  const axis = base.map((a, i) => a + opening * (opened[i] - a) + bowing * (bowed[i] - a) - hip[i]);
  const scale = reach / Math.hypot(...axis) - 1;
  return [time, axis.map(a => a * scale), easing];
});
const tracks = { ...published.timeline.tracks };
const deltas = { ...pose.deltas };
for (const [i, name] of ['ankleReachX', 'ankleReachY', 'ankleReachZ'].entries()) {
  tracks[name] = corrections.map(([time, offset, easing]) => [time, offset[i], easing]);
  const feet = {};
  for (const side of ['left', 'right']) {
    const ankle = pose.base.feet[side].ankle.slice();
    ankle[i] += i === 0 && side === 'right' ? -1 : 1;
    feet[side] = { ankle };
  }
  deltas[name] = { feet };
}

export default {
  ...published,
  id: 'hip-abductors-B-r5-va1',
  revisionOf: published.id,
  timeline: { ...published.timeline, tracks },
  pose: { ...pose, deltas },
};

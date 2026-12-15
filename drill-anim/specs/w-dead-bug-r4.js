// The r3 ankle targets used the old 353 mm thigh. The knees started 61 mm
// beyond the hips, with the ankles 49 mm below the knees. Rebuild the arc
// against the armfix leg, keeping the r3 contralateral hand and timing tracks.
import original from './w-dead-bug-r3.js';

const spec = structuredClone(original);
spec.id = 'w-dead-bug-r4';
const { base, deltas } = spec.pose;
const tracks = spec.timeline.tracks;
const rad = Math.PI / 180;
const thigh = .409740, shin = .416773;
const tilt = 8;
const z = [0, 0, 1];

// Gently roll the pelvis toward the ribs. Preserve the shoulder anchor and
// world orientation of the upper trunk, including r3's elbow correction.
base.pelvis[1] -= .122 * Math.sin(1.5 * rad);
base.hips.rot = [[z, tilt]];
base.chest = { body: [[z, -tilt - 1.5]], waist: [[z, 1.5]] };

for (const [side, phase, sign] of [['left', 'a', 1], ['right', 'b', -1]]) {
  const foot = base.feet[side];
  const x = sign * .081543;
  foot.ankle = [x, 0, 0];
  foot.poleLow = [x, .62, .70];
  foot.rot = [[z, -8 - tilt]];
  deltas[phase].feet[side] = { rot: [[z, -17 - tilt]] };

  // At rest the thighs point up and the shins are level. At full reach
  // keep a small knee bend and the original low heel hover.
  const arc = tracks[phase].map(([time, t, easing]) => {
    const a = (90 - 84.5 * t - tilt) * rad;
    const b = (0.9 * t - tilt) * rad;
    return [time, .915935 - thigh * Math.cos(a) - shin * Math.cos(b),
      .003697 + thigh * Math.sin(a) + shin * Math.sin(b), easing];
  });
  for (const axis of [1, 2]) {
    const key = side + 'Ankle' + axis;
    tracks[key] = arc.map(row => [row[0], row[axis], row[3]]);
    const ankle = [x, 0, 0];
    ankle[axis] = 1;
    deltas[key] = { feet: { [side]: { ankle } } };
  }
}

export default spec;

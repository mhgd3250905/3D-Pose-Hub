import original from './h-band-biceps-curl-lfx3.js';

const s = structuredClone(original);
s.id = 'h-band-biceps-curl-r7';
s.revisionOf = original.id;
// Share supination with the forearms. Hold the elbows in the same
// position throughout both repetitions by removing the upper-arm swing.
const hands = {};
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const h = s.pose.base.hands[side];
  h.upperArmTwist = -sign * 35;
  h.elbowTwist = -sign * 45;
  hands[side] = { elbowTwist: -sign * 150 };
  for (const [key, delta] of Object.entries(s.pose.deltas)) {
    const d = delta.hands?.[side];
    if (!d) continue;
    const track = s.timeline.tracks[key];
    if (d.poleUp) for (const row of track) row[1] = track[0][1];
    if (d.wrist) {
      const axis = d.wrist.findIndex(x => x === 1);
      const angle = a => a * Math.PI / 180;
      const elbow = a => .2567805323 * Math.cos(angle(7)) * [0, -Math.cos(angle(a)), Math.sin(angle(a))][axis];
      track.forEach((row, i) => {
        row[1] += elbow(4) - elbow(4 + 8 * s.timeline.tracks.curl[i][1]);
      });
    }
  }
}
s.pose.deltas.curl = { hands };
// Route a single band under the shoes with an exit at each outside edge.
const left = s.props[1], right = s.props[3];
left.to.offset = [.062, -.078, .06];
right.to.offset = [-.062, -.078, .06];
s.props.push({ ...left, from: left.to, to: right.to });
export default s;

import original from './h-lateral-shuffle.js';

const spec = structuredClone(original);
spec.id = 'h-lateral-shuffle-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const hand = spec.pose.base.hands[side];
  hand.wrist = [sign * 0.14, 1.47, 0.33];
  hand.finger = [-sign * 0.472, 0.775, 0.424];
  hand.elbowTwist = -26 * sign;
  // Aim the knee over the forefoot as the stance widens.
  spec.pose.base.feet[side].heading = 16 * sign;
  const tracks = spec.timeline.tracks;
  const pole = tracks[side === 'left' ? 'k6' : 'k12'];
  const foot = tracks[side === 'left' ? 'k3' : 'k9'];
  pole.forEach((key, i) => {
    const offset = foot[i][1] - tracks.k0[i][1];
    key[1] += 4.6 * (offset - sign * 0.127);
  });
}
export default spec;

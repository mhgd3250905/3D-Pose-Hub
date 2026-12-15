// A taller support lets the knees start just bent. As the chest leans
// forward, let the pelvis travel forward a little, keeping the original
// elbow angle, trunk pitch, support points on the tabletop and two pauses.
import previous, { CAL, probe } from './h-table-hands-behind-squat-lean.js';
import { bodyX } from './_fb4a-body.mjs';

const spec = structuredClone(previous);
spec.id = 'h-table-hands-behind-squat-lean-r2';
const { tracks } = spec.timeline;
const { base, deltas } = spec.pose;
const height = .822;
spec.props[0].height = height;
// The rendered palm extends about 29 mm below the wrist, not 32 mm.
const wristY = height + .0296;
for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const hand = base.hands[side];
  hand.wrist[1] = wristY;
  hand.pole[1] += wristY - CAL.WY;
  const foot = base.feet[side];
  foot.at = [sign * .115, .21];
  foot.poleLow[0] = sign * .26;
}
// Follow the 8-degree shoe direction at both ends of the squat.
deltas.squat = { feet: {
  left: { poleLow: [-.05] },
  right: { poleLow: [.05] },
} };

for (const [i, [, q]] of tracks.squat.entries()) {
  const z = tracks.k2[i][1] + .026 * q;
  const pitch = tracks.k3[i][1], flex = tracks.k4[i][1];
  const body = bodyX([0, 0, z], { ...base.hips, rot: [[[1, 0, 0], pitch]] }, [[[1, 0, 0], flex]]);
  const [sx, sy, sz] = body.shoulder('left');
  const dy = Math.sqrt(probe.ARM ** 2 - (sx - CAL.HX) ** 2 - (sz - CAL.ZW) ** 2);
  tracks.k1[i][1] = wristY + dy - sy;
  tracks.k2[i][1] = z;
}
export default spec;

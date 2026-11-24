// t-frog-stand-lfx3 (legacy-fix r2 batch 3a round 2, lift calibrated on the lfx2 probe, 2026-11-23, codex/legacy-fix-r2-b3): built on t-frog-stand.js (unchanged file).
// Audit r2: both feet everted ~27 deg while the forefoot is planted before the jump (probe2 + lfx-b3 foot.py: roll -26.8..-27.5 on the
// planted frames, -32.4 in the air). lfx1 (17 deg about the ankle->toe line) gave -17 deg (the toe line points 49 deg down, so only ~60 %
// of the turn reaches the roll) and dipped the planted forefoot up to 8 mm. Change: one extra world rotation appended to each foot's rot
// chain (engine footPose applies rot after the hips carry, so it turns the foot about its ankle): INV = 30 deg of inversion about the mean
// planted ankle->toe direction (L [0.5631, -0.7503, 0.3464], R mirrored) on every frame, plus an additive ankle lift (hips frame, = world
// up through the pelvis bone rotation) on the planted frames that keeps each foot's lowest vertex at its pre-fix height (lfx-b3
// footlift.py on the pre-fix probe, keys every 15 frames, 0 in the air); lfx3 = lfx2 with the lift at 1.5 / 2.0 / 6.5 / 7.0 s scaled to
// 9.4 / 4.9 / 5.6 / 7.8 mm (lfx2 left the planted forefoot 3-8 mm above its pre-fix height there). Knees, hands, timeline and camera unchanged.
import base from './t-frog-stand.js';
const INV = 30, LIFT = {"L": [[0.0, [0.0, 8e-05, -0.00037]], [0.5, [0.0, 8e-05, -0.00037]], [1.0, [0.0, 0.0003, -0.00247]], [1.5, [0.0, -0.0012, -0.00929]], [2.0, [0.0, -0.00127, -0.00473]], [2.5, [0.0, 0.0, 0.0]], [3.0, [0.0, 0.0, 0.0]], [3.5, [0.0, 0.0, 0.0]], [4.0, [0.0, 0.0, 0.0]], [4.5, [0.0, 0.0, 0.0]], [5.0, [0.0, 0.0, 0.0]], [5.5, [0.0, 0.0, 0.0]], [6.0, [0.0, 0.0, 0.0]], [6.5, [0.0, -0.00145, -0.0054]], [7.0, [0.0, -0.00135, -0.00771]], [7.5, [0.0, 0.00029, -0.00378]], [8.0, [0.0, 8e-05, -0.00037]]], "R": [[0.0, [0.0, 7e-05, -0.00033]], [0.5, [0.0, 7e-05, -0.00033]], [1.0, [0.0, 0.0003, -0.00245]], [1.5, [0.0, -0.0012, -0.0093]], [2.0, [0.0, -0.00127, -0.00474]], [2.5, [0.0, 0.0, 0.0]], [3.0, [0.0, 0.0, 0.0]], [3.5, [0.0, 0.0, 0.0]], [4.0, [0.0, 0.0, 0.0]], [4.5, [0.0, 0.0, 0.0]], [5.0, [0.0, 0.0, 0.0]], [5.5, [0.0, 0.0, 0.0]], [6.0, [0.0, 0.0, 0.0]], [6.5, [0.0, -0.00145, -0.00541]], [7.0, [0.0, -0.00135, -0.00771]], [7.5, [0.0, 0.00029, -0.00379]], [8.0, [0.0, 7e-05, -0.00033]]]};
const s = structuredClone(base);
s.pose.base.feet.left.rot.push([[0.5631, -0.7503, 0.3464], -INV]);
s.pose.base.feet.right.rot.push([[-0.5631, -0.7503, 0.3464], INV]);
for (const [side, h] of [['left', 'L'], ['right', 'R']]) ['x', 'y', 'z'].forEach((c, i) => {
  const tn = 'lfxLift' + h + c, b = s.pose.base.feet[side].ankle, d = [{}, {}, {}]; d[i] = b[i] + 1;
  s.timeline.tracks[tn] = LIFT[h].map(([t, v]) => [t, v[i], 'linear']); s.pose.deltas[tn] = { feet: { [side]: { ankle: d } } };
});
export default { ...s, id: 't-frog-stand-lfx3', revisionOf: base.id };

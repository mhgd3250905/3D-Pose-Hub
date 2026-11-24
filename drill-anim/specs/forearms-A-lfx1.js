// forearms-A-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on forearms-A-r5.js (unchanged file).
// While a hand rests on its free target (hands.<side>.free, w = 1) around the loop seam (left f202 -> f10, right f192 -> f0; the
// fingers-back / reset block into fingers-forward), the free wrist sat at y = 0.033 and that hand's lowest vertex hovered 11.4 (L) /
// 12.0 (R) mm above the floor (dense V5 mesh dump .0w); the planted-hand frames are at 1.2 / 2.1 mm. One additive track per side on
// free.wrist y (same one-component delta form as the fw1 tracks: d = base + 1 on y) lowers the free wrist by 8.4 (L) / 9.0 (R) mm in
// those windows only (lowest vertex -> ~3 mm), ramped to 0 over the 2 frames where the hand lifts / lands. Everything else unchanged.
import base from './forearms-A-r5.js';
const s = structuredClone(base);
s.id = 'forearms-A-lfx1'; s.revisionOf = base.id;
const T = {
  left: [[0, -0.0084], [0.3333, -0.0084], [0.4, 0], [6.6667, 0], [6.7333, -0.0084], [8, -0.0084]],
  right: [[0, -0.009], [0.0667, 0], [6.3333, 0], [6.4, -0.009], [8, -0.009]],
};
for (const side of ['left', 'right']) {
  const w = s.pose.base.hands[side].free.wrist, tn = 'lfxFreeY' + side[0].toUpperCase();
  if (s.timeline.tracks[tn] || s.pose.deltas[tn]) throw Error('track name taken ' + tn);
  s.timeline.tracks[tn] = T[side].map(([t, v]) => [t, v, 'linear']);
  s.pose.deltas[tn] = { hands: { [side]: { free: { wrist: [w[0], w[1] + 1, w[2]] } } } };
}
export default s;

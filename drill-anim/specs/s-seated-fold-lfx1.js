// s-seated-fold-lfx1 (legacy-fix r2 batch 3a, 2026-11-23, codex/legacy-fix-r2-b3): built on s-seated-fold-r4.js (unchanged file).
// Audit r2: the reaching hands hang in the air over the shins with the wrist bent back (audit 103 deg; probe2 + measure.py f120: extension
// 74 deg, deviation -71 deg) because the 'hand' delta pointed the fingers outward-down ([+-0.55, -0.55, 0.6]) while the forearms reach
// inward-forward ([-+0.6, 0.11, 0.79] at full fold). Change: only the 'hand' delta's finger / normal targets: finger = the full-fold
// forearm direction drooped 25 deg toward the floor (relaxed reach toward the feet), normal = the old normal made perpendicular to it
// (palm down over the shins). palmAt (hand position), fold, legs, timeline and camera unchanged.
import base from './s-seated-fold-r4.js';
const s = structuredClone(base);
const H = s.pose.deltas.hand.hands;
H.left.finger = [-0.573, -0.3202, 0.7544]; H.left.normal = [-0.2455, -0.8112, -0.5307];
H.right.finger = [0.573, -0.3202, 0.7544]; H.right.normal = [0.2455, -0.8112, -0.5307];
export default { ...s, id: 's-seated-fold-lfx1', revisionOf: base.id };

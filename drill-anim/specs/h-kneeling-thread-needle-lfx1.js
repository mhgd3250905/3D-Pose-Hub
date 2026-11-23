// h-kneeling-thread-needle-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on h-kneeling-thread-needle-r2-gc1-hp2.js
// (unchanged file). In the threaded hold the right forearm ran diagonally through the heel of the planted left hand (left hand 11-15 mm
// inside the right forearm, legacy-audit-r2 / V5 mesh probe). The crossing sat at the heel (x ~ -0.03): the planted left hand moves 35 mm
// forward (+X, toward the head; floor 'at' [0, -0.19] -> [0.035, -0.19]) and the threaded right wrist 30 mm back toward the knees
// (free wrist x -0.10 -> -0.13), so the forearm passes behind the heel. Hand orientations, timing, arc and the other GC fixes unchanged.
import base from './h-kneeling-thread-needle-r2-gc1-hp2.js';
const s = structuredClone(base);
s.id = 'h-kneeling-thread-needle-lfx1'; s.revisionOf = base.id;
s.pose.base.hands.left.at = [0.035, -0.19];
const w = s.pose.base.hands.right.free.wrist; s.pose.base.hands.right.free.wrist = [-0.13, w[1], w[2]];
export default s;

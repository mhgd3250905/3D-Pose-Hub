// h-kneeling-thread-needle-lfx2 (legacy-fix r2 batch 3b round 2, 2026-11-23, codex/legacy-fix-r2-b3): built on
// h-kneeling-thread-needle-r2-gc1-hp2.js (unchanged file). In the threaded hold the right forearm ran diagonally through the heel of the
// planted left hand (left hand 11-15 mm inside the right forearm, legacy-audit-r2 / V5 mesh probe). lfx1 (left hand +35 mm forward,
// right wrist 30 mm back) cut it to 6.3 mm but the moved right wrist raised its wrist deviation 4 deg and took the right hand 4.7 mm into
// the floor. lfx2: only the planted left hand moves, 60 mm forward (+X, toward the head; floor 'at' [0, -0.19] -> [0.06, -0.19]), so the
// threading arm passes behind its heel. Everything else unchanged.
import base from './h-kneeling-thread-needle-r2-gc1-hp2.js';
const s = structuredClone(base);
s.id = 'h-kneeling-thread-needle-lfx2'; s.revisionOf = base.id;
s.pose.base.hands.left.at = [0.06, -0.19];
export default s;

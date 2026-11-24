// serratus-C-lfx4 (legacy-fix r2 batch 3 wrist, 2026-11-23, codex/legacy-fix-r2-b3): built on serratus-C-lfx1.js (unchanged file; lfx2 /
// lfx3 are the elbow-pole probes, not used). Ring push-up plus: the wrist deviation peaks (35.5 deg) in the straight-arm frames, where the
// elbow pole cannot move the forearm; the shoulders sit 8 cm behind the rings (x -0.055 vs grip x 0). Change: both ring grips move 0.10 m
// toward the feet (grip x 0 -> -0.10; the straps still hang from the same anchors, < 2 deg off plumb), with the matching
// fixedBarGrip.bars in the legacy-fix-r2 recipe, so at the top the hands are about under the shoulders (offline estimate ~27 deg).
import base from './serratus-C-lfx1.js';
const s = structuredClone(base);
for (const p of s.props) if (p.type === 'rings') for (const r of p.rings) r.grip = [r.grip[0] - 0.10, r.grip[1], r.grip[2]];
export default { ...s, id: 'serratus-C-lfx4', revisionOf: base.id };

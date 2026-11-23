// chest-B-lfx5 (legacy-fix r2 batch 3 wrist, 2026-11-23, codex/legacy-fix-r2-b3): built on chest-B-lfx1.js (unchanged file; lfx2 / lfx3 are
// the elbow-pole probes, not used). The wrist deviation peaks (39 deg) in the straight-arm top frames, where the elbow pole cannot move the
// forearm; there the forearm ran from the shoulder 9 cm behind the hands (x -0.069 vs fist x 0.0) obliquely into the hub fist. The change
// is in the legacy-fix-r2 recipe: fixedBarGrip.bars puts both fists 0.14 m further toward the feet along their parallettes (bar centre x
// 0.0 -> -0.14; height, gap, axis, palm side unchanged), so at the top the hands sit about under the shoulders (lfx4 at -0.10 read 27.1 deg; lfx5 goes 4 cm further).
// The parallettes themselves (0.42 m long, centred at x 0) are not moved. This file only renames the spec so the recipe pairing is explicit.
import base from './chest-B-lfx1.js';
export default { ...base, id: 'chest-B-lfx5', revisionOf: base.id };

// scapular-B-lfx4 (legacy-fix r2 batch 3 wrist, 2026-11-23, codex/legacy-fix-r2-b3): built on scapular-B-lfx1.js (unchanged file; lfx2 / lfx3
// are the elbow-pole probes, not used). Straight-arm hang the whole loop (arms 178 deg), so the elbow pole cannot turn the forearm; the
// hub fist holds the bar obliquely across the palm and with the 54 cm grip the arms ran outward, wrist deviation 38 deg. The change is in
// the legacy-fix-r2 recipe: fixedBarGrip.bars = the drawn pull-up bar (y 2.2, z 0.02, axis X, palm side as recovered) with the fists at
// x +-0.19 (= V5 shoulder joint x 0.188, shoulder-width grip, as the b3 hang actions) instead of +-0.27. The arm solve (py) re-finds
// the hang height. This file only renames the spec so the recipe pairing is explicit.
import base from './scapular-B-lfx1.js';
export default { ...base, id: 'scapular-B-lfx4', revisionOf: base.id };

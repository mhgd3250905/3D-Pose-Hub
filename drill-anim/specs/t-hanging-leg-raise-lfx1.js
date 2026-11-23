// t-hanging-leg-raise-lfx1 (legacy-fix r2 batch 3b bar, 2026-11-23, codex/legacy-fix-r2-b3): built on t-hanging-leg-raise.js (unchanged file;
// pose, legs, timeline, camera and v5 {scapulaShift, hubGraspHands} as is). The change is in the legacy-fix-r2 recipe: fixedBarGrip.bars
// moves each hub fist along the drawn bar from x +-0.33854 to +-0.19 (= the V5 shoulder joint x 0.188: shoulder-width grip, as the text
// "两手握杠" / thomas standard "hands shoulder-width" ask). The hub fist holds the 32 mm bar obliquely across the palm (fist shaft axis 60 deg
// from the finger axis), so with the 68 cm grip the straight arms ran 21 deg outward and the wrist deviation read 48-50 deg; over the
// shoulders the forearms hang plumb and only the grip's own obliquity is left (offline estimate ~30 deg). This file only renames the spec
// so the recipe pairing is explicit.
import base from './t-hanging-leg-raise.js';
export default { ...base, id: 't-hanging-leg-raise-lfx1', revisionOf: base.id };

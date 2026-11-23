// n-seated-squeeze-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on n-seated-squeeze-r2-sc1-et1.js (unchanged
// file). Hands on the thighs (手放在大腿上) did not touch: palms 29 mm off the V5 thighs (legacy-audit-r2 30 mm). The hands carry
// hands.<side>.touch {solve: 'bisect', clear: 0.0328, toward: knee}: the engine's touch solve holds the palm 32.8 mm off the (thicker) hub
// body, ~29 mm off the V5 skin. lfx1 lowers the touch clearance 0.0328 -> 0.006 m (V5 gap 29 mm - 27 mm). Pose otherwise unchanged.
import base from './n-seated-squeeze-r2-sc1-et1.js';
const s = structuredClone(base);
s.id = 'n-seated-squeeze-lfx1'; s.revisionOf = base.id;
for (const side of ['left', 'right']) s.pose.base.hands[side].touch = { ...s.pose.base.hands[side].touch, clear: 0.006 };
export default s;

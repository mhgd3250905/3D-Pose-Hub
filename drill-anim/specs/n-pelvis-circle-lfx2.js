// n-pelvis-circle-lfx2 (legacy-fix r2 batch 3b round 2, 2026-11-23, codex/legacy-fix-r2-b3): built on n-pelvis-circle-r2-sc1-kn1.js
// (unchanged file). Hands on the hips (叉腰) did not touch: palms 26-33 mm off the V5 pelvis / waist (legacy-audit-r2 27-31 mm). The hands
// carry hands.<side>.touch {solve: 'bisect', clear: 0.034}: the engine's touch solve holds the palm 34 mm off the (thicker) hub body,
// which leaves ~30 mm to the V5 skin — so lfx1's palmAt offset was simply undone by the touch solve (28 mm, unchanged). lfx2 lowers the
// touch clearance 0.034 -> 0.009 m (the smallest V5 gap 26.4 mm minus 25 mm), no offset track. Pose otherwise unchanged.
import base from './n-pelvis-circle-r2-sc1-kn1.js';
const s = structuredClone(base);
s.id = 'n-pelvis-circle-lfx2'; s.revisionOf = base.id;
for (const side of ['left', 'right']) s.pose.base.hands[side].touch = { ...s.pose.base.hands[side].touch, clear: 0.009 };
export default s;

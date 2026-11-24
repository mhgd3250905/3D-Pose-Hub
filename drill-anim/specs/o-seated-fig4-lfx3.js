// o-seated-fig4-lfx3 (legacy-fix r2 batch 3b round 3, 2026-11-23, codex/legacy-fix-r2-b3): built on o-seated-fig4-lfx2.js (unchanged file).
// lfx2 brought the free right hand's wrist extension to <=62 deg but wrist deviation peaked 43.2 deg (base 39.9). This turns the hand
// +4 deg about its own palm normal (normal unchanged): finger [-0.4492, -0.5868, 0.6737] -> [-0.5062, -0.5854, 0.6334]. Everything else as lfx2.
import base0 from './o-seated-fig4-lfx2.js';
const s = structuredClone(base0);
s.pose.base.hands.right.finger = [-0.5062, -0.5854, 0.6334];
export default { ...s, id: 'o-seated-fig4-lfx3', revisionOf: base0.id };

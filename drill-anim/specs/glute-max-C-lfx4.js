// glute-max-C-lfx4 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on glute-max-C-lfx1.js (unchanged file).
// Wrist deviation 58 deg (b3: elbow pole +-0.25 m did not move it): the two grip bars ran along Z, so the gripping hand's long axis lay
// across the forearm. Neutral grip: each hand turns 50 deg about its own palm normal (palm still faces the midline; wrist point, pole,
// twists unchanged) so its long axis follows the forearm, and the handle turns with the hand about the wrist (same grip point in the
// hand frame, so the V5 grip / grip2 constants still hold). Handles: new opt-in reverseHyper handles.seg (explicit bar ends; 0.20 m
// bar, 0.13 m below / 0.07 m above the grip point; post from the low end). Computed from the lfx1 probe (wrist / elbow joints).
import base from './glute-max-C-lfx1.js';
const s = structuredClone(base);
s.id = 'glute-max-C-lfx4'; s.revisionOf = base.id;
const N = {"left": {"finger": [0.27165, -0.58256, 0.76604], "seg": [[0.2197, 0.6277, 0.8848], [0.155, 0.7665, 1.0134]]}, "right": {"finger": [-0.27165, -0.58256, 0.76604], "seg": [[-0.2197, 0.6277, 0.8848], [-0.155, 0.7665, 1.0134]]}};
for (const side of ['left', 'right']) s.pose.base.hands[side].finger = N[side].finger;
s.props = s.props.map(p => p.type === 'reverseHyper' ? { ...p, handles: { ...p.handles, seg: { left: N.left.seg, right: N.right.seg } } } : p);
export default s;

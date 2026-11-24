// hip-abductors-C-lfx2 (legacy-fix r2 batch 3 wrist, 2026-11-23, codex/legacy-fix-r2-b3): built on hip-abductors-C-lfx1.js (unchanged).
// Wrist deviation: the hands stay pinned on the bar / handle (static world hands, implement unchanged); only the static elbow pole
// (hands.<side>.poleUp / pole) moves -0.250 m sideways (+ = away from the midline), so the elbow swings and the forearm meets the
// hand straighter. Sides: left, right. Pose, timeline, props, camera unchanged.
import base from './hip-abductors-C-lfx1.js';
const s = structuredClone(base);
for (const side of ["left", "right"]) {
  const h = s.pose.base.hands[side], key = h.poleUp ? 'poleUp' : 'pole', p = h[key];
  const sx = side === 'left' ? 1 : -1;
  h[key] = [p[0] + sx * -0.25, p[1], p[2]];
}
export default { ...s, id: 'hip-abductors-C-lfx2', revisionOf: base.id };

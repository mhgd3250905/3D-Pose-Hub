// h-fixed-bar-vertical-pull-lfx3 (legacy-fix r2 batch 3b bar round 2, 2026-11-23, codex/legacy-fix-r2-b3): built on
// h-fixed-bar-vertical-pull-lfx2.js (unchanged: hub bar-grasp fists at x +-0.19 on the drawn bar). lfx2 probe: the pull frames hold the
// bar (0.1 mm), but in the dead-hang frames (pelvis y 1.135) the straight arms end 59 mm short of the fist's grip pose (V5 hand y 2.023 vs
// target 2.0825), so the fists sat under the bar (gap 0.5-4.6 mm, bar not inside the fist). Change: the pelvis height track (k1, absolute
// pelvis y) is clamped to >= 1.196 m (= 1.135 + 0.059 + 2 mm), i.e. the hang starts with the arms just straight at the bar; the pull
// (top 1.32 m), timeline, x / z tracks, props and camera unchanged.
import base from './h-fixed-bar-vertical-pull-lfx2.js';
const YMIN = 1.196;
const tracks = { ...base.timeline.tracks, k1: base.timeline.tracks.k1.map(([t, v, e]) => [t, Math.max(v, YMIN), e]) };
export default { ...base, timeline: { ...base.timeline, tracks }, id: 'h-fixed-bar-vertical-pull-lfx3', revisionOf: base.id };

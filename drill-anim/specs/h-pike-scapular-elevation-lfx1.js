// h-pike-scapular-elevation-lfx1 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on h-pike-scapular-elevation.js
// (unchanged file). Audit r2: both floor hands 32 mm off the floor on 6/16 frames, exactly the frames where the 'down' track is up. Cause: the
// track elevates the shoulder girdle by translation (shoulders.shift [0, 0.045, 0], hub scapula translation); the hub keeps its hands on the
// floor with it, but plain V5 copies rotations only, so the V5 shoulders stayed put and the straight V5 arms lifted the hands (same cause as
// abs-C lfx1 round 1). Change: v5.scapulaShift true (tools/v5/runtime/v5-hub.js, opt-in): the V5 scapula pivots follow the hub's, the arms
// follow by FK, the palms stay on the floor. Pose, timeline, props, camera unchanged.
import base from './h-pike-scapular-elevation.js';
export default { ...base, id: 'h-pike-scapular-elevation-lfx1', revisionOf: base.id, v5: { ...(base.v5 || {}), scapulaShift: true } };

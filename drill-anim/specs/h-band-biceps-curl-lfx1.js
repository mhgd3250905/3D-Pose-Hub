// h-band-biceps-curl-lfx1 (legacy-fix r2 batch 4, 2026-11-23, codex/legacy-fix-r2-b4): built on h-band-biceps-curl-r6.js (unchanged file).
// Handled band curl: the recipe hands are fixed-grasp and r6 installs the required action corrective fixed-band-handles-r1 (frozen 32 mm
// handle shafts + U frames in the hub's accepted fixed fist, band ends on the U frames), but V5 drew its own open hand and hid the fist and
// the handles, so the band ended 35 mm beside an empty open hand. v5.hubGraspHands ["left","right"] (rule hub of
// tools/legacy-fix-r2/b2/grip-rules.mjs, as lats-B-lfx1): V5 shows that fist with the handles in the V5 look.
// The spec id stays h-band-biceps-curl-r6: the corrective is pinned to that id (tools/action-completion-v3-r2/remote-keyframes-r1.mjs
// ACTION_PROFILES); lfxId names this file. Pose, timeline, props, camera unchanged.
import base from './h-band-biceps-curl-r6.js';
export default { ...base, id: base.id, lfxId: 'h-band-biceps-curl-lfx1', revisionOf: base.id, v5: { hubGraspHands: ['left', 'right'] } };

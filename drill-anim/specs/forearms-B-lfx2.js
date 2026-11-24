// forearms-B-lfx2 (legacy-fix r2 batch 2 item 2d, 2026-11-23, codex/legacy-fix-r2-b2): built on forearms-B-lfx1 (grip1 rule on the dumbbell
// hand; unchanged file). Live problem (audit r2: right hand 14 mm into the thigh, 11 mm into the shin; probe2: V5 posErr 95.6 mm on every frame):
// the forward lean is one 66 deg chest 'body' rotation, whose hub torso pivot the V5 spine (slerp split of pelvis -> torso, stretch capped at
// 3 cm, tools/v5/runtime/v5-hub.js fitSpine) cannot reach, so the whole V5 upper body sits 4 cm up / 9 cm back from the hub's: the forearm
// sinks into the thigh and the dumbbell (rigid with the hub hand) hangs 48 mm off the V5 hand.
// Change: the same lean split between the pelvis and the chest (hips rot 0 -> HIP about +X, chest body 66 -> 66 - HIP), which the V5 pelvis
// copies directly and the spine fit reaches; hands stay world-pinned (wrist path, dumbbell, timeline, camera unchanged).
import base from './forearms-B-lfx1.js';
const HIP = 34;
const b = base.pose.base;
export default { ...base, id: 'forearms-B-lfx2', revisionOf: 'forearms-B-lfx1',
  pose: { ...base.pose, base: { ...b, hips: { ...b.hips, rot: [[[1, 0, 0], HIP]] }, chest: { ...b.chest, body: [[[1, 0, 0], 66 - HIP]] } } } };

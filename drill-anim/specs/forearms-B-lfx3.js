// forearms-B-lfx3 (legacy-fix r2 batch 2 item 2d, new hark-sk wording 2026-11-23, codex/legacy-fix-r2-b2): built on forearms-B-lfx1 (grip1 rule
// on the dumbbell hand; unchanged file). lfx1 / lfx2 lean the trunk with one chest 'body' rotation (66 deg; hips 34 + chest 32 in lfx2) about the
// hub pelvis origin. The V5 spine (pelvis -> spineLower -> spineUpper -> torso, tools/v5/runtime/v5-hub.js fitSpine) bends at spineLower,
// ~12 cm higher, so it cannot put the shoulders where the hub has them (posErr 96 / 34 mm) and the V5 hand misses the dumbbell.
// Change (new wording: the lean angle may change):
//  - the lean is a bend at the hub waist (chest.waist, world +X, WAIST deg; chest.body none, hips unchanged at 0), whose rest point sits on
//    the V5 spineLower, so the V5 chain copies it exactly (sandbox probe: posErr 0 on every sample). Lean 66 -> 62 deg.
//  - the waist pivot keeps the shoulders higher than the old pelvis pivot, so the right wrist (world pin) is re-placed for the forearm to
//    lie on the right thigh with the wrist still past the knee: [-0.11, 0.518, 0.46] -> RW (solved offline against the thigh mesh with the
//    hub two-bone arm and the unchanged elbow pole). Wrist curl tracks, dumbbell (grip1), left hand on the left knee, camera unchanged.
import base from './forearms-B-lfx1.js';
const WAIST = 62, RW = [-0.11, 0.60, 0.47];
const b = base.pose.base;
export default { ...base, id: 'forearms-B-lfx3', revisionOf: 'forearms-B-lfx1',
  pose: { ...base.pose, base: { ...b, chest: { body: [], waist: [[[1, 0, 0], WAIST]] }, hands: { ...b.hands, right: { ...b.hands.right, wrist: RW } } } } };
